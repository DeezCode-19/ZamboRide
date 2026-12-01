import { button, categoryIcon, dataBadge, element, externalLink, icon, placeCategories, stateCard } from "../shared/ui.js";
import { createTripFields, formatDuration, formatFare, heading, modeInfo, routeModes } from "../shared/trip-ui.js";
import { preferences } from "../shared/preferences.js";
import { estimateFare } from "./fare-calculator.js";
import { createRouteMap } from "./route-map.js";
import { findRoutes } from "./route-search.js";

export { findRoutes } from "./route-search.js";

const demoTrip = { originId: "kcc-mall", destinationId: "fort-pilar" };
const featuredIds = ["fort-pilar", "kcc-mall", "ibt"];

function metric(name, text) {
  return element("span", {}, icon(name), text);
}

function tripDetails(route, byId, actions, fare) {
  const isDemo = route.evidence.status === "demo" || fare.status === "demo";
  const body = element("div", { class: "route-details" });
  if (isDemo) body.append(element("p", { class: "notice" }, icon("info"),
    "Boarding points, times, and fares shown here are examples. Confirm the trip locally."));
  const timeline = element("ol", { class: "timeline", "aria-label": "Trip steps" });

  if (route.sources) {
    const links = new Set(route.sources.filter((source) => source.status === "verified").map((source) => source.sourceUrl));
    for (const url of links) {
      const link = externalLink(url, "Route reference");
      if (link) body.append(link);
    }
  }
  for (const leg of route.legs) {
    const mode = modeInfo[leg.mode];
    timeline.append(element("li", {},
      element("span", { class: "timeline-icon" }, icon(mode.icon)),
      element("div", {},
        element("strong", {}, mode.name + " to " + byId.get(leg.toId).name),
        element("small", {}, "From " + byId.get(leg.fromId).name + " · " + formatDuration(leg.durationMinutes)),
        element("ol", {}, ...leg.instructions.map((instruction) => element("li", {}, instruction))))));
  }

  const trip = { originId: route.originId, destinationId: route.destinationId, routeId: route.id };
  const save = button("Save route", "bookmark", "button button-secondary saved-button", { "aria-label": "Save route" });
  const price = button("Estimate fare", "calculator");
  price.addEventListener("click", () => actions.openFare(trip));

  function refreshSave() {
    const saved = preferences.isSaved(trip);
    save.setAttribute("aria-pressed", String(saved));
    save.replaceChildren(icon(saved ? "bookmark-check" : "bookmark"), saved ? "Saved route" : "Save route");
  }

  refreshSave();
  save.addEventListener("click", () => {
    const saved = preferences.toggleSaved(trip);
    actions.notify(saved ? "Route saved." : "Route removed from saved routes.", true);
  });
  body.append(timeline, element("div", { class: "route-actions" }, save, price));
  return { body, refreshSave };
}

function routeCard(route, index, byId, actions, map, opened) {
  const fare = estimateFare(route, "regular");
  const title = element("span", { class: "route-option-title" }, routeModes(route));
  if (!index) title.append(element("span", { class: "recommendation" }, "Recommended"));
  const badge = dataBadge(route.evidence.status === "demo" || fare.status === "demo" ? "demo" : "verified");
  title.append(badge);
  const routeSummary = element("summary", {},
    element("span", { class: "route-bubble" }, icon(modeInfo[route.legs[0].mode].icon)),
    element("span", { class: "route-option-info" }, title,
      element("span", { class: "route-metrics" },
        metric("clock-3", formatDuration(route.duration)),
        metric("wallet", formatFare(fare.totalCentavos)),
        metric("route", route.legs.length + (route.legs.length === 1 ? " leg" : " legs")))),
    icon("chevron-down", "route-chevron"));
  const { body, refreshSave } = tripDetails(route, byId, actions, fare);
  const details = element("details", { class: "card route-option", name: "trip-options", "data-route-id": route.id },
    routeSummary, body);
  details.open = opened;
  details.addEventListener("toggle", () => {
    if (details.open) map.setRoute(route);
  });
  return { details, refreshSave };
}

function popularPlaces(places, activate) {
  const popular = places.filter((place) => place.popular);
  if (!popular.length) return null;
  const preview = [...new Set([...featuredIds.map((id) => popular.find((place) => place.id === id)).filter(Boolean), ...popular])].slice(0, 3);
  const cards = preview.map((place) => {
    const details = element("span", {}, element("strong", {}, place.name),
      element("small", {}, placeCategories[place.category].singular + " · " + place.area));
    if (place.evidence.status === "demo") details.append(dataBadge("demo"));
    const card = element("button", { type: "button", class: "card popular-card" },
      categoryIcon(place.category), details, icon("chevron-right", "chevron-inline"));
    card.addEventListener("click", () => activate({ destinationId: place.id }));
    return card;
  });
  return element("section", { class: "panel-gap", "aria-labelledby": "popular-preview-heading" },
    element("div", { class: "section-heading" },
      element("h2", { id: "popular-preview-heading" }, "Popular destinations"),
      element("a", { class: "inline-link", href: "#destinations" }, "View all destinations")),
    element("div", { class: "popular-grid" }, ...cards));
}

