/**
 * Urth preview gate.
 *
 * The site is a static SvelteKit build served through the ASSETS binding.
 * While the tools are in development, this Worker runs before every request
 * and requires a shared password (Cloudflare secret SITE_PASSWORD).
 *
 * - Password is never stored in the repo or in the built assets.
 * - Sessions are stateless HMAC-signed cookies; rotating SITE_PASSWORD
 *   invalidates every existing session.
 * - Fails closed if SITE_PASSWORD is missing.
 */

const COOKIE_NAME = 'urth_preview';
const SESSION_SECONDS = 7 * 24 * 60 * 60; // 7 days
const encoder = new TextEncoder();

function base64url(bytes) {
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function escapeHtml(value) {
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

function securityHeaders(extra = {}) {
	return {
		'X-Robots-Tag': 'noindex, nofollow',
		'X-Content-Type-Options': 'nosniff',
		'X-Frame-Options': 'DENY',
		'Referrer-Policy': 'no-referrer',
		...extra
	};
}

function timingSafeEqual(a, b) {
	const left = encoder.encode(a);
	const right = encoder.encode(b);
	if (left.length !== right.length) return false;
	let diff = 0;
	for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i];
	return diff === 0;
}

async function passwordMatches(input, expected) {
	// Hash both sides first so the comparison does not depend on the password length.
	const [a, b] = await Promise.all([
		crypto.subtle.digest('SHA-256', encoder.encode(String(input ?? ''))),
		crypto.subtle.digest('SHA-256', encoder.encode(String(expected ?? '')))
	]);
	const left = new Uint8Array(a);
	const right = new Uint8Array(b);
	let diff = 0;
	for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i];
	return diff === 0;
}

