"use strict";

// Access controls shared by the options and welcome pages: the websites
// checkbox (#web-access) and the file URL status (#file-access-*).
(() => {
  const webCheckbox = document.getElementById("web-access");
  const fileState = document.getElementById("file-access-state");
  const fileButton = document.getElementById("file-access-open");
  const fileHint = document.getElementById("file-access-hint");

  const showWebAccess = (enabled) => {
    webCheckbox.checked = enabled;
  };
  hasWebAccess().then(showWebAccess);
  onWebAccessChange(showWebAccess);

  // The change event is the user gesture that permissions.request() requires.
  webCheckbox.addEventListener("change", () => {
    webCheckbox.disabled = true;
    setWebAccess(webCheckbox.checked)
      .then(showWebAccess)
      .finally(() => {
        webCheckbox.disabled = false;
      });
  });

  async function showFileAccess() {
    const allowed = await hasFileAccess();
    fileState.textContent = allowed ? "Allowed" : "Not allowed yet";
    fileState.classList.toggle("is-on", allowed);
    fileButton.hidden = allowed;
    fileHint.hidden = allowed;
  }
  showFileAccess();
  // The switch lives on chrome://extensions; re-check when the user comes back.
  window.addEventListener("focus", showFileAccess);
  fileButton.addEventListener("click", openExtensionCard);
})();
