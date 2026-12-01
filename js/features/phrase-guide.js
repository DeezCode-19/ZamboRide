import { button, createFilters, element, externalLink, icon, searchable, searchField, stateCard } from "../shared/ui.js";

const labels = { all: "All phrases", boarding: "Directions & boarding", fares: "Fares", "getting-off": "Getting off", basics: "Basics" };
const languages = [["cbk", "Chavacano"], ["en", "English"], ["fil", "Filipino"]];

function phraseCard(phrase, actions) {
  const translations = element("dl", { class: "phrase-translations" });
  const copy = button("", "copy", "icon-button", {
    "aria-label": "Copy Chavacano translation for " + phrase.translations.en, title: "Copy Chavacano translation",
  });
  for (const [id, label] of languages) {
    translations.append(element("div", {}, element("dt", {}, label),
      element("dd", { lang: id }, phrase.translations[id])));
  }

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(phrase.translations.cbk);
      actions.notify("Chavacano phrase copied.");
    } catch {
      const selection = window.getSelection();
      if (!selection) {
        actions.notify("Select the Chavacano phrase to copy it.");
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(translations.querySelector('[lang="cbk"]'));
      selection.removeAllRanges();
      selection.addRange(range);
      actions.notify("Phrase selected. Use your device’s copy command.");
    }
  });

  const card = element("article", { class: "card phrase-card" },
    element("div", { class: "phrase-top" }, element("strong", {}, labels[phrase.category]), copy), translations);
  const source = externalLink(phrase.sourceUrl, "Phrase reference");
  if (source) {
    source.classList.add("phrase-source");
    card.append(source);
  }
  return card;
}

export function mountPhraseGuide(root, phrases, actions) {
  if (!phrases.length) {
    const empty = stateCard("languages", "No phrases available", "The phrase guide has no entries.");
    empty.classList.add("card");
    root.replaceChildren(empty);
    return;
  }
  const { field, wrapper } = searchField("phrase-search", "Search phrases", "Search in Chavacano, English, or Filipino");
  const count = element("p", { class: "result-count", role: "status" });
  const grid = element("div", { class: "phrase-grid" });
  let category = "all";
  const filters = createFilters("Phrase category", labels, (value) => {
    category = value;
    render();
  });

  function render() {
    const terms = searchable(field.value).split(/\s+/).filter(Boolean);
    const matches = phrases.filter((phrase) => {
      if (category !== "all" && category !== phrase.category) return false;
      const translations = searchable(Object.values(phrase.translations).join(" "));
      return terms.every((term) => translations.includes(term));
    });
    count.textContent = matches.length + (matches.length === 1 ? " phrase" : " phrases");
    if (!matches.length) {
      const clear = button("Clear filters", null);
      clear.addEventListener("click", () => {
        field.value = "";
        filters.querySelector("button").click();
        field.focus();
      });
      const empty = stateCard("search", "No matching phrases", "Try a shorter search or choose another category.", clear);
      empty.classList.add("card");
      grid.replaceChildren(empty);
      return;
    }
    grid.replaceChildren(...matches.map((phrase) => phraseCard(phrase, actions)));
  }

  const note = element("p", { class: "notice" }, icon("info"), "Wording and spelling can vary by speaker. Replace bracketed words with the name of your destination.");
  field.addEventListener("input", render);
  root.replaceChildren(element("div", { class: "directory-tools" }, wrapper, filters, note), count, grid);
  render();
}
