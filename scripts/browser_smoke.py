#!/usr/bin/env python3
"""Browser-level smoke checks to catch JS/runtime/render regressions."""

from __future__ import annotations

import argparse
from urllib.parse import quote

from playwright.sync_api import sync_playwright


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run browser smoke test for dashboard and domains")
    parser.add_argument("--base-url", default="http://127.0.0.1:5500", help="Base URL for static server")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    base = args.base_url.rstrip("/")

    pages = [
        "/Code D3.js/Dashboard/dashboard.html",
        "/Code D3.js/Domain 1/index.html",
        "/Code D3.js/Domain 2/index.html",
        "/Code D3.js/Domain 3/index.html",
        "/Code D3.js/Domain 4/index.html",
        "/Code D3.js/Domain 5/index.html",
        "/Code D3.js/Domain 6/index.html",
        "/Code D3.js/Domain 7/index.html",
        "/Code D3.js/Domain 8/index.html",
    ]

    failures: list[str] = []

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        for rel_path in pages:
            url = base + quote(rel_path, safe="/")
            errors: list[str] = []

            def on_page_error(exc: Exception) -> None:
                errors.append(f"pageerror: {exc}")

            def on_console(msg) -> None:  # type: ignore[no-untyped-def]
                if msg.type == "error":
                    errors.append(f"console.error: {msg.text}")

            page.on("pageerror", on_page_error)
            page.on("console", on_console)

            response = page.goto(url, wait_until="networkidle", timeout=30_000)
            status_ok = response is not None and response.status == 200

            svg_count = page.locator("svg").count()
            has_status = page.locator("#domain-status").count() > 0

            # Dashboard has its own structure; domains should expose status text.
            if "Dashboard" not in rel_path and not has_status:
                errors.append("missing #domain-status element")

            if not status_ok:
                status = "no-response" if response is None else str(response.status)
                errors.append(f"http status {status}")

            if svg_count == 0:
                errors.append("no svg element rendered")

            if errors:
                failures.append(f"{rel_path}: " + " | ".join(errors))
                print(f"FAIL {rel_path}")
            else:
                print(f"PASS {rel_path}")

            page.remove_listener("pageerror", on_page_error)
            page.remove_listener("console", on_console)

        context.close()
        browser.close()

    if failures:
        print("\nBrowser smoke failures:")
        for item in failures:
            print(f" - {item}")
        return 1

    print("\nBrowser smoke passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
