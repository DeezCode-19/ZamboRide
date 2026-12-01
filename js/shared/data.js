const cache = new Map();
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const categories = new Set(["school", "mall", "market", "tourist", "terminal"]);
const modes = new Set(["jeepney", "tricycle", "bus", "walk"]);
const phraseCategories = new Set(["basics", "boarding", "fares", "getting-off"]);

const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isId = (value) => typeof value === "string" && idPattern.test(value);
const isUrl = (value) => isText(value) && URL.canParse(value) && new URL(value).protocol === "https:";
const wholeNumber = (value) => Number.isSafeInteger(value) && value >= 0;

function isEvidence(value) {
  if (!value || (value.status !== "demo" && value.status !== "verified")) return false;
  const hasSource = isUrl(value.sourceUrl) && /^\d{4}-\d{2}-\d{2}$/.test(value.checkedOn);
  return hasSource || (value.status === "demo" && value.sourceUrl === null && value.checkedOn === null);
}

function isPlace(value) {
  return value && isId(value.id) && isText(value.name) && (value.area === undefined || isText(value.area))
    && categories.has(value.category) && typeof value.popular === "boolean" && isEvidence(value.evidence)
    && (value.aliases === undefined || (Array.isArray(value.aliases) && value.aliases.every(isText)))
    && (value.point === undefined || (Array.isArray(value.point) && value.point.length === 2
      && value.point.every((coordinate) => Number.isFinite(coordinate) && coordinate >= 0 && coordinate <= 1)));
}

function isPrice(value) {
  return value === null || (value && wholeNumber(value.amountCentavos) && isEvidence(value.evidence));
}

function isLeg(value) {
  const duration = value?.durationMinutes;
  return value && isId(value.fromId) && isId(value.toId) && value.fromId !== value.toId
    && modes.has(value.mode) && Array.isArray(value.instructions) && value.instructions.length > 0
    && value.instructions.every(isText) && (duration === null || (duration
      && wholeNumber(duration.min) && wholeNumber(duration.max) && duration.min <= duration.max))
    && value.fare && isPrice(value.fare.regular) && isPrice(value.fare.student);
}

function isRoute(value) {
  if (!value || !isId(value.id) || !isId(value.originId) || !isId(value.destinationId)
    || value.originId === value.destinationId || !isEvidence(value.evidence)
    || !Array.isArray(value.legs) || !value.legs.length || !value.legs.every(isLeg)) return false;
  return value.legs[0].fromId === value.originId && value.legs.at(-1).toId === value.destinationId
    && value.legs.every((leg, index) => !index || leg.fromId === value.legs[index - 1].toId);
}

function isPhrase(value) {
  return value && isId(value.id) && (value.category === undefined || phraseCategories.has(value.category))
    && (value.sourceUrl == null || isUrl(value.sourceUrl))
    && ["en", "fil", "cbk"].every((language) => isText(value.translations?.[language]));
}

function loadDataset(key, validate, defaults = {}) {
  if (!cache.has(key)) {
    const url = new URL("../../data/" + key + ".json", import.meta.url);
    const request = fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(12000) }).then(async (response) => {
      if (!response.ok) throw new Error("Could not load " + key + ".");
      const dataset = await response.json();
      const rows = dataset?.[key];
      if (dataset?.schemaVersion !== 1 || !Array.isArray(rows)
        || !rows.every(validate) || new Set(rows.map((row) => row.id)).size !== rows.length) {
        throw new Error("Invalid " + key + " dataset.");
      }
      return rows.map((row) => ({ ...defaults, ...row }));
    }).catch((error) => {
      cache.delete(key);
      throw error;
    });
    cache.set(key, request);
  }
  return cache.get(key);
}

/** @returns {Promise<import("./contracts.js").Place[]>} */
export function loadPlaces() {
  return loadDataset("places", isPlace, { area: "Zamboanga City" });
}

/** @returns {Promise<import("./contracts.js").Route[]>} */
export function loadRoutes() {
  return loadDataset("routes", isRoute);
}

/** @returns {Promise<import("./contracts.js").Phrase[]>} */
export function loadPhrases() {
  return loadDataset("phrases", isPhrase, { category: "basics", sourceUrl: null });
}

export async function loadTransport() {
  const [places, routes] = await Promise.all([loadPlaces(), loadRoutes()]);
  const knownPlaces = new Map(places.map((place) => [place.id, place]));
  for (const route of routes) {
    const endpoints = route.legs.flatMap(({ fromId, toId }) => [fromId, toId]);
    if (endpoints.some((id) => !knownPlaces.has(id))) {
      cache.delete("routes");
      cache.delete("places");
      throw new Error("Some route endpoints are missing from the place directory.");
    }
  }
  return { places, routes };
}
