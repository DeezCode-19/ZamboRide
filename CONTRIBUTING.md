# Contributing to ZamboRide

Start each feature from the scaffold on `main`. Keep commits and pull requests within the file ownership below. Merge through pull requests into `main`.

## Branches and file ownership

| Member | Branch | Owns |
| --- | --- | --- |
| 1 | `feature/project-structure` | `index.html`, `js/app.js`, `js/shared/`, root configuration, `README.md`, `CONTRIBUTING.md`, `docs/data-contract.md`, `docs/member-prompts.md` |
| 2 | `feature/ui-design` | `css/styles.css` and any additional files under `css/` |
| 3 | `feature/route-finder` | `js/features/route-finder.js`, `js/features/fare-calculator.js` |
| 4 | `feature/transport-data` | `data/places.json`, `data/routes.json`, `js/features/destinations.js` |
| 5 | `feature/phrase-guide` | `data/phrases.json`, `js/features/phrase-guide.js`, `docs/smoke-test.md` |

Member 1 coordinates the production branch. Request changes to shared markup, styles, and contracts from the owner so multiple PRs can merge independently. Member 5 reports accessibility issues to the relevant owner and keeps the smoke test list.

## Publish the baseline once

Member 1 creates an empty GitHub repository and runs the following from the local scaffold. Replace the example owner and repository name.

```sh
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
git push origin feature/project-structure feature/ui-design feature/route-finder feature/transport-data feature/phrase-guide
```

If `origin` is already configured, inspect it with `git remote -v` and start at the first push. Each feature branch starts from the same scaffold commit.

## Work on an assigned branch

Use your assigned branch in place of `feature/ui-design`. Clone and switch branches once the baseline is published.

```sh
git clone https://github.com/OWNER/REPOSITORY.git
cd REPOSITORY
git switch --track origin/feature/ui-design
```

For an existing local feature branch, use `git switch feature/ui-design`. If only `main` has been published, create the assigned branch with `git switch -c feature/ui-design origin/main`.

Run the local site using the [README](README.md). Check `git status` and `git diff`, then stage only your files. The commands below stage the stylesheet and publish the branch.

```sh
git add css/styles.css
git commit -m "Build mobile dashboard styles"
git fetch origin
git merge origin/main
git push -u origin feature/ui-design
```

Open a draft or review-ready PR into `main`. Include changed files, test evidence, and any open data or integration issues. A mobile screenshot helps review UI changes. Resolve conflicts with the file owner and rerun the checks after merging updates from `main`.

## Collaboration rules

- Keep the versioned JSON shape, mount IDs, and exported function signatures in the [shared contract](docs/data-contract.md). Bring proposed contract changes to Member 1 before using them across branches.
- Keep feature changes under the assigned folders. Render each feature inside its own root and keep feature-specific classes prefixed.
- Mark every unverified route, destination, time, or fare as **Demonstration data** where it appears. Record verifiable sources and dates in the JSON. Leave unknown values empty using the contract.
- Use relative paths and ES modules. Keep the website static and available without visitor authentication.
- Review the primary flow at a narrow viewport and by keyboard. For data changes, confirm the JSON loads and every route place ID resolves.
- Aim for independently reviewable PRs by **1:30 PM Philippine time** and freeze scope for the **2:00 PM** deadline.
