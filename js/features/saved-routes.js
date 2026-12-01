import { button, dataBadge, element, icon, stateCard } from "../shared/ui.js";
import { formatDuration, routeModes } from "../shared/trip-ui.js";
import { preferences } from "../shared/preferences.js";
import { findRoutes } from "./route-search.js";

export function mountSavedRoutes(root, transport, actions) {
  const names = new Map(transport.places.map((place) => [place.id, place.name]));
  const list = element("div", { class: "saved-list" });

  function render() {
    if (!preferences.saved.length) {
      const link = element("a", { class: "button button-primary", href: "#route-finder" }, "Plan a trip");
      const empty = stateCard("bookmark", "No saved routes", "Open a route’s details and save it to find it here next time.", link);
      empty.classList.add("card");
      list.replaceChildren(empty);
      return;
    }

    list.replaceChildren(...preferences.saved.map((trip) => {
      const first = names.get(trip.originId);
      const last = names.get(trip.destinationId);
      const route = findRoutes(transport, trip.originId, trip.destinationId, trip.routeId).find(({ id }) => id === trip.routeId);
      const title = (first ?? "Unavailable origin") + " → " + (last ?? "Unavailable destination");
      const open = button(route ? "View route" : "Find alternatives", null);
      open.addEventListener("click", () => actions.openTrip(trip));
      const remove = button("", "trash-2", "icon-button", { "aria-label": "Remove " + title, title: "Remove saved route" });
      remove.addEventListener("click", () => {
        preferences.toggleSaved(trip);
        actions.notify("Route removed from saved routes.", true);
        root.querySelector(".saved-list button, .saved-list a")?.focus();
      });
      const content = element("div", { class: "saved-row-content" }, element("h3", {}, title),
        element("p", {}, route ? routeModes(route) + " · " + formatDuration(route.duration) : "This itinerary is no longer in the dataset."));
      if (route?.evidence.status === "demo") content.append(dataBadge("demo"));
      const controls = element("div", { class: "saved-row-actions" });
      if (first && last) controls.append(open);
      controls.append(remove);
      return element("div", { class: "card saved-row" }, icon("bookmark"), content, controls);
    }));
  }

  root.replaceChildren(list, element("p", { class: "saved-note" }, "Saved trips stay on this device."));
  preferences.onChange(render);
  render();
}
