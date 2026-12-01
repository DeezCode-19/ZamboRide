# ZamboRide maintenance handoff

Develop from the latest `main` and follow the [file ownership and Git workflow](../CONTRIBUTING.md).

## Member 1 · Integration and deployment

Use `feature/project-structure`. Own the shell, data loading, shared contracts, and release documentation. Preserve deep links, accessible view changes, and isolated retry states. Publish reviewed changes to GitHub and verify the public Vercel production domain in a private window.

## Member 2 · Design and responsiveness

Use `feature/ui-design`. Own the responsive styles, icons, typography, and shared presentation helpers. Check the dashboard, trip form, and filter controls at narrow, tablet, and desktop widths. Preserve contrast, visible focus, comfortable touch targets, and reduced-motion support.

## Member 3 · Journey planning, fares, and saved routes

Use `feature/route-finder`. Own ranking, map rendering, fare rules, journey details, recent searches, and saved routes. Check direct, transfer, reversed, and unsupported trips. Test missing times and prices, student fallback, and persistence across reloads. Coordinate new travel modes or pricing assumptions with Member 4.

## Member 4 · Places and transportation data

Use `feature/transport-data`. Own the directory and transport JSON. Find local sources for a few useful corridors and verify directions, times, and fares independently. Preserve existing place IDs, confirm every route reference resolves, and keep demo labels visible until there is evidence for the exact claim.

## Member 5 · Chavacano and accessibility

Use `feature/phrase-guide`. Own the phrase module, JSON, and release smoke checklist. Review Chavacano with a local speaker. Check searches in all three languages, copy feedback, focus order, keyboard operation, mobile overflow, and data failures. Give blockers to the applicable file owner.
