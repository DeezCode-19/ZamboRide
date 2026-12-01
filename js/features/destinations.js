/**
 * @param {HTMLElement} root
 * @param {import("../shared/contracts.js").Place[]} places
 */
export function mountDestinations(root, places) {
  const message = document.createElement("p");
  message.className = "feature-status";
  message.textContent = "Popular Destinations is in development.";
  root.replaceChildren(message);
}
