#!/usr/bin/env python3
"""Browser-level smoke checks to catch JS/runtime/render regressions."""

from __future__ import annotations

import argparse
from urllib.parse import quote

try:
    from playwright.sync_api import sync_playwright
except ImportError:  # Keep local dependency setup actionable.
    sync_playwright = None


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run browser smoke checks for project pages")
    parser.add_argument("--base-url", default="http://127.0.0.1:5500", help="Base URL for static server")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if sync_playwright is None:
        print("Playwright is required. Install it with: python3 -m pip install -r requirements-dev.txt")
        return 2
    base = args.base_url.rstrip("/")

    pages = [
        {"path": "/Code D3.js/Dashboard/dashboard.html", "d3": True, "svg": True},
        *[
            {
                "path": f"/Code D3.js/Domain {domain}/index.html",
                "d3": True,
                "svg": True,
                "status": "#domain-status",
            }
            for domain in range(1, 9)
        ],
        {"path": "/Code D3.js/Anatomy/index.html", "d3": False, "svg": True, "required": "#heart-canvas"},
        {"path": "/Code D3.js/Anatomy/case-studio.html", "d3": True, "svg": True, "required": "#signal-plot"},
        {"path": "/Code D3.js/Anatomy/cardiac-cycle.html", "d3": True, "svg": True, "required": "#pressure-chart"},
        {"path": "/Code D3.js/Anatomy/flow-4d.html", "d3": False, "svg": True, "required": "#flow-phase-pair"},
        {"path": "/Code D3.js/Health Guide/index.html", "d3": True, "svg": True, "required": "#condition-map"},
        {"path": "/Code D3.js/Methods/index.html", "d3": True, "svg": False, "required": "#profile-records"},
    ]

    failures: list[str] = []

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        for page_spec in pages:
            rel_path = page_spec["path"]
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
            d3_version = page.evaluate("window.d3?.version || null")
            if page_spec["d3"] and d3_version != "7.9.2":
                errors.append(f"expected D3 7.9.2, loaded {d3_version or 'no D3 global'}")

            svg_count = page.locator("svg").count()
            status_selector = page_spec.get("status")

            if page_spec["svg"] and svg_count == 0:
                errors.append("no svg element rendered")
            if not page_spec["svg"] and svg_count != 0:
                errors.append("unexpected svg element on a non-chart page")
            if status_selector and page.locator(status_selector).count() == 0:
                errors.append(f"missing {status_selector} element")
            required_selector = page_spec.get("required")
            if required_selector and page.locator(required_selector).count() == 0:
                errors.append(f"missing expected page element {required_selector}")

            if not status_ok:
                status = "no-response" if response is None else str(response.status)
                errors.append(f"http status {status}")

            domain_chart = {
                "/Domain 2/": ("#gender-rate-chart", "valid gender"),
                "/Domain 7/": ("#family-rate-chart", "valid family-history"),
            }
            for route, (container, group_label) in domain_chart.items():
                if route not in rel_path:
                    continue
                try:
                    page.wait_for_function(
                        "selector => document.querySelectorAll(`${selector} svg .rate-dot`).length === 2",
                        arg=container,
                        timeout=15_000,
                    )
                    if page.locator(f"{container} svg .rate-interval").count() != 2:
                        errors.append("rate chart did not show both 95% Wilson intervals")
                    if page.locator(f"{container} table.chart-data-table tbody tr").count() != 2:
                        errors.append("rate chart accessible table did not show both groups")
                    if group_label not in page.locator("#domain-status").inner_text().lower():
                        errors.append("domain status did not report the valid group denominator")
                except Exception as exc:
                    errors.append(f"rate chart did not render completely: {exc}")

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