export function mountRouteFinder(root, transport, actions) {
  const byId = new Map(transport.places.map((place) => [place.id, place]));
  if (byId.size < 2) {
    const unavailable = stateCard("map-pin", "Trip locations are unavailable", "The planner needs at least two available destinations.");
    unavailable.classList.add("card");
    root.replaceChildren(unavailable);
    return { setTrip() {} };
  }

  const map = createRouteMap(transport.places);
  const results = element("section", { class: "panel-gap", hidden: "", "aria-labelledby": "route-results-title" });
  const resultsTitle = element("h2", { id: "route-results-title", tabindex: "-1" }, "Suggested routes");
  const suggestions = element("div", { class: "trip-results" });
  results.append(element("div", { class: "section-heading" }, resultsTitle), suggestions);
  const historyTitle = element("h2", { id: "recent-searches-title", tabindex: "-1" }, "Recent searches");
  const recent = element("div", { class: "history-list" });
  const clear = button("Clear history", null, "text-button");
  const history = element("section", { class: "panel-gap", "aria-labelledby": "recent-searches-title" },
    element("div", { class: "section-heading" }, historyTitle, clear), recent);

  let refreshSavedButtons = [];
  const fields = createTripFields(transport.places, "planner", (reason) => {
    const shouldSearch = reason === "swap" && !results.hidden;
    resetResults();
    const values = fields.values();
    if (shouldSearch && values.originId && values.destinationId) search();
  });

  function resetResults() {
    results.hidden = true;
    suggestions.replaceChildren();
    refreshSavedButtons = [];
    map.setRoute(null);
  }

  function search(selectedId, focusResults = false) {
    if (!fields.validate()) return;
    const values = fields.values();
    const routes = findRoutes(transport, values.originId, values.destinationId, selectedId);
    preferences.remember(values);
    results.hidden = false;
    refreshSavedButtons = [];
    if (!routes.length) {
      const empty = stateCard("route", "No route found", "Try a different starting point or destination. Coverage is limited to the trips in the demo dataset.");
      empty.classList.add("card");
      suggestions.replaceChildren(empty);
      map.setRoute(null);
      actions.announce("No route found for this trip.");
    } else {
      const selected = routes.find((route) => route.id === selectedId) ?? routes[0];
      const cards = routes.map((route, index) => routeCard(route, index, byId, actions, map, route.id === selected.id));
      suggestions.replaceChildren(...cards.map(({ details }) => details));
      refreshSavedButtons = cards.map(({ refreshSave }) => refreshSave);
      map.setRoute(selected);
      actions.announce(routes.length + (routes.length === 1 ? " route found." : " routes found."));
    }
    if (focusResults) resultsTitle.focus();
  }

  function setTrip(trip) {
    const isComplete = Boolean(trip.originId && trip.destinationId);
    fields.set(trip);
    let values = fields.values();
    resetResults();
    if (!isComplete && values.originId === values.destinationId) {
      fields.set({ originId: "" });
      values = fields.values();
    }
    if (values.originId && values.destinationId) search(trip.routeId, isComplete);
    else root.querySelector("#planner-origin").focus();
  }

  function renderRecent() {
    const items = preferences.recent.filter((item) => byId.has(item.originId) && byId.has(item.destinationId));
    clear.hidden = items.length === 0;
    if (!items.length) {
      recent.replaceChildren(stateCard("history", "No recent searches", "Trips you search for will appear here for quick access."));
      return;
    }
    recent.replaceChildren(...items.map((item) => {
      const row = element("button", { class: "card history-row", type: "button" }, icon("history"),
        element("strong", {}, byId.get(item.originId).name + " → " + byId.get(item.destinationId).name),
        icon("chevron-right"));
      row.addEventListener("click", () => setTrip(item));
      return row;
    }));
  }

  clear.addEventListener("click", () => {
    preferences.clearRecent();
    historyTitle.focus();
    actions.notify("Recent searches cleared.", true);
  });
  preferences.onChange(() => {
    renderRecent();
    refreshSavedButtons.forEach((refresh) => refresh());
  });

  const form = element("form", { class: "trip-form", novalidate: "" }, fields.fields, fields.error,
    button("Find routes", "search", "button button-primary button-wide search-submit", { type: "submit" }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    search(undefined, true);
  });

  const setup = element("section", { class: "card card-pad" },
    heading("route", "Plan a trip", "Choose your starting point and destination."), form);
  const sample = findRoutes(transport, demoTrip.originId, demoTrip.destinationId).length
    ? demoTrip : transport.routes[0];
  if (sample) {
    const starter = button("Try a sample trip", null, "text-button sample-link");
    starter.addEventListener("click", () => setTrip(sample));
    setup.append(starter);
  }
  const demoCoverage = transport.routes.some((route) => route.evidence.status === "demo"
    || route.legs.some((leg) => [leg.fare.regular, leg.fare.student].some((price) => price?.evidence.status === "demo")))
    || transport.places.some((place) => place.evidence.status === "demo");
  if (demoCoverage) setup.append(element("p", { class: "notice" }, icon("info"),
    "Trip estimates may use demonstration data. Check the route and fare labels before you travel."));

  const grid = element("div", { class: "planner-grid" }, setup, map.figure);
  root.replaceChildren(grid, results);
  const popular = popularPlaces(transport.places, setTrip);
  if (popular) root.append(popular);
  root.append(history);
  renderRecent();
  return { setTrip };
}
