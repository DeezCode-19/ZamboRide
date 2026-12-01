import { mountDestinations } from "./features/destinations.js";
import { mountFareCalculator } from "./features/fare-calculator.js";
import { mountPhraseGuide } from "./features/phrase-guide.js";
import { mountRouteFinder } from "./features/route-finder.js";
import { loadPhrases, loadPlaces, loadRoutes } from "./shared/data.js";

const places = loadPlaces();
const transport = Promise.all([places, loadRoutes()]).then(([places, routes]) => ({
  places,
  routes,
}));

mountSection("route-finder-root", transport, mountRouteFinder);
mountSection("fare-calculator-root", transport, mountFareCalculator);
mountSection("destinations-root", places, mountDestinations);
mountSection("phrase-guide-root", loadPhrases(), mountPhraseGuide);

/**
 * @template T
 * @param {string} id
 * @param {Promise<T>} dataset
 * @param {(root: HTMLElement, data: T) => void} mount
 */
async function mountSection(id, dataset, mount) {
  const root = document.getElementById(id);

  try {
    const data = await dataset;
    if (root) mount(root, data);
  } catch (error) {
    console.error("Could not mount " + id, error);
    if (!root) return;

    const message = document.createElement("p");
    message.className = "feature-status";
    message.textContent = "This panel is temporarily unavailable.";
    root.replaceChildren(message);
  }
}
