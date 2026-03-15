# QA Checklist

## Functional Smoke
- [ ] Dashboard loads without console errors.
- [ ] All 8 domain pages open from dashboard links.
- [ ] CSV loading status changes from `Loading data...` to `Loaded ... records.`.
- [ ] Global filters update KPI cards and charts.
- [ ] Compare A/B shows warning when one cohort is too small.
- [ ] Story Mode runs through all 8 steps.

## Accessibility
- [ ] Tab focus ring is visible on buttons, selects, links, and glossary summaries.
- [ ] Screen reader can announce live updates for insights/story/compare.
- [ ] Charts have role/label (`role="img"`, `aria-label`).
- [ ] Color meaning remains understandable in dark and light themes.

## UI/UX
- [ ] Light mode is not flat white and remains readable.
- [ ] Dark mode text contrast is readable in insights, compare, and chart labels.
- [ ] Responsive layout works at 1280px, 1024px, and 768px widths.

## Security
- [ ] External script tags contain `integrity` and `crossorigin`.
- [ ] No HTML/script injection from dynamic text paths.

## Data Trust
- [ ] Data provenance panel displays source/count/missingness/timestamp.
- [ ] Glossary definitions match displayed metrics.
