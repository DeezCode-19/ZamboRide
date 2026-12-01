# Contributing to ZamboRide

Start from the latest `main` and use your assigned feature branch. Keep pull requests small and ask an owner before changing their files. Merge reviewed PRs into `main`.

## Branches and file ownership

| Member | Branch | Owns |
| --- | --- | --- |
| 1 | `feature/project-structure` | `index.html`, `js/app.js`, `js/shared/data.js`, `js/shared/contracts.js`, root configuration, and shared project documentation |
| 2 | `feature/ui-design` | `css/`, `assets/`, and shared presentation helpers in `js/shared/ui.js` |
| 3 | `feature/route-finder` | `js/features/route-finder.js`, `route-search.js`, `route-map.js`, `fare-calculator.js`, `saved-routes.js`, and `js/shared/trip-ui.js` and `preferences.js` |
| 4 | `feature/transport-data` | `data/places.json`, `data/routes.json`, and `js/features/destinations.js` |
| 5 | `feature/phrase-guide` | `data/phrases.json`, `js/features/phrase-guide.js`, and `docs/smoke-test.md` |

Member 1 coordinates integration and Vercel production. Member 5 tracks keyboard, screen-reader, and device issues. The appropriate file owner makes the fix. See the [member handoffs](docs/member-prompts.md).

## Publish the repository

Member 1 creates the GitHub repository and publishes the reviewed implementation from `main`. Substitute your repository URL below.

```sh
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
git push origin feature/project-structure feature/ui-design feature/route-finder feature/transport-data feature/phrase-guide
```

Use `git remote -v` to check an existing remote. Configure your Git name and email if Git asks for an author when you commit.

## Develop and review

Replace `feature/ui-design` with your assignment.

```sh
git clone https://github.com/OWNER/REPOSITORY.git
cd REPOSITORY
git switch --track origin/feature/ui-design
git fetch origin
git merge origin/main
```

Use `git switch feature/ui-design` for an existing local branch. If the assigned branch has yet to be published, create it with `git switch -c feature/ui-design origin/main`.

Run the site using the [README](README.md). Review your changes, stage only the files in your scope, commit, and push. This example shows a CSS-only change.

```sh
git status --short
git diff
git add css/features.css
git commit -m "Improve mobile trip controls"
git push -u origin feature/ui-design
```

Open a PR to `main` with the test results, relevant screenshots, and any evidence gaps. Retest after resolving conflicts or updating from `main`.

## Collaboration rules

- Keep panel IDs, module exports, and data fields compatible with the [data contract](docs/data-contract.md). Coordinate cross-branch contract changes with Member 1 before implementation.
- Render within the root passed to each feature. Use safe DOM methods for JSON text, native controls, descriptive labels, and visible focus. Member 2 owns shared styles and icon additions.
- Use a relevant source with a checked date for verified claims. Review journeys, durations, and regular and discounted fares separately. Label unverified information as **Demonstration data** and set unknown amounts to `null`.
- Serve public assets locally and keep application dependencies, account requirements, and secrets out of the browser.
- Run the checks relevant to your change. Member 1 and Member 5 run the [release smoke checks](docs/smoke-test.md) on the Vercel production domain.
