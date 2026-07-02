(() => {
  "use strict";

  // Chrome shows a markdown file as plain text wrapped in a single <pre>.
  // Anything else on a matched URL is an actual web app we must not touch.
  const pre = document.body ? document.body.querySelector(":scope > pre") : null;
  const isRawText = document.contentType === "text/plain" || pre !== null;
  if (!isRawText) return;

  const source = pre ? pre.textContent : document.body.textContent;

  chrome.storage.sync
    .get(MARKDOWN_SETTINGS_DEFAULTS)
    .then(render)
    .catch(() => render(MARKDOWN_SETTINGS_DEFAULTS));

  function render(settings) {
    marked.setOptions({ gfm: true });
    const cleanHtml = DOMPurify.sanitize(marked.parse(source));

    const article = document.createElement("article");
    article.className = "markdown-body";
    article.style.maxWidth = `${settings.maxWidth}px`;
    article.style.margin = "0 auto"; // inline, to beat margin:0 from the theme
    article.innerHTML = cleanHtml;
    document.body.replaceChildren(article);

    applyTheme(settings.theme);

    if (settings.highlight) {
      article.querySelectorAll("pre code").forEach((block) => hljs.highlightElement(block));
    }
  }

  function applyTheme(theme) {
    const variant = theme === "light" || theme === "dark" ? theme : "auto";
    injectStylesheet(`vendor/themes/github-markdown-${variant}.css`, syncPageBackground);
    injectStylesheet(`vendor/themes/highlight-${variant}.css`);
    document.documentElement.style.colorScheme = variant === "auto" ? "light dark" : variant;
  }

  function injectStylesheet(path, onLoad) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = chrome.runtime.getURL(path);
    if (onLoad) link.addEventListener("load", onLoad);
    document.head.appendChild(link);
  }

  // Page gutters must match the document background defined by the active theme.
  function syncPageBackground() {
    const article = document.querySelector(".markdown-body");
    if (article) {
      document.documentElement.style.backgroundColor = getComputedStyle(article).backgroundColor;
    }
  }
})();
