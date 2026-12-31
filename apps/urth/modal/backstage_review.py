#!/usr/bin/env python3
"""Backward-compatible wrapper for the snapshot.review recipe.

The shared task runner is now ``backstage.py``. This wrapper keeps the old
``backstage_review.py`` command working by selecting ``snapshot.review``.

Usage:
  python apps/urth/modal/backstage_review.py https://tep.wiki/wiki/Free_Pax_States
  python apps/urth/modal/backstage_review.py Packilvania --out review.json
"""

from __future__ import annotations

import sys

from backstage import main as backstage_main


def main() -> int:
    return backstage_main(["snapshot.review", *sys.argv[1:]])


if __name__ == "__main__":
    raise SystemExit(main())
