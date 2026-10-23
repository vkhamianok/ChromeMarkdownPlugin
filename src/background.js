// Registers the markdown content script for websites while the optional host
// permission is granted (see access.js), and opens the welcome page on install.
importScripts("access.js");

// Events can fire together (install + permission granted); run syncs one at a
// time so two of them never both try to register the same script id.
let syncQueue = Promise.resolve();
function syncWebContentScript() {
  syncQueue = syncQueue.then(syncNow).catch((error) => console.error(error));
  return syncQueue;
}

// Same files as the file:// content script declared in the manifest.
async function syncNow() {
  const [registered] = await chrome.scripting.getRegisteredContentScripts({
    ids: [WEB_ACCESS.scriptId],
  });
  const enabled = await hasWebAccess();
  if (enabled && !registered) {
    const { js, css, run_at: runAt } = chrome.runtime.getManifest().content_scripts[0];
    await chrome.scripting.registerContentScripts([
      { id: WEB_ACCESS.scriptId, matches: WEB_ACCESS.matches, js, css, runAt },
    ]);
  } else if (!enabled && registered) {
    await chrome.scripting.unregisterContentScripts({ ids: [WEB_ACCESS.scriptId] });
  }
}

chrome.runtime.onInstalled.addListener(({ reason }) => {
  syncWebContentScript();
  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    chrome.tabs.create({ url: chrome.runtime.getURL("src/welcome.html") });
  }
});
chrome.runtime.onStartup.addListener(syncWebContentScript);
chrome.permissions.onAdded.addListener(syncWebContentScript);
chrome.permissions.onRemoved.addListener(syncWebContentScript);
