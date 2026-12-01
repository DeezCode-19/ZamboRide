import {
  button, categoryIcon, createFilters, dataBadge, element, externalLink, placeCategories,
  searchable, searchField, stateCard,
} from "../shared/ui.js";

function placeCard(place, actions) {
  const category = placeCategories[place.category];
  const label = element("div", {}, element("strong", {}, category.singular), element("h3", {}, place.name));
  const header = element("div", { class: "place-top" }, categoryIcon(place.category), label);
  const address = element("p", {}, place.area);
  const plan = button("Set destination", "navigation", "button button-secondary", {
    "aria-label": "Set " + place.name + " as destination",
  });
  plan.addEventListener("click", () => actions.openTrip({ destinationId: place.id }));
  const links = element("div", { class: "place-actions" }, plan);
  const source = externalLink(place.evidence.sourceUrl, "Place source");
  if (source) links.append(source);
  const card = element("article", { class: "card place-card" }, header, address);
  if (place.evidence.status === "demo") card.append(dataBadge("demo"));
  card.append(links);
  return card;
}

export function mountDestinations(root, places, actions) {
  const directory = places.filter((place) => place.popular).sort((a, b) => a.name.localeCompare(b.name));
  const { field, wrapper } = searchField("destination-search", "Search destinations", "Search by name, area, or category");
  const count = element("p", { class: "result-count", role: "status" });
  const grid = element("div", { class: "directory-grid" });
  const content = element("div", {}, count, grid);
  const choices = { all: "All places", ...Object.fromEntries(Object.entries(placeCategories)
    .map(([id, category]) => [id, category.label])) };
  let category = "all";
  const filters = createFilters("Destination category", choices, (value) => {
    category = value;
    render();
  });

  function render() {
    const terms = searchable(field.value).split(/\s+/).filter(Boolean);
    const matches = directory.filter((place) => {
      if (category !== "all" && place.category !== category) return false;
      const keywords = searchable([place.name, place.area, placeCategories[place.category].label, ...(place.aliases ?? [])].join(" "));
      return terms.every((term) => keywords.includes(term));
    });
    count.textContent = matches.length + (matches.length === 1 ? " destination" : " destinations");
    if (!matches.length) {
      const clear = button("Clear filters", null);
      clear.addEventListener("click", () => {
        field.value = "";
        filters.querySelector("button").click();
        field.focus();
      });
      const empty = stateCard("search", "No places found", "Try a different search or category.", clear);
      empty.classList.add("card");
      grid.replaceChildren(empty);
      return;
    }
    grid.replaceChildren(...matches.map((place) => placeCard(place, actions)));
  }

  if (!directory.length) {
    const empty = stateCard("map-pin", "No destinations available", "The destination directory is empty.");
    empty.classList.add("card");
    root.replaceChildren(empty);
    return;
  }
  field.addEventListener("input", render);
  root.replaceChildren(element("div", { class: "directory-tools" }, wrapper, filters), content);
  render();
}
