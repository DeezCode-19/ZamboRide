# ZamboRide

ZamboRide is a public commute planner for students, tourists, and residents in Zamboanga City. It runs as a static HTML, CSS, and JavaScript site. Visitors can use every feature without an account.

- **Plan a trip** using two destinations, compare suggested routes, reverse the trip, and expand the boarding and drop-off steps.
- **Estimate a fare** for one regular or student passenger. The calculator shows costs by leg, missing fares, and any regular-fare fallback.
- **Explore destinations** through searchable categories and links to the organizations that identify each landmark.
- **Search the Chavacano guide** in Chavacano, English, or Filipino and copy a phrase.
- **Reopen recent searches and saved routes.** Both stay in the browser's local storage.

## Run locally

Open a terminal in the repository root and start a local HTTP server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [ZamboRide on localhost](http://127.0.0.1:8000/). On Windows, `py -3` can substitute for `python`. The site uses browser ES modules and local JSON, so serve it over HTTP. Repository dependencies, build commands, environment variables, and API keys are unnecessary.

## Data and recommendations

The destination directory identifies real landmarks and provides its sources. Boarding instructions, times, routes, and prices in the release dataset are labeled **Demonstration data**. Confirm the route and price locally before boarding. The map is a schematic drawn from illustrative points.

The planner searches a directed graph of curated segments, considers up to three segments and four legs, and shows the three highest-ranked distinct trips. It prioritizes known travel times, then ranks midpoint travel time with a four-minute penalty per change of leg. The displayed range sums the leg estimates and excludes that ranking penalty. See the [data contract](docs/data-contract.md) for the schema, fare calculations, and evidence rules.

## Repository and team

| Member | Branch | Owns |
| --- | --- | --- |
| 1 | `feature/project-structure` | Shell, integration, deployment, shared contracts |
| 2 | `feature/ui-design` | Layout, CSS, icons, typography |
| 3 | `feature/route-finder` | Route search, map, fare calculator, saved routes |
| 4 | `feature/transport-data` | Places, routes, and destination directory |
| 5 | `feature/phrase-guide` | Phrase data, phrase guide, accessibility checks |

- `index.html`, `css/`, and `assets/` contain the page shell, styles, Inter font, and Lucide icon subset.
- `js/app.js` coordinates navigation and data loading. `js/shared/` holds contracts, rendering utilities, and browser storage.
- `js/features/` contains the individual screens and route search. `data/` holds versioned JSON.
- Use the [collaboration guide](CONTRIBUTING.md), [member handoffs](docs/member-prompts.md), and [release smoke checks](docs/smoke-test.md).

## Deploy publicly on Vercel

1. Import the team GitHub repository into Vercel. Select the repository root and use `main` for production.
2. Keep the static settings defined in `vercel.json`. It uses the Other framework preset and serves the root without a build or install step.
3. Open the production domain in a private window. Confirm the domain allows public access, run the [release smoke checks](docs/smoke-test.md), and share that URL.

[Vercel build configuration](https://vercel.com/docs/builds/configure-a-build) · [GitHub integration](https://vercel.com/docs/git/vercel-for-github) · [Deployment Protection](https://vercel.com/docs/deployment-protection)

## Asset credits

Inter 4.1 and the Lucide 0.468.0 glyphs are served locally. Their licenses, including the Feather license for derived glyphs, are in `assets/`. [Inter source](https://github.com/rsms/inter/tree/v4.1) · [Lucide source](https://github.com/lucide-icons/lucide/tree/0.468.0)
