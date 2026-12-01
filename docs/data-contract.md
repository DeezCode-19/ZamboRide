# ZamboRide shared contract

The source of truth for record and function types is `js/shared/contracts.js` and the JSDoc on feature exports. This document defines the rules shared by all five branches.

## Datasets

Each JSON file is an object with `"schemaVersion": 1` and its named collection. Empty collections are valid. Keep field names and enum values exact.

| File | Collection | Record |
| --- | --- | --- |
| `data/places.json` | `places` | `id`, `name`, `category`, `popular`, `evidence` |
| `data/routes.json` | `routes` | `id`, `originId`, `destinationId`, `evidence`, `legs` |
| `data/phrases.json` | `phrases` | `id`, `translations` with `en`, `fil`, `cbk` |

- Use unique, stable lowercase IDs with hyphens within each collection. Place categories are `school`, `mall`, `market`, `tourist`, and `terminal`. Use `popular: true` for entries that belong in Popular Destinations. The placeholder places use `popular: false`.
- Routes are curated and directional. Include one or more ordered legs. The first `fromId` matches `originId`, the final `toId` matches `destinationId`, and consecutive legs meet at the same place ID. Every endpoint must exist in `places`. Add a separate route record when return directions are known.
- A leg includes `fromId`, `toId`, `mode`, `instructions`, `durationMinutes`, and `fare`. Modes are `jeepney`, `tricycle`, `bus`, and `walk`. Instructions are a nonempty, ordered list of plain-text boarding, transfer, or drop-off steps.
- Use `{ "min": 12, "max": 18 }` for a time range in whole minutes and `null` for unknown duration. Both endpoints are nonnegative, and `min` is at most `max`. Sum corresponding bounds only when every leg has a duration.
- A fare has `regular` and `student` prices. Each price is either `{ "amountCentavos": 1800, "evidence": { ... } }` or `null`. Use nonnegative integers in Philippine centavos, so `1800` displays as **₱18.00**. Use an explicit zero regular fare for a known free leg. Use `null` for an unknown price or discount.
- Use plain text for phrase translations and mark the rendered language of each translation. English uses `en`, Filipino `fil`, and Chavacano `cbk`. Ask a local speaker to review the Chavacano. [IANA language subtag registry](https://www.iana.org/assignments/language-subtag-registry/language-subtag-registry)

## Data evidence and UI labels

Every place, route, and non-null price carries `evidence` with `status`, `sourceUrl`, and `checkedOn`. An unverified or fictional record uses `"status": "demo"` and nullable source/date. Show **Demonstration data** alongside the relevant destination, journey, time, or price. Fictional records should also have clearly fictional names.

Use `"status": "verified"` only after checking a source that supports the exact claim. Store an HTTPS source URL and a calendar date in `YYYY-MM-DD`. Use an official, applicable source for any claimed authorized fare or discount. Route evidence covers instructions and any time range. Time ranges remain estimates even when backed by a source. Evidence on a regular price applies only to that price. For routes that refer to any demonstration place, keep the route marked `demo`.

A complete fare estimate is `demo` when the route or any selected price is `demo`. Label the total **Demonstration data** in that case. A complete estimate is `verified` when the route and all selected prices are verified. Show it as an estimate based on verified fares, along with applicable source details. An incomplete total has `status: null` and should display as unavailable.

## JavaScript entry points

Each mount is called once after its data loads and receives its own DOM element. A mount may render and listen for events within its root. Keep the IDs and named exports stable. Use `textContent` for JSON-provided text.

| Module | Exports | Shell root |
| --- | --- | --- |
| `js/features/route-finder.js` | `mountRouteFinder(root, transport)`, `findRoutes(transport, originId, destinationId)` | `#route-finder-root` |
| `js/features/fare-calculator.js` | `mountFareCalculator(root, transport)`, `estimateFare(route, riderType)` | `#fare-calculator-root` |
| `js/features/destinations.js` | `mountDestinations(root, places)` | `#destinations-root` |
| `js/features/phrase-guide.js` | `mountPhraseGuide(root, phrases)` | `#phrase-guide-root` |

- `transport` is `{ places, routes }`. `findRoutes` returns curated routes matching both selected IDs, or an empty array if the pair is missing, invalid, identical, or unsupported. Render the legs in their published order.
- `estimateFare` takes one route and a rider type of `"regular"` or `"student"`. Use the requested price on each leg. If a student price is missing, use the known regular price and increment `regularFallbackLegs`. If a required price is unknown, return `totalCentavos: null` and `status: null`. Explain regular-fare fallback in the UI when it affects a student estimate.
- The return shape of `estimateFare` is `{ totalCentavos, status, regularFallbackLegs }`. The route finder can import this function to display the regular total. The fare calculator can populate its route choices directly from `transport.routes` to keep the module dependency one-way.
- `js/shared/data.js` loads the JSON collections and checks their envelope. The bootstrap supplies only the datasets each module needs. A rejected load shows an unavailable message in the affected panels. An empty collection is normal and each feature must handle it.
- Keep semantic labels, headings, and native form controls. Announce dynamic results after explicit user actions with a status region. Feature styling belongs in the shared stylesheet, with feature-specific selectors scoped to each panel.
