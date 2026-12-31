# /// script
# requires-python = ">=3.12"
# dependencies = ["modal==1.7.1", "aiohttp", "requests"]
# ///
"""Urth backstage AI helper — self-hosted LFM3 review server on Modal.

Maintainer-only. This server is not called by the public website.

Deploy from a machine logged into the TEP Modal workspace:

    modal deploy apps/urth/modal/app.py

This starts a vLLM OpenAI-compatible server on a scale-to-zero L4 Server
with a Modal GPU memory snapshot for faster cold starts. It is private by
default (Modal proxy-token auth). The maintainer task runner
`apps/urth/modal/backstage.py` calls it with a Modal proxy token using fixed
recipes from `tasks.py` (one model, many instructions).

No request bodies are logged here. vLLM access/request logging is disabled
in the command below. Only public TEPwiki text is sent for review.
"""

from __future__ import annotations

import asyncio
import json
import os
import subprocess
import time

import modal

MINUTES = 60
VLLM_PORT = 8000
MODEL_REPO = "LiquidAI/LFM3-1.7B"
SERVED_MODEL_NAME = "lfm3"
GPU = os.environ.get("URTH_GPU", "L4")
REGION = os.environ.get("URTH_REGION", "us-east")
MIN_CONTAINERS = int(os.environ.get("URTH_MIN_CONTAINERS", "0"))
TARGET_INPUTS = int(os.environ.get("URTH_TARGET_INPUTS", "8"))
MAX_INPUTS = int(os.environ.get("URTH_MAX_INPUTS", "16"))
MAX_MODEL_LEN = int(os.environ.get("URTH_MAX_MODEL_LEN", "8192"))

# vLLM 0.34.0 adds native LFM3 support. See:
# https://docs.liquid.ai/deployment/gpu-inference/vllm
vllm_image = (
    modal.Image.from_registry("vllm/vllm-openai:v0.34.0")
    .entrypoint([])
    .run_commands("ln -s $(which python3) /usr/bin/python")
    .env(
        {
            "HF_HUB_CACHE": "/root/.cache/huggingface",
            "HF_XET_HIGH_PERFORMANCE": "1",
            "VLLM_SERVER_DEV_MODE": "1",
            "TORCH_CPP_LOG_LEVEL": "FATAL",
        }
    )
)

hf_cache_vol = modal.Volume.from_name("urth-lfm3-hf-cache", create_if_missing=True)
vllm_cache_vol = modal.Volume.from_name("urth-lfm3-vllm-cache", create_if_missing=True)

app = modal.App("urth-ai")


def check_running(process: subprocess.Popen) -> None:
    if (returncode := process.poll()) is not None:
        raise subprocess.CalledProcessError(returncode, cmd=process.args)


def wait_ready(process: subprocess.Popen, timeout: int = 20 * MINUTES) -> None:
    import requests

    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            check_running(process)
            requests.get(f"http://127.0.0.1:{VLLM_PORT}/health", timeout=5).raise_for_status()
            return
        except (
            subprocess.CalledProcessError,
            requests.exceptions.ConnectionError,
            requests.exceptions.Timeout,
            requests.exceptions.HTTPError,
        ):
            time.sleep(5)
    raise TimeoutError(f"vLLM server was not ready within {timeout} seconds")


def warmup() -> None:
    import requests

    payload = {
        "model": SERVED_MODEL_NAME,
        "messages": [{"role": "user", "content": "Reply with the single word: ready"}],
        "temperature": 0,
        "max_tokens": 8,
    }
    for _ in range(3):
        requests.post(
            f"http://127.0.0.1:{VLLM_PORT}/v1/chat/completions",
            json=payload,
            timeout=60,
        ).raise_for_status()


def sleep_vllm(level: int = 1) -> None:
    import requests

    requests.post(f"http://127.0.0.1:{VLLM_PORT}/sleep?level={level}", timeout=30).raise_for_status()


