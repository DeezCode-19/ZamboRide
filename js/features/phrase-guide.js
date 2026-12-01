/**
 * @param {HTMLElement} root
 * @param {import("../shared/contracts.js").Phrase[]} phrases
 */
export function mountPhraseGuide(root, phrases) {
  const message = document.createElement("p");
  message.className = "feature-status";
  message.textContent = "Chavacano Phrase Guide is in development.";
  root.replaceChildren(message);
}
