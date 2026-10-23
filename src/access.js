// Rendering .md files on websites is opt-in: the manifest only matches file://,
// and http(s) access is an optional host permission the user grants from the
// options or welcome page. Shared by background.js, options.js and welcome.js,
// together with the check for Chrome's separate "Allow access to file URLs" switch.

const WEB_ACCESS = {
  // Host permissions ignore the path, so the request has to be for whole sites...
  origins: ["*://*/*"],
  // ...but the content script itself only runs on markdown URLs.
  matches: ["*://*/*.md", "*://*/*.markdown"],
  scriptId: "markdown-on-websites",
};

function hasWebAccess() {
  return chrome.permissions.contains({ origins: WEB_ACCESS.origins });
}

// Resolves to the resulting state. Turning access on must run inside a user
// gesture (a click), or Chrome rejects the request.
async function setWebAccess(enabled) {
  if (enabled) await chrome.permissions.request({ origins: WEB_ACCESS.origins });
  else await chrome.permissions.remove({ origins: WEB_ACCESS.origins });
  return hasWebAccess();
}

// The permission can also be changed from chrome://extensions; keep a UI control in sync.
function onWebAccessChange(callback) {
  const update = () => hasWebAccess().then(callback);
  chrome.permissions.onAdded.addListener(update);
  chrome.permissions.onRemoved.addListener(update);
}

// file:// pages need "Allow access to file URLs", a switch only the user can flip
// on the extension's card; the API can read it but not change it.
function hasFileAccess() {
  return chrome.extension.isAllowedFileSchemeAccess();
}

function openExtensionCard() {
  chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` });
}
