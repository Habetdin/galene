"use strict";

let galeneTranslations = {};
function t(s) {
  return Object.prototype.hasOwnProperty.call(galeneTranslations, s) ? galeneTranslations[s] : s;
}

function preferredLanguage() {
  const supported = ["en", "ru", "tt"];
  const saved = localStorage.getItem("galene-language");
  if (supported.indexOf(saved) >= 0) return saved;
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language || "en"];
  return preferences.map(language => language.toLowerCase().split("-")[0])
    .find(language => supported.indexOf(language) >= 0) || "en";
}

async function applyLanguage(language) {
  if (language === "en") return;
  try {
    const response = await fetch(`/translations/${encodeURIComponent(language)}.json`);
    if (!response.ok) return;
    galeneTranslations = await response.json();
  } catch (_) {
    return;
  }
  document.documentElement.lang = language;
  document.title = t(document.title);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.nodeValue.trim();
    const translated = t(text);
    if (translated !== text) node.nodeValue = node.nodeValue.replace(text, () => translated);
  }
  for (const attribute of ["title", "placeholder", "aria-label"]) {
    document.querySelectorAll(`[${attribute}]`).forEach(element => {
      element.setAttribute(attribute, t(element.getAttribute(attribute)));
    });
  }
  document.querySelectorAll('input[type="submit"][value]').forEach(input => {
    input.setAttribute("value", t(input.getAttribute("value")));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const language = preferredLanguage();
  const selector = /** @type {HTMLSelectElement} */ (document.getElementById("langselect"));
  if (selector) {
    selector.value = language;
    selector.onchange = () => {
      localStorage.setItem("galene-language", selector.value);
      location.reload();
    };
  }
  return applyLanguage(language);
});
