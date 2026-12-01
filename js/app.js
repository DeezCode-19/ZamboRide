import { mountDestinations } from "./features/destinations.js";
import { mountFareCalculator } from "./features/fare-calculator.js";
import { mountPhraseGuide } from "./features/phrase-guide.js";
import { mountRouteFinder } from "./features/route-finder.js";
import { mountSavedRoutes } from "./features/saved-routes.js";
import { loadPhrases, loadPlaces, loadTransport } from "./shared/data.js";
import { preferences } from "./shared/preferences.js";
import { hydrateIcons, renderLoadError, renderLoading } from "./shared/ui.js";

const defaultView = "route-finder";
const views = new Map([
  ["route-finder", { title: "Trip planner", load: loadTransport, mount: mountRouteFinder }],
  ["fare-calculator", { title: "Fare calculator", load: loadTransport, mount: mountFareCalculator }],
  ["destinations", { title: "Destinations", load: loadPlaces, mount: mountDestinations }],
  ["phrase-guide", { title: "Phrase guide", load: loadPhrases, mount: mountPhraseGuide }],
  ["saved-routes", { title: "Saved routes", load: loadTransport, mount: mountSavedRoutes }],
]);
const navLinks = [...document.querySelectorAll("[data-nav]")];
const toast = document.getElementById("app-toast");
const announcer = document.getElementById("app-announcer");
let activeView;
let toastTimer;
let announceFrame;

function announce(message) {
  window.cancelAnimationFrame(announceFrame);
  announcer.textContent = "";
  announceFrame = window.requestAnimationFrame(() => { announcer.textContent = message; });
}

function notify(message, usesStorage = false) {
  const text = usesStorage && !preferences.canPersist
    ? message + " Browser storage is unavailable. This change lasts until reload." : message;
  toast.textContent = text;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4300);
  announce(text);
}

function showView(id, focus) {
  if (id === activeView && !focus) return;
  activeView = id;
  for (const viewId of views.keys()) document.getElementById(viewId).hidden = viewId !== id;
  document.getElementById("current-view").textContent = views.get(id).title;
  for (const link of navLinks) {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (focus) {
    window.scrollTo(0, 0);
    document.getElementById(id + "-title").focus({ preventScroll: true });
  }
}

function navigate(id, focus = true) {
  const hash = "#" + id;
  if (location.hash !== hash) history.pushState(null, "", hash);
  showView(id, focus);
}

function syncFromLocation(focus) {
  if (activeView && location.hash === "#main-content") return;
  const id = location.hash.slice(1);
  const next = views.has(id) ? id : defaultView;
  showView(next, next !== activeView && focus);
}

function openWithTrip(id, trip) {
  navigate(id);
  const view = views.get(id);
  if (view.controller?.setTrip) view.controller.setTrip(trip);
  else {
    view.pendingTrip = trip;
    mountView(id);
  }
}

const actions = {
  announce,
  notify,
  openTrip: (trip) => openWithTrip("route-finder", trip),
  openFare: (trip) => openWithTrip("fare-calculator", trip),
};

async function mountView(id) {
  const view = views.get(id);
  if (view.loading || view.mounted) return;
  view.loading = true;
  const root = document.getElementById(id + "-root");
  renderLoading(root);
  try {
    const data = await view.load();
    view.controller = view.mount(root, data, actions);
    if (view.pendingTrip && view.controller?.setTrip) {
      view.controller.setTrip(view.pendingTrip);
      delete view.pendingTrip;
    }
    view.mounted = true;
  } catch {
    delete view.controller;
    renderLoadError(root, () => mountView(id));
  } finally {
    view.loading = false;
    root.removeAttribute("aria-busy");
  }
}

document.addEventListener("click", (event) => {
  const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
  if (!link || event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const id = link.hash.slice(1);
  if (!views.has(id)) return;
  event.preventDefault();
  navigate(id);
});
window.addEventListener("popstate", () => syncFromLocation(true));
window.addEventListener("hashchange", () => syncFromLocation(true));

const dialog = document.getElementById("data-dialog");
for (const trigger of document.querySelectorAll("[data-about]")) {
  trigger.addEventListener("click", () => dialog.showModal());
}

hydrateIcons(document);
syncFromLocation(false);
for (const id of views.keys()) mountView(id);
