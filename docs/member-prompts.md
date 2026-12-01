# ZamboRide development prompts

Use the prompt for your assigned branch. Start from the scaffold on `main`. The GDG Zamboanga Buildathon deadline is **2:00 PM Philippine time on December 1, 2026**. Aim for a reviewable PR by **1:30 PM**.

## Member 1 · Homepage, integration, and deployment

Work on `feature/project-structure`. Own `index.html`, `js/app.js`, `js/shared/`, root configuration, and the shared project documentation. Build a compact public homepage that introduces ZamboRide and lets commuters reach the four sections quickly. Keep the existing section IDs and mount targets stable. Integrate feature branches through their existing named exports and keep data failures isolated to affected sections. Publish the scaffold baseline and shared branches to GitHub, coordinate reviews, and deploy merged `main` to Vercel. For acceptance, open the production domain in a private browser window, verify all four panels and data requests, and share the public URL.

## Member 2 · Mobile-first UI

Work on `feature/ui-design`. Own `css/`. Style the shell, navigation, feature panels, forms, and results with readable typography, consistent spacing, and clear status labels. Make the layout work at a 320 px viewport, with wrapping navigation, comfortable touch targets, visible keyboard focus, and clear contrast. Keep animation minimal and respect reduced-motion preferences where animation is used. Use the scaffold to design independently and coordinate any markup changes with its owner. For acceptance, attach narrow and wide viewport screenshots and check that the interface has no horizontal scrolling.

## Member 3 · Route finder and fare calculator

Work on `feature/route-finder`. Own `js/features/route-finder.js` and `js/features/fare-calculator.js`. Implement the exported interfaces in the shared data contract. Use the fictional campus-to-market trip to develop without waiting for the data branch. Offer origin and destination selectors, show curated route options and ordered legs, and display duration ranges and fare estimates when the data supports them. Handle the reverse or unsupported trip, identical selections, empty data, unknown values, and student fares with the documented regular-fare fallback. Show **Demonstration data** or verified-fare evidence as applicable. For acceptance, select the fictional trip, try an unsupported pair, compare both fare types, and check a trip with an unavailable fare.

## Member 4 · Transport data and popular destinations

Work on `feature/transport-data`. Own `data/places.json`, `data/routes.json`, and `js/features/destinations.js`. Follow the shared data contract. Prioritize a small set of useful destinations across schools and universities, malls, markets, tourist spots, and terminals as evidence permits. Add a few curated directional trips with boarding, transfer, and drop-off steps where you can substantiate them. Use an applicable official source for verified fare amounts and discount claims. Mark unverified information as **Demonstration data** and record missing values as `null`. Render only `popular: true` destinations in the directory and handle an empty collection. For acceptance, confirm the JSON parses, all route references resolve, and the visible provenance labels match their records.

## Member 5 · Chavacano, accessibility, and testing

Work on `feature/phrase-guide`. Own `data/phrases.json`, `js/features/phrase-guide.js`, and `docs/smoke-test.md`. Add a short phrase list for asking about routes, boarding, fares, and where to get off. Store English, Filipino, and Chavacano in the shared translation fields and ask a local speaker to review the Chavacano. Render the three languages with visible labels and appropriate language attributes. Check keyboard navigation, focus, form labels, result announcements, and narrow layouts. Record smoke tests for an example trip, no route, regular and student estimates, data labels, failed or empty data, and public access. Coordinate cross-file accessibility fixes with the file owners. For acceptance, show the three-language guide and hand Member 1 the completed smoke test results or any blocking findings.
