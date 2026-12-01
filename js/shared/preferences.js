const storageKey = "zamboride.preferences.v1";
const maxRecent = 6;
const events = new EventTarget();
let canPersist = true;

function isTrip(value) {
  return value && typeof value.originId === "string" && typeof value.destinationId === "string";
}

function load() {
  let raw;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    canPersist = false;
  }

  try {
    const value = JSON.parse(raw);
    return {
      recent: Array.isArray(value?.recent) ? value.recent.filter(isTrip).slice(0, maxRecent) : [],
      saved: Array.isArray(value?.saved)
        ? value.saved.filter((item) => isTrip(item) && typeof item.routeId === "string")
        : [],
    };
  } catch {
    return { recent: [], saved: [] };
  }
}

let state = load();

window.addEventListener("storage", (event) => {
  if (event.key !== null && event.key !== storageKey) return;
  state = load();
  events.dispatchEvent(new Event("change"));
});

function publish() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    canPersist = true;
  } catch {
    canPersist = false;
  }
  events.dispatchEvent(new Event("change"));
}

function samePair(a, b) {
  return a.originId === b.originId && a.destinationId === b.destinationId;
}

function savedIndex(trip) {
  return state.saved.findIndex((stored) => samePair(stored, trip) && stored.routeId === trip.routeId);
}

export const preferences = {
  get recent() { return state.recent.slice(); },
  get saved() { return state.saved.slice(); },
  get canPersist() { return canPersist; },
  onChange(listener) { events.addEventListener("change", listener); },
  remember(trip) {
    const { originId, destinationId } = trip;
    const item = { originId, destinationId };
    state.recent = [item, ...state.recent.filter((previous) => !samePair(item, previous))].slice(0, maxRecent);
    publish();
  },
  clearRecent() {
    state.recent = [];
    publish();
  },
  isSaved(trip) {
    return savedIndex(trip) >= 0;
  },
  toggleSaved(trip) {
    const index = savedIndex(trip);
    if (index >= 0) state.saved.splice(index, 1);
    else {
      const { originId, destinationId, routeId } = trip;
      state.saved.unshift({ originId, destinationId, routeId });
    }
    publish();
    return index < 0;
  },
};
