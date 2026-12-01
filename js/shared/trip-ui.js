import { button, element, icon } from "./ui.js";

export const modeInfo = {
  jeepney: { name: "Jeepney", icon: "bus-front" },
  tricycle: { name: "Tricycle", icon: "car-front" },
  bus: { name: "Bus", icon: "bus" },
  walk: { name: "Walk", icon: "footprints" },
};

const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
export function formatFare(centavos) {
  return centavos === null ? "Fare unavailable" : peso.format(centavos / 100);
}

export function formatDuration(range) {
  if (!range) return "Time unavailable";
  return (range.min === range.max ? range.min : range.min + "–" + range.max) + " min";
}

export function routeModes(route) {
  return [...new Set(route.legs.map((leg) => modeInfo[leg.mode].name))].join(" + ");
}

export function heading(iconName, title, description) {
  const copy = element("div", {}, element("h2", {}, title));
  if (description) copy.append(element("p", {}, description));
  return element("div", { class: "card-heading" },
    element("span", { class: "heading-icon" }, icon(iconName)), copy);
}

export function createTripFields(places, prefix, onChange) {
  const sorted = places.slice().sort((a, b) => a.name.localeCompare(b.name));
  const errorId = prefix + "-error";
  const error = element("p", { id: errorId, class: "form-error", role: "alert", hidden: "" });

  function field(name, label, placeholder, iconName) {
    const id = prefix + "-" + name;
    const select = element("select", { id, name, required: "", "aria-describedby": errorId },
      element("option", { value: "" }, placeholder));
    for (const place of sorted) select.append(element("option", { value: place.id }, place.name));
    const shell = element("div", { class: "select-shell " + name }, icon(iconName, "field-icon"),
      select, icon("chevron-down", "select-chevron"));
    return { select, group: element("div", { class: "trip-field" },
      element("label", { for: id, class: "field-label" }, label), shell) };
  }

  const origin = field("origin", "Starting point", "Choose your origin", "circle");
  const destination = field("destination", "Destination", "Choose your destination", "map-pin");
  const swap = button("", "arrow-down-up", "icon-button swap-button", {
    "aria-label": "Reverse origin and destination", title: "Reverse origin and destination", disabled: "",
  });
  const fields = element("div", { class: "trip-fields" }, origin.group, destination.group, swap);

  function clearError() {
    error.hidden = true;
    error.textContent = "";
    origin.select.removeAttribute("aria-invalid");
    destination.select.removeAttribute("aria-invalid");
  }

  function updateSwap() {
    swap.disabled = origin.select.value === destination.select.value;
  }

  function changed(reason) {
    updateSwap();
    clearError();
    onChange(reason);
  }

  for (const { select } of [origin, destination]) select.addEventListener("change", () => changed("select"));
  swap.addEventListener("click", () => {
    const first = origin.select.value;
    origin.select.value = destination.select.value;
    destination.select.value = first;
    changed("swap");
  });

  return {
    fields, error,
    values() {
      return { originId: origin.select.value, destinationId: destination.select.value };
    },
    set({ originId, destinationId }) {
      if (originId !== undefined) {
        origin.select.value = originId ?? "";
        if (origin.select.selectedIndex === -1) origin.select.value = "";
      }
      if (destinationId !== undefined) {
        destination.select.value = destinationId ?? "";
        if (destination.select.selectedIndex === -1) destination.select.value = "";
      }
      updateSwap();
      clearError();
    },
    validate() {
      clearError();
      const first = origin.select.value;
      const last = destination.select.value;
      if (first && last && first !== last) return true;
      const invalid = [];
      if (!first) invalid.push(origin.select);
      if (!last || (first && first === last)) invalid.push(destination.select);
      error.textContent = !first || !last
        ? "Choose a starting point and a destination."
        : "Choose a destination different from your starting point.";
      error.hidden = false;
      invalid.forEach((select) => select.setAttribute("aria-invalid", "true"));
      invalid[0].focus();
      return false;
    },
  };
}
