/**
 * @param {import("../shared/contracts.js").TransportData} transport
 * @param {string} originId
 * @param {string} destinationId
 * @returns {import("../shared/contracts.js").Route[]}
 */
export function findRoutes(transport, originId, destinationId) {
  return [];
}

/**
 * @param {HTMLElement} root
 * @param {import("../shared/contracts.js").TransportData} transport
 */
export function mountRouteFinder(root, transport) {
  const message = document.createElement("p");
  message.className = "feature-status";
  message.textContent = "Route Finder is in development.";
  root.replaceChildren(message);
}
