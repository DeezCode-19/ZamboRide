import { button, dataBadge, element, externalLink, icon, stateCard } from "../shared/ui.js";
import { createTripFields, formatDuration, formatFare, heading, modeInfo, routeModes } from "../shared/trip-ui.js";
import { findRoutes } from "./route-search.js";

function selectedPrices(route, riderType) {
  return route.legs.map((leg) => ({
    price: riderType === "student" ? leg.fare.student ?? leg.fare.regular : leg.fare.regular,
    fallback: riderType === "student" && !leg.fare.student && Boolean(leg.fare.regular),
  }));
}

/**
 * @param {import("../shared/contracts.js").Route} route
 * @param {import("../shared/contracts.js").RiderType} riderType
 * @returns {import("../shared/contracts.js").FareEstimate}
 */
export function estimateFare(route, riderType) {
  const selections = selectedPrices(route, riderType);
  const regularFallbackLegs = selections.filter(({ fallback }) => fallback).length;
  const total = selections.reduce((sum, { price }) => sum + (price?.amountCentavos ?? 0), 0);
  if (!selections.length || selections.some(({ price }) => !price) || !Number.isSafeInteger(total)) {
    return { totalCentavos: null, status: null, regularFallbackLegs };
  }
  const usesDemo = route.evidence.status === "demo" || selections.some(({ price }) => price.evidence.status === "demo");
  return { totalCentavos: total, status: usesDemo ? "demo" : "verified", regularFallbackLegs };
}

export function mountFareCalculator(root, transport, actions) {
  const names = new Map(transport.places.map((place) => [place.id, place.name]));
  const result = element("div", { class: "card card-pad fare-result" });
  const regular = element("input", { type: "radio", name: "passenger", value: "regular", checked: "" });
  const student = element("input", { type: "radio", name: "passenger", value: "student" });
  const passenger = element("fieldset", { class: "passenger-fieldset" },
    element("legend", { class: "field-label" }, "Passenger type"),
    element("div", { class: "passenger-options" },
      element("label", { class: "passenger-option" }, regular, "Regular"),
      element("label", { class: "passenger-option" }, student, "Student")));
  const routeSelect = element("select", { id: "fare-itinerary", disabled: "" });
  const routeChoice = element("div", { class: "trip-field", hidden: "" },
    element("label", { class: "field-label", for: "fare-itinerary" }, "Route option"),
    element("div", { class: "select-shell single" }, routeSelect, icon("chevron-down", "select-chevron")));

  let options = [];
  let calculated = false;
  const prompt = () => result.replaceChildren(stateCard("wallet", "Your fare will appear here",
    "Choose a trip and passenger type to see the estimated total and cost by leg."));
  const fields = createTripFields(transport.places, "fare", () => {
    populate();
    if (calculated && options.length) calculate();
    else {
      calculated = false;
      prompt();
    }
  });

  function populate(routeId) {
    const { originId, destinationId } = fields.values();
    options = findRoutes(transport, originId, destinationId, routeId);
    routeSelect.replaceChildren(...options.map((route, index) => element("option", { value: route.id },
      "Option " + (index + 1) + " · " + routeModes(route) + " · " + formatDuration(route.duration))));
    if (options.some((route) => route.id === routeId)) routeSelect.value = routeId;
    routeChoice.hidden = options.length <= 1;
    routeSelect.disabled = options.length <= 1;
  }

  function calculate() {
    if (!fields.validate()) {
      calculated = false;
      prompt();
      return;
    }
    const route = options.find((option) => option.id === routeSelect.value) ?? options[0];
    if (!route) {
      calculated = false;
      result.replaceChildren(stateCard("route", "No route for this trip", "Choose another pair of destinations."));
      actions.announce("No fare is available for this trip.");
      return;
    }

    calculated = true;
    const rider = student.checked ? "student" : "regular";
    const estimate = estimateFare(route, rider);
    const prices = selectedPrices(route, rider);
    const containsDemo = route.evidence.status === "demo" || prices.some(({ price }) => price?.evidence.status === "demo");
    const shownStatus = containsDemo ? "demo" : estimate.status;
    const price = estimate.totalCentavos === null ? "Fare unavailable" : formatFare(estimate.totalCentavos);
    const summary = element("h3", { class: "fare-total" }, price);
    const items = element("ul", { class: "fare-breakdown", "aria-label": "Fare by leg" });
    const sources = new Set();

    prices.forEach(({ price, fallback }, index) => {
      const leg = route.legs[index];
      const value = price ? formatFare(price.amountCentavos) : "Unknown";
      if (price?.evidence.status === "verified") sources.add(price.evidence.sourceUrl);
      items.append(element("li", {},
        element("span", {}, modeInfo[leg.mode].name + " to " + names.get(leg.toId)),
        element("span", {}, value + (fallback ? " (regular)" : ""))));
    });

    result.replaceChildren(heading("wallet", "Estimated fare", rider === "student" ? "Student passenger" : "Regular passenger"), summary);
    if (shownStatus) result.append(dataBadge(shownStatus, "Verified fare estimate"));
    result.append(items);
    for (const source of sources) {
      const link = externalLink(source, "Fare source");
      if (link) result.append(link);
    }
    if (estimate.regularFallbackLegs) result.append(element("p", { class: "fare-caption" },
      "A student fare is unavailable for " + estimate.regularFallbackLegs + (estimate.regularFallbackLegs === 1 ? " leg." : " legs.") + " The estimate uses the known regular fare there."));
    if (estimate.totalCentavos === null) result.append(element("p", { class: "fare-caption" },
      "At least one leg is missing a fare. Ask the driver for the price before boarding."));
    if (shownStatus === "demo") result.append(element("p", { class: "notice" }, icon("info"),
      "Example fares and discounts are for demonstration. Confirm the actual amount before boarding."));
    actions.announce(price + (shownStatus === "demo" ? ". Demonstration data." : "."));
  }

  const submit = button("Calculate fare", "calculator", "button button-primary button-wide search-submit", { type: "submit" });
  const form = element("form", { class: "trip-form", novalidate: "" },
    fields.fields, fields.error, routeChoice, passenger, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    calculate();
  });
  for (const input of [regular, student, routeSelect]) {
    input.addEventListener("change", () => { if (calculated) calculate(); });
  }

  prompt();
  const settings = element("section", { class: "card card-pad" }, heading("calculator", "Set your trip", "Compare trip costs for one passenger."));
  settings.append(transport.places.length >= 2 ? form
    : stateCard("map-pin", "Trip locations are unavailable", "The calculator needs at least two available destinations."));
  root.replaceChildren(element("div", { class: "fare-grid" }, settings, result));
  return {
    setTrip(trip) {
      fields.set(trip);
      populate(trip.routeId);
      if (options.length) calculate();
      else {
        calculated = false;
        prompt();
      }
    },
  };
}
