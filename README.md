# ZamboRide

ZamboRide is a mobile-first public transportation assistant for students, tourists, and residents in Zamboanga City. The GDG Zamboanga Buildathon MVP will offer trip directions, fare estimates, popular destinations, and a Chavacano commuting phrase guide. Visitors can use the site without an account.

This repository starts with the page shell, shared contracts, and feature placeholders. The sample journey, stops, duration, and fares are fictional development fixtures marked `demo`.

## Run locally

Use Git to clone the team repository and Python 3 to serve it. Run this command from the repository root to start the server.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/). On Windows, `py -3` can substitute for `python`. Serve over HTTP so the browser can load ES modules and fetch JSON. There is no package installation, build step, API key, or database setup.

## Project layout

```text
index.html             Page shell and feature mount points
css/styles.css         Shared responsive styles
js/app.js              Application bootstrap
js/features/           Route finder, fare calculator, destinations, phrase guide
js/shared/             Data loader and JSDoc contracts
data/                  Places, routes, and phrases as versioned JSON
docs/                  Data contract and five development prompts
vercel.json            Static deployment configuration
```

## Team responsibilities

| Member | Branch | Responsibility |
| --- | --- | --- |
| 1 | `feature/project-structure` | Homepage, shared interfaces, integration, and Vercel deployment |
| 2 | `feature/ui-design` | Mobile-first layout, shared CSS, typography, and interaction states |
| 3 | `feature/route-finder` | Route finder, directions, trip times, fare totals, and student estimates |
| 4 | `feature/transport-data` | Transportation data, evidence, and popular destinations |
| 5 | `feature/phrase-guide` | Phrase guide, translation review, accessibility, and smoke testing |

Read the [shared contract](docs/data-contract.md), [contribution guide](CONTRIBUTING.md), and [individual development prompts](docs/member-prompts.md) before opening a feature PR.

## Deploy on Vercel

1. Import the team GitHub repository into Vercel. Select the repository root and use `main` for production.
2. The checked-in configuration serves the repository root as static files with the Other framework preset. No install command, build command, or environment variables are needed.
3. Verify the production domain in a private browser window. Load each section and confirm that the site opens without a login and each data request succeeds. Share the production domain with the judges.

[Vercel build configuration](https://vercel.com/docs/builds/configure-a-build) · [GitHub deployment](https://vercel.com/docs/git/vercel-for-github) · [Deployment Protection](https://vercel.com/docs/deployment-protection)

## Buildathon deadline

December 1, 2026, at **2:00 PM Philippine time**. Aim for reviewable PRs by **1:30 PM** and a production smoke test by **1:50 PM**. A few curated trips with clear data labels and simple empty states are enough for the MVP.
