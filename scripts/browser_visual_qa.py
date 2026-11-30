#!/usr/bin/env python3
"""Playwright layout, interaction, and screenshot checks for the dashboard."""

from __future__ import annotations

import argparse
from pathlib import Path
import tempfile
from urllib.parse import quote

try:
    from playwright.sync_api import sync_playwright
except ImportError:  # Keep the missing local browser dependency actionable.
    sync_playwright = None


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Check dashboard layouts and shareable cohort filters")
    parser.add_argument("--base-url", default="http://127.0.0.1:5500", help="Base URL for the static server")
    parser.add_argument("--screenshot-dir", help="Directory for review screenshots (defaults to a temporary directory)")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if sync_playwright is None:
        print("Playwright is required. Install it with: python3 -m pip install playwright")
        return 2
    base = args.base_url.rstrip("/")
    url = base + quote("/Code D3.js/Dashboard/dashboard.html", safe="/")
    output_dir = Path(args.screenshot_dir) if args.screenshot_dir else Path(tempfile.mkdtemp(prefix="heart-dashboard-visual-qa-"))
    output_dir.mkdir(parents=True, exist_ok=True)
    failures: list[str] = []
    browser_errors: list[str] = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1600, "height": 1050}, device_scale_factor=1)
        context.grant_permissions(["clipboard-read", "clipboard-write"])
        page = context.new_page()
        page.add_init_script(
            """(() => {
              const nativeSetInterval = window.setInterval.bind(window);
              window.setInterval = (callback, delay, ...args) =>
                nativeSetInterval(callback, delay === 3500 ? 10 : delay, ...args);
            })();"""
        )
        page.on("pageerror", lambda error: browser_errors.append(f"pageerror: {error}"))
        page.on("console", lambda message: browser_errors.append(f"console.error: {message.text}") if message.type == "error" else None)

        response = page.goto(url, wait_until="domcontentloaded", timeout=30_000)
        if response is None or response.status != 200:
            failures.append("dashboard did not return HTTP 200")
        try:
            page.wait_for_function("window.d3?.version === '7.9.2'", timeout=20_000)
        except Exception:
            failures.append("dashboard did not load pinned D3 7.9.2")
        try:
            page.wait_for_function("document.querySelectorAll('.charts-container .chart svg').length === 8", timeout=45_000)
            page.wait_for_function("document.querySelector('#trust-count')?.textContent.includes('10,000')", timeout=20_000)
        except Exception as error:  # Playwright timeout provides the useful failure detail.
            failures.append(f"dashboard data/render timeout: {error}")

        def check_layout(width: int, height: int, layout: str, theme: str) -> None:
            page.set_viewport_size({"width": width, "height": height})
            page.evaluate(
                """({layout, theme}) => {
                  document.body.classList.toggle('layout-horizontal', layout === 'horizontal');
                  document.documentElement.classList.toggle('dark', theme === 'dark');
                  document.body.classList.toggle('dark', theme === 'dark');
                }""",
                {"layout": layout, "theme": theme},
            )
            page.wait_for_timeout(80)
            result = page.evaluate(
                """() => {
                  const charts = [...document.querySelectorAll('.charts-container .chart')];
                  const rect = el => {
                    const r = el.getBoundingClientRect();
                    return {left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width};
                  };
                  return {
                    viewport: window.innerWidth,
                    document: document.documentElement.scrollWidth,
                    chartCount: charts.length,
                    charts: charts.map(chart => {
                      const card = rect(chart);
                      const svg = chart.querySelector('svg');
                      const plot = svg ? rect(svg) : null;
                      return {
                        id: chart.id,
                        card,
                        plot,
                        centerDelta: plot ? Math.abs((card.left + card.right) / 2 - (plot.left + plot.right) / 2) : null,
                        cardOverflow: chart.scrollWidth > chart.clientWidth + 3
                      };
                    })
                  };
                }"""
            )
            label = f"{width}x{height} {layout}/{theme}"
            if result["chartCount"] != 8:
                failures.append(f"{label}: expected 8 chart cards, found {result['chartCount']}")
            if result["document"] > result["viewport"] + 3:
                failures.append(f"{label}: page overflows horizontally ({result['document']}px > {result['viewport']}px)")
            for chart in result["charts"]:
                if chart["plot"] is None:
                    failures.append(f"{label}: {chart['id']} has no SVG")
                    continue
                if chart["centerDelta"] > 14:
                    failures.append(f"{label}: {chart['id']} is off center by {chart['centerDelta']:.1f}px")
                if chart["cardOverflow"]:
                    failures.append(f"{label}: {chart['id']} content overflows its card")

        for width, height in [(1600, 1050), (1280, 900), (1024, 800), (768, 1024), (390, 844)]:
            for layout in ("vertical", "horizontal"):
                for theme in ("light", "dark"):
                    check_layout(width, height, layout, theme)

        def capture(name: str, width: int, height: int, layout: str, theme: str) -> None:
            page.set_viewport_size({"width": width, "height": height})
            page.evaluate(
                """({layout, theme}) => {
                  document.body.classList.toggle('layout-horizontal', layout === 'horizontal');
                  document.documentElement.classList.toggle('dark', theme === 'dark');
                  document.body.classList.toggle('dark', theme === 'dark');
                }""",
                {"layout": layout, "theme": theme},
            )
            page.mouse.move(0, 0)
            page.screenshot(path=str(output_dir / name), full_page=True, animations="disabled")

        capture("desktop-vertical-light.png", 1600, 1050, "vertical", "light")
        capture("desktop-horizontal-dark.png", 1600, 1050, "horizontal", "dark")
        capture("tablet-vertical-light.png", 1024, 800, "vertical", "light")
        capture("mobile-vertical-light.png", 390, 844, "vertical", "light")

        page.set_viewport_size({"width": 1440, "height": 1000})
        page.evaluate("localStorage.clear(); document.body.classList.remove('layout-horizontal'); document.documentElement.classList.remove('dark'); document.body.classList.remove('dark');")
        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_function("document.querySelectorAll('.charts-container .chart svg').length === 8", timeout=45_000)
        page.locator("#global-age-filter").select_option("56-64")
        page.locator("#global-gender-filter").select_option("Female")
        page.locator("#global-smoking-filter").select_option("No")
        page.wait_for_function("new URLSearchParams(location.search).get('age') === '56-64' && new URLSearchParams(location.search).get('gender') === 'Female' && new URLSearchParams(location.search).get('smoking') === 'No'")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_function("document.querySelector('#global-age-filter').value === '56-64' && document.querySelector('#global-gender-filter').value === 'Female' && document.querySelector('#global-smoking-filter').value === 'No'")
        page.locator("#accessible-chart-select").select_option("chart2")
        if page.locator("#chart-data-table table caption").count() != 1:
            failures.append("chart data table did not render after selecting Gender")
        if page.locator("#chart-data-table table tbody tr").count() < 2:
            failures.append("gender data table did not include both recorded groups")
        page.locator("#copy-cohort-link").focus()
        page.keyboard.press("Enter")
        try:
            page.wait_for_function("document.querySelector('#cohort-link-status').textContent.includes('copied')", timeout=5_000)
        except Exception:
            failures.append("keyboard activation did not copy the shareable cohort link")

        page.locator("#global-age-filter").select_option("<16")
        page.wait_for_function("document.querySelector('#kpi-total').textContent.trim() === '0'")
        if page.locator("#chart-data-table .chart-data-empty").count() != 1:
            failures.append("empty cohort did not receive an accessible chart-data message")
        page.locator("#global-reset-filter").click()
        page.wait_for_function("document.querySelector('#kpi-total').textContent.trim() === '10,000'")
        if "age" in page.evaluate("location.search") or "gender" in page.evaluate("location.search") or "smoking" in page.evaluate("location.search"):
            failures.append("Reset Filters did not remove cohort parameters from the URL")

        # Every chart selector must expose real data, including a caption and row labels.
        for chart_id in (f"chart{i}" for i in range(1, 9)):
            page.locator("#accessible-chart-select").select_option(chart_id)
            try:
                page.wait_for_function(
                    "document.querySelector('#chart-data-table table caption') || document.querySelector('#chart-data-table .chart-data-empty')",
                    timeout=5_000,
                )
            except Exception:
                failures.append(f"{chart_id} accessible table did not render")
                continue
            if page.locator("#chart-data-table table caption").count() != 1:
                failures.append(f"{chart_id} accessible table has no caption")
            if page.locator("#chart-data-table table tbody tr").count() < 1:
                failures.append(f"{chart_id} accessible table has no data rows")

        workbench = page.locator("#analysis-workbench")
        if not workbench.locator("summary").is_visible() or workbench.evaluate("el => el.open"):
            failures.append("advanced analysis tools should be available in a collapsed disclosure by default")
        workbench.evaluate("el => { el.open = true; }")
        try:
            page.wait_for_function("document.querySelector('#risk-matrix svg')", timeout=5_000)
        except Exception:
            failures.append("risk matrix did not render when the advanced tools opened")

        # The independent-group difference interval is suppressed for overlapping cohorts.
        page.locator("#cohort-a-gender").select_option("all")
        page.locator("#cohort-b-gender").select_option("all")
        page.locator("#cohort-a-smoking").select_option("all")
        page.locator("#cohort-b-smoking").select_option("all")
        page.locator("#compare-run-btn").click()
        page.wait_for_function("document.querySelector('#compare-summary').textContent.includes('shared outcome records')")
        overlap_summary = page.locator("#compare-summary").inner_text()
        if "cohorts overlap" not in overlap_summary or "Newcombe hybrid-score CI" in overlap_summary:
            failures.append("overlapping cohorts did not suppress the independent-group interval")

        # Disjoint recorded gender groups should receive the nominal Newcombe interval.
        page.locator("#cohort-a-gender").select_option("Male")
        page.locator("#cohort-b-gender").select_option("Female")
        page.locator("#compare-run-btn").click()
        page.wait_for_function("document.querySelector('#compare-summary').textContent.includes('Newcombe hybrid-score CI')")
        if "no independent-group difference interval" in page.locator("#compare-summary").inner_text():
            failures.append("disjoint cohort comparison incorrectly suppressed its Newcombe interval")

        # Accelerated timer above runs the complete eight-step story deterministically.
        page.locator("#story-play-btn").click()
        try:
            page.wait_for_function("document.querySelector('#story-status').textContent.startsWith('Step 8/8:')", timeout=5_000)
        except Exception:
            failures.append("Story Mode did not reach all eight steps")
        if page.locator("#story-list li").count() != 8:
            failures.append("Story Mode did not create eight descriptive steps")
        page.locator("#story-stop-btn").click()
        if page.locator("#story-status").inner_text().strip() != "Story stopped.":
            failures.append("Story Mode Stop did not clear playback")

        if browser_errors:
            failures.extend(browser_errors)
        context.close()
        browser.close()

    if failures:
        print("FAIL: dashboard visual and interaction QA")
        for failure in failures:
            print(f" - {failure}")
        return 1

    print("PASS: dashboard layout geometry at 5 widths × 2 layouts × 2 themes")
    print("PASS: pinned D3 7.9.2, collapsed advanced tools, shareable filters, keyboard copy, all eight chart tables, overlap-aware cohort comparison, full Story Mode, and empty cohort")
    print(f"Screenshots saved to: {output_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
