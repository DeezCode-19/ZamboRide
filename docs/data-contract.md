# ZamboRide data contract

Type definitions are in `js/shared/contracts.js`. Each JSON file contains `"schemaVersion": 1` and the named collection. Empty arrays are valid. Use unique lowercase IDs separated by hyphens. IDs are persisted in saved and recent trips, so keep existing IDs stable.

| File | Collection | Fields |
| --- | --- | --- |
| `data/places.json` | `places` | `id`, `name`, `category`, `popular`, `evidence`, optional `area`, `aliases`, and `point` |
| `data/routes.json` | `routes` | `id`, `originId`, `destinationId`, `evidence`, and ordered `legs` |
| `data/phrases.json` | `phrases` | `id`, `translations` with `en`, `fil`, and `cbk`, optional `category` and `sourceUrl` |

## Places, segments, and phrases

- Place categories are `school`, `mall`, `market`, `tourist`, and `terminal`. Only `popular: true` places appear in the directory. All places appear in the trip selectors. `area` defaults to “Zamboanga City.” Use `aliases` for terms such as “WMSU” and “Magay.”
- `point` is an optional pair of normalized drawing coordinates from 0 to 1. Update it with the route diagram in mind. It represents an illustrative location. An itinerary with a missing point still displays its steps and fare.
- A route record is a directed segment. The first leg starts at `originId`, the last leg ends at `destinationId`, and adjacent legs share an endpoint. All endpoints must appear in `places`. Supply a separate segment for the reverse direction or boarding at an intermediate stop when covered.
- A leg contains `fromId`, `toId`, `mode`, ordered `instructions`, `durationMinutes`, and `fare`. Supported modes are `jeepney`, `tricycle`, `bus`, and `walk`. Use whole-minute ranges with `min` at most `max` or use `null` when time is unknown.
- `fare.regular` and `fare.student` are independently a price or `null`. A price carries `amountCentavos` and `evidence`. Use integer PHP centavos. For example, `1500` displays as ₱15.00. Use zero for known free travel and `null` for an unknown amount.
- Phrase categories are `basics`, `boarding`, `fares`, and `getting-off`. The default is `basics`. Use `sourceUrl` when quoting or adapting a reference. A local speaker can review phrasing and spellings before publication. [IANA language subtag registry](https://www.iana.org/assignments/language-subtag-registry/language-subtag-registry)

## Evidence

Place, segment, and price records carry `evidence` with `status`, `sourceUrl`, and `checkedOn`.

- Use `verified` only when an HTTPS source supports the precise claim and you have recorded the checked date in `YYYY-MM-DD` format. An applicable official fare schedule or order is required for claims about authorized fares or discounts.
- Use `demo` for fictional or unverified information. Use a null source and date for purely illustrative data. Display **Demonstration data** beside the affected place, trip, or fare.
- Segment evidence covers the instructions and time range. The recommendation uses demo status if any segment or place is demo. Even sourced durations are estimates.
- Each passenger price has independent evidence. A full fare total is verified only if the route and all chosen prices are verified. For a student, use the regular price and record a fallback if the leg has no student price. If any required price is unknown, omit the total and show an explanation.

## Feature integration

| File | Interface |
| --- | --- |
| `js/features/route-finder.js` | `mountRouteFinder(root, transport, actions)` and re-exported `findRoutes` |
| `js/features/route-search.js` | `findRoutes(transport, originId, destinationId, preferredId?)`, `tripDuration(route)` |
| `js/features/fare-calculator.js` | `mountFareCalculator(root, transport, actions)`, `estimateFare(route, riderType)` |
| `js/features/destinations.js` | `mountDestinations(root, places, actions)` |
| `js/features/phrase-guide.js` | `mountPhraseGuide(root, phrases, actions)` |
| `js/features/saved-routes.js` | `mountSavedRoutes(root, transport, actions)` |

`transport` contains `places` and `routes`. The route search traverses up to three curated segments and four legs without repeating a stop, prefers complete times, and ranks the results by midpoint duration plus four minutes per leg change. The result duration excludes that ranking penalty and is null if any leg lacks time. The ranked results have a stable ID composed of their segment IDs. An optional preferred ID retains a saved itinerary within the displayed results if its segments are still available. The fare calculator accepts `regular` or `student` and returns `{ totalCentavos, status, regularFallbackLegs }`.

Each mount receives its own element and the data it needs. `actions.openTrip({ originId, destinationId, routeId })` transfers a selection to the planner, and `actions.openFare(trip)` opens the calculator. `actions.announce(message)` and `actions.notify(message)` provide accessible status and visible feedback. The planner and fare calculator return `setTrip(trip)` controllers for the application shell. Use `textContent` or DOM text nodes for data strings.

`js/shared/data.js` validates loaded JSON and provides a shared cache. Errors stay within the panels that use the failing dataset. `js/shared/preferences.js` stores a versioned list of the six most recent unique pairs and saved route IDs in localStorage. It applies updates from other tabs and uses in-memory storage when browser storage is unavailable.
