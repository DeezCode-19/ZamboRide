/**
 * @param {import("../shared/contracts.js").Route} route
 * @param {import("../shared/contracts.js").RiderType} riderType
 * @returns {import("../shared/contracts.js").FareEstimate}
 */
export function estimateFare(route, riderType) {
  return { totalCentavos: null, status: null, regularFallbackLegs: 0 };
}

/**
 * @param {HTMLElement} root
 * @param {import("../shared/contracts.js").TransportData} transport
 */
export function mountFareCalculator(root, transport) {
  const message = document.createElement("p");
  message.className = "feature-status";
  message.textContent = "Fare Calculator is in development.";
  root.replaceChildren(message);
}
