const svgNamespace = "http://www.w3.org/2000/svg";
const iconSprite = new URL("../../assets/lucide.svg", import.meta.url);

export function icon(name, className = "") {
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("class", ["icon", className].filter(Boolean).join(" "));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(svgNamespace, "use");
  use.setAttribute("href", iconSprite.href + "#" + name);
  svg.append(use);
  return svg;
}

export function hydrateIcons(root) {
  for (const target of root.querySelectorAll("[data-icon]")) {
    target.prepend(icon(target.dataset.icon));
  }
}

export function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value != null) node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

export function button(text, iconName, className = "button button-secondary", attributes = {}) {
  return element("button", { type: "button", class: className, ...attributes },
    ...(iconName ? [icon(iconName)] : []), ...(text ? [text] : []));
}

export function stateCard(iconName, title, detail, action) {
  const contents = [
    element("span", { class: "state-icon" }, icon(iconName)),
    element("strong", { class: "state-title" }, title),
    element("p", {}, detail),
  ];
  if (action) contents.push(action);
  return element("div", { class: "state-card" }, ...contents);
}

export function dataBadge(status, verifiedLabel = "Verified") {
  if (!status) return null;
  return element("span", { class: "badge badge-" + status },
    icon(status === "verified" ? "shield-check" : "info"),
    status === "verified" ? verifiedLabel : "Demonstration data");
}

export function externalLink(url, text) {
  if (typeof url !== "string" || !url.startsWith("https://")) return null;
  return element("a", { class: "inline-link", href: url, target: "_blank", rel: "noopener noreferrer" },
    text, icon("external-link"));
}

export function renderLoading(root) {
  root.setAttribute("aria-busy", "true");
  const wait = stateCard("loader-circle", "Loading trip information", "This usually takes a moment.");
  wait.classList.add("card", "loading-state");
  wait.setAttribute("role", "status");
  root.replaceChildren(wait);
}

export function renderLoadError(root, retry) {
  const action = button("Try again", "rotate-ccw");
  action.addEventListener("click", retry);
  const card = stateCard("circle-alert", "Could not load this section", "Check your connection and try again.", action);
  card.classList.add("card");
  card.setAttribute("role", "alert");
  root.replaceChildren(card);
}

export const placeCategories = {
  school: { label: "Schools", singular: "School", icon: "graduation-cap", tone: "blue" },
  mall: { label: "Malls", singular: "Mall", icon: "shopping-bag", tone: "purple" },
  market: { label: "Markets", singular: "Market", icon: "store", tone: "amber" },
  tourist: { label: "Attractions", singular: "Attraction", icon: "landmark", tone: "green" },
  terminal: { label: "Terminals", singular: "Terminal", icon: "bus-front", tone: "blue" },
};

export function categoryIcon(category) {
  const { icon: name, tone } = placeCategories[category];
  return element("span", { class: "category-icon tone-" + tone }, icon(name));
}

export function searchable(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();
}

export function searchField(id, label, placeholder) {
  const field = element("input", {
    id, type: "search", class: "search-input", placeholder, autocomplete: "off",
  });
  const wrapper = element("div", { class: "search-field" },
    element("label", { for: id, class: "sr-only" }, label), icon("search"), field);
  return { field, wrapper };
}

export function createFilters(label, choices, select) {
  const group = element("div", { class: "filters", role: "group", "aria-label": label });
  for (const [value, name] of Object.entries(choices)) {
    const choice = button(name, null, "chip", { "aria-pressed": String(value === "all") });
    choice.addEventListener("click", () => {
      for (const sibling of group.children) sibling.setAttribute("aria-pressed", String(sibling === choice));
      select(value);
    });
    group.append(choice);
  }
  return group;
}
