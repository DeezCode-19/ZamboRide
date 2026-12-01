/** @returns {Promise<import("./contracts.js").Place[]>} */
export function loadPlaces() {
  return loadDataset("places");
}

/** @returns {Promise<import("./contracts.js").Route[]>} */
export function loadRoutes() {
  return loadDataset("routes");
}

/** @returns {Promise<import("./contracts.js").Phrase[]>} */
export function loadPhrases() {
  return loadDataset("phrases");
}

/** @param {"places" | "routes" | "phrases"} key */
async function loadDataset(key) {
  const url = new URL("../../data/" + key + ".json", import.meta.url);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not load " + key + " (HTTP " + response.status + ").");
  }

  const dataset = await response.json();
  if (dataset?.schemaVersion !== 1 || !Array.isArray(dataset[key])) {
    throw new Error("Unsupported dataset format for " + key + ".");
  }

  return dataset[key];
}