def wake_vllm() -> None:
    import requests

    requests.post(f"http://127.0.0.1:{VLLM_PORT}/wake_up", timeout=30).raise_for_status()


# Authentication is required by default on Modal Servers. The Cloudflare
# Worker sends Modal-Key / Modal-Secret proxy-token headers on every call.
@app.server(
    image=vllm_image,
    gpu=GPU,
    scaledown_window=2 * MINUTES,
    startup_timeout=20 * MINUTES,
    volumes={
        "/root/.cache/huggingface": hf_cache_vol,
        "/root/.cache/vllm": vllm_cache_vol,
    },
    enable_memory_snapshot=True,
    experimental_options={"enable_gpu_snapshot": True},
    compute_region=REGION,
    min_containers=MIN_CONTAINERS,
    port=VLLM_PORT,
    routing_region=REGION,
    exit_grace_period=5,
    target_concurrency=TARGET_INPUTS,
)
class UrthAiServer:
    @modal.enter(snap=True)
    def startup(self) -> None:
        """Start vLLM, warm it up, then put it to sleep for the GPU snapshot."""
        cmd = [
            "vllm",
            "serve",
            MODEL_REPO,
            "--served-model-name",
            SERVED_MODEL_NAME,
            "--host",
            "0.0.0.0",
            "--port",
            str(VLLM_PORT),
            "--trust-remote-code",
            "--dtype",
            "bfloat16",
            "--max-model-len",
            str(MAX_MODEL_LEN),
            "--gpu-memory-utilization",
            "0.8",
            "--max-num-seqs",
            str(MAX_INPUTS),
            "--enable-sleep-mode",
            "--reasoning-parser",
            "qwen3",
            "--enable-auto-tool-choice",
            "--tool-call-parser",
            "qwen3_coder",
            "--enforce-eager",
            "--disable-uvicorn-access-log",
            "--disable-log-requests",
        ]
        print(*cmd, flush=True)
        self.process = subprocess.Popen(cmd)
        wait_ready(self.process)
        warmup()
        sleep_vllm(level=1)

    @modal.enter(snap=False)
    def restore(self) -> None:
        """Wake vLLM after restoring from the memory snapshot."""
        wake_vllm()

    @modal.exit()
    def stop(self) -> None:
        self.process.terminate()


async def _probe(url: str, messages: list[dict], timeout: float) -> None:
    import aiohttp

    deadline = time.time() + timeout
    async with aiohttp.ClientSession(base_url=url) as session:
        while time.time() < deadline:
            try:
                async with session.post(
                    "/v1/chat/completions",
                    json={
                        "model": SERVED_MODEL_NAME,
                        "messages": messages,
                        "temperature": 0,
                        "max_tokens": 120,
                        "response_format": {
                            "type": "json_schema",
                            "json_schema": {
                                "name": "probe",
                                "strict": True,
                                "schema": {
                                    "type": "object",
                                    "additionalProperties": False,
                                    "required": ["ok"],
                                    "properties": {"ok": {"type": "boolean"}},
                                },
                            },
                        },
                    },
                    timeout=aiohttp.ClientTimeout(total=timeout),
                ) as response:
                    if response.status == 503:
                        await asyncio.sleep(2)
                        continue
                    response.raise_for_status()
                    data = await response.json()
                    print(json.dumps(data.get("choices", [{}])[0].get("message", {}), indent=2))
                    return
            except (aiohttp.ClientError, TimeoutError):
                await asyncio.sleep(2)
    raise TimeoutError("No response from Modal server within timeout")


@app.local_entrypoint()
async def test(test_timeout: int = 15 * MINUTES) -> None:
    """Smoke-test a deployed server: python apps/urth/modal/app.py :: test"""
    from modal.server import Server

    server = Server.from_name("urth-ai", "UrthAiServer")
    url = await server.get_url.aio()
    await _probe(
        url,
        [{"role": "user", "content": "Reply with JSON: {\"ok\": true}"}],
        timeout=test_timeout,
    )
