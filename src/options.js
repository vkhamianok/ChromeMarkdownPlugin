"use strict";

const form = document.getElementById("settings");
const status = document.getElementById("status");

chrome.storage.sync
  .get(MARKDOWN_SETTINGS_DEFAULTS)
  .then(fillForm)
  .catch(() => fillForm(MARKDOWN_SETTINGS_DEFAULTS));

form.addEventListener("change", save);

function fillForm(settings) {
  form.theme.value = settings.theme;
  form.highlight.checked = settings.highlight;
  form.maxWidth.value = settings.maxWidth;
  form.mermaid.checked = settings.mermaid;
  form.plantuml.checked = settings.plantuml;
  form.plantumlServer.value = settings.plantumlServer;
}

function save() {
  const settings = {
    theme: form.theme.value,
    highlight: form.highlight.checked,
    maxWidth: clampWidth(Number(form.maxWidth.value)),
    mermaid: form.mermaid.checked,
    plantuml: form.plantuml.checked,
    plantumlServer: form.plantumlServer.value.trim() || MARKDOWN_SETTINGS_DEFAULTS.plantumlServer,
  };
  form.plantumlServer.value = settings.plantumlServer;
  form.maxWidth.value = settings.maxWidth; // reflect the normalized value back
  chrome.storage.sync.set(settings).then(() => {
    status.textContent = "Saved ✓";
  });
}

function clampWidth(value) {
  if (!Number.isFinite(value)) return MARKDOWN_SETTINGS_DEFAULTS.maxWidth;
  return Math.min(2000, Math.max(360, Math.round(value)));
}