async function signSession(expiry, secret) {
	const key = await crypto.subtle.importKey(
		'raw',
		encoder.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	const signature = await crypto.subtle.sign(
		'HMAC',
		key,
		encoder.encode(`urth-preview-session:v1:${expiry}`)
	);
	return `${expiry}.${base64url(new Uint8Array(signature))}`;
}

function readCookie(request, name) {
	const header = request.headers.get('Cookie') || '';
	for (const part of header.split(';')) {
		const index = part.indexOf('=');
		if (index === -1) continue;
		if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
	}
	return null;
}

async function isAuthenticated(request, secret) {
	const token = readCookie(request, COOKIE_NAME);
	if (!token) return false;
	const dot = token.indexOf('.');
	if (dot === -1) return false;
	const expiryRaw = token.slice(0, dot);
	const expiry = Number(expiryRaw);
	if (!Number.isFinite(expiry) || expiry < Math.floor(Date.now() / 1000)) return false;
	const expected = await signSession(expiry, secret);
	return timingSafeEqual(token, expected);
}

function cookieHeader(value, request, maxAge) {
	const secure = new URL(request.url).protocol === 'https:' ? 'Secure; ' : '';
	return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; ${secure}SameSite=Lax; Max-Age=${maxAge}`;
}

function redirect(location, extraHeaders = {}) {
	return new Response(null, {
		status: 303,
		headers: securityHeaders({ Location: location, 'Cache-Control': 'no-store', ...extraHeaders })
	});
}

function sanitizeNext(value) {
	if (typeof value !== 'string') return '/';
	if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
	if (/[\r\n]/.test(value)) return '/';
	if (value.startsWith('/__auth') || value.startsWith('/__logout')) return '/';
	return value;
}

function loginPage({ status = 401, error = '', next = '/', disabled = false }) {
	const form = disabled
		? '<div class="notice">The preview gate is not configured yet. A maintainer needs to set the <code>SITE_PASSWORD</code> secret for this Worker.</div>'
		: `
		<form method="POST" action="/__auth" autocomplete="off">
			<input type="hidden" name="next" value="${escapeHtml(next)}" />
			<label for="preview-password">Preview password</label>
			<div class="row">
				<input id="preview-password" name="password" type="password" required autofocus autocomplete="current-password" placeholder="Enter the shared password" />
				<button type="submit">Enter</button>
			</div>
		</form>
		${error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : ''}`;

	const html = `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta name="robots" content="noindex, nofollow" />
	<title>Urth — Private preview</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link href="https://fonts.googleapis.com/css2?family=Climate+Crisis&family=League+Spartan:wght@700;800;900&family=Sora:wght@400;500;600;700&display=swap" rel="stylesheet" />
	<style>
		/* Official TEP brand palette: Jewel #1A6F34, Ripe Lemon #F5E423, Sea Nymph #6EA7A1, Thunder #281F24, Desert Storm #F2F2F0. */
		:root { color-scheme: light; }
		* { box-sizing: border-box; }
		body {
			margin: 0;
			min-height: 100vh;
			display: grid;
			place-items: center;
			padding: 24px;
			background:
				radial-gradient(700px 340px at 85% 10%, rgba(245, 228, 35, 0.3), transparent 65%),
				radial-gradient(600px 320px at 5% 95%, rgba(110, 167, 161, 0.35), transparent 70%),
				#1a6f34;
			color: #f2f2f0;
			font-family: "Sora", "Segoe UI", system-ui, sans-serif;
		}
		.card {
			width: min(100%, 460px);
			padding: 28px 26px 24px;
			border: 1px solid rgba(242, 242, 240, 0.16);
			border-radius: 22px;
			background: rgba(40, 31, 36, 0.86);
			box-shadow: 0 28px 70px -30px rgba(0, 0, 0, 0.65);
			backdrop-filter: blur(10px);
		}
		.brand { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
		.seal {
			display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%;
			border: 2px solid #f5e423; color: #f5e423; font-family: "Climate Crisis", "League Spartan", sans-serif;
			font-weight: 400; font-size: 15px; line-height: 1;
		}
		.brand strong { display: block; font-family: "Climate Crisis", "League Spartan", sans-serif; font-weight: 400; font-size: 24px; line-height: 0.85; letter-spacing: 0; }
		.brand span { display: block; margin-top: 3px; font-size: 10px; color: rgba(242, 242, 240, 0.64); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
		h1 { margin: 0 0 8px; font-family: "League Spartan", "Segoe UI", sans-serif; font-weight: 900; font-size: 30px; line-height: 0.95; letter-spacing: -0.03em; }
		p { margin: 0 0 18px; color: rgba(242, 242, 240, 0.72); font-size: 13px; line-height: 1.65; }
		label { display: block; margin-bottom: 7px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(242, 242, 240, 0.74); }
		.row { display: flex; gap: 8px; }
		input[type="password"] {
			flex: 1; min-width: 0; height: 44px; padding: 0 13px; border-radius: 11px;
			border: 1px solid rgba(242, 242, 240, 0.22); background: rgba(242, 242, 240, 0.08); color: #f2f2f0; font: inherit; font-size: 14px;
		}
		input[type="password"]::placeholder { color: rgba(242, 242, 240, 0.45); }
		input[type="password"]:focus { outline: 2px solid #f5e423; outline-offset: 2px; }
		button {
			height: 44px; padding: 0 18px; border: 0; border-radius: 11px; background: #f5e423; color: #281f24;
			font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; white-space: nowrap;
		}
		button:hover { background: #ffe94f; }
		.error { margin: 12px 0 0; padding: 8px 10px; border-radius: 8px; background: #f5e423; color: #281f24; font-size: 12.5px; font-weight: 600; }
		.notice { padding: 12px 13px; border: 1px solid rgba(245, 228, 35, 0.4); border-radius: 11px; background: rgba(245, 228, 35, 0.1); color: rgba(242, 242, 240, 0.86); font-size: 12.5px; line-height: 1.6; }
		code { font-family: ui-monospace, Consolas, monospace; font-size: 0.95em; }
		.foot { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 22px; padding-top: 14px; border-top: 1px solid rgba(242, 242, 240, 0.16); color: rgba(242, 242, 240, 0.52); font-size: 11px; }
		.foot a { color: rgba(242, 242, 240, 0.76); text-decoration: none; }
		.foot a:hover { color: #f5e423; }
	</style>
</head>
<body>
	<main class="card">
		<div class="brand">
			<div class="seal" aria-hidden="true">U</div>
			<div>
				<strong>Urth</strong>
				<span>A TEP community</span>
			</div>
		</div>
		<h1>Private preview</h1>
		<p>Urth’s new tools are being built in the open. This preview is password-protected while the first pilot is under review.</p>
		${form}
		<div class="foot">
			<span>Private development preview · not official canon</span>
			<a href="https://tep.one">tep.one ↗</a>
		</div>
	</main>
</body>
</html>`;

	return new Response(html, {
		status,
		headers: securityHeaders({
			'Content-Type': 'text/html; charset=utf-8',
			'Cache-Control': 'no-store'
		})
	});
}

async function handleAuth(request, env, url) {
	if (url.pathname === '/__logout') {
		return redirect('/', {
			'Set-Cookie': cookieHeader('', request, 0)
		});
	}

	if (url.pathname === '/__auth' && request.method === 'GET') {
		if (await isAuthenticated(request, env.SITE_PASSWORD)) return redirect('/');
		return loginPage({ status: 200, next: '/' });
	}

	if (url.pathname === '/__auth' && request.method === 'POST') {
		let form;
		try {
			form = await request.formData();
		} catch {
			return loginPage({ status: 400, error: 'Could not read that request. Please try again.', next: '/' });
		}
		const password = form.get('password');
		const next = sanitizeNext(form.get('next'));
		if (typeof password === 'string' && (await passwordMatches(password, env.SITE_PASSWORD))) {
			const expiry = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
			const token = await signSession(expiry, env.SITE_PASSWORD);
			return redirect(next, {
				'Set-Cookie': cookieHeader(token, request, SESSION_SECONDS)
			});
		}
		return loginPage({
			status: 401,
			error: 'That password did not match. Please try again.',
			next
		});
	}

	return new Response('Method not allowed', {
		status: 405,
		headers: securityHeaders({ 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, POST' })
	});
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		const secret = env.SITE_PASSWORD;

		if (!secret) {
			return loginPage({
				status: 503,
				disabled: true,
				next: url.pathname
			});
		}

		if (url.pathname === '/__auth' || url.pathname === '/__logout') {
			return handleAuth(request, env, url);
		}

		if (!(await isAuthenticated(request, secret))) {
			if (request.method !== 'GET' && request.method !== 'HEAD') {
				return new Response('Authentication required', {
					status: 401,
					headers: securityHeaders({
						'Content-Type': 'text/plain; charset=utf-8',
						'Cache-Control': 'no-store'
					})
				});
			}
			return loginPage({
				status: 401,
				next: url.pathname + url.search
			});
		}

		const upstream = await env.ASSETS.fetch(request);
		const response = new Response(upstream.body, upstream);
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
		response.headers.set('X-Content-Type-Options', 'nosniff');
		response.headers.set('X-Frame-Options', 'DENY');
		response.headers.set('Referrer-Policy', 'no-referrer');
		const contentType = response.headers.get('Content-Type') || '';
		if (contentType.includes('text/html')) {
			response.headers.set('Cache-Control', 'private, no-store');
		}
		return response;
	}
};
