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
    marked.use({ renderer: { image: renderSizedImage } });
    const cleanHtml = DOMPurify.sanitize(marked.parse(source));

    const article = document.createElement("article");
    article.className = "markdown-body";
    article.style.maxWidth = `${settings.maxWidth}px`;
    article.style.margin = "0 auto"; // inline, to beat margin:0 from the theme
    article.innerHTML = cleanHtml;
    document.body.replaceChildren(article);

    applyTheme(settings.theme);
    setFavicon();
    setTitle(article);

    // Diagram blocks are swapped out first so highlight.js never sees them.
    if (settings.mermaid) renderMermaid(article, settings.theme);
    if (settings.plantuml) renderPlantUml(article, settings.plantumlServer);
    if (settings.mermaid || settings.plantuml) enableDiagramViewer(article);

    if (settings.highlight) {
      article.querySelectorAll("pre code").forEach((block) => hljs.highlightElement(block));
    }

    addHeadingIds(article);
    revealHash();
    window.addEventListener("hashchange", revealHash);
  }

  // marked does not give headings ids, so `#heading` links had no target. Use GitHub's
  // slugs (github-slugger): lowercase, punctuation dropped, spaces to hyphens, repeats
  // numbered -1, -2… Ids are set after sanitizing, so DOMPurify cannot strip them.
  function addHeadingIds(root) {
    const seen = new Map();
    root.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
      if (heading.id) return;
      const base = heading.textContent
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
        .replace(/ /g, "-");
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      heading.id = count ? `${base}-${count}` : base;
    });
  }

  // The page is rendered after the browser tried to scroll to the hash, so do it now;
  // a target inside collapsed <details> sections opens them first.
  function revealHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (!target) return;
    for (let el = target.parentElement; el; el = el.parentElement) {
      if (el.tagName === "DETAILS") el.open = true;
    }
    target.scrollIntoView();
  }

  // Obsidian sizes images through the alt text: `![alt|200]` or `![alt|200x100]`,
  // a suffix CommonMark/GFM ignores. Pull it off the alt and emit width/height;
  // DOMPurify keeps both attributes. Without a suffix, render as a plain image.
  function renderSizedImage(href, title, text) {
    const match = text.match(/\|(\d+)(?:x(\d+))?\s*$/);
    const alt = match ? text.slice(0, match.index).trimEnd() : text;
    let img = `<img src="${href}" alt="${alt}"`;
    if (title) img += ` title="${title}"`;
    if (match) {
      img += ` width="${match[1]}"`;
      if (match[2]) img += ` height="${match[2]}"`;
    }
    return img + ">";
  }

  // Replace ```lang code blocks with a container built from their source text.
  function replaceCodeBlocks(root, languages, build) {
    const selector = languages.map((lang) => `pre > code.language-${lang}`).join(", ");
    return Array.from(root.querySelectorAll(selector), (code) => {
      const container = build(code.textContent);
      code.parentElement.replaceWith(container);
      return container;
    });
  }

  function renderMermaid(root, theme) {
    const nodes = replaceCodeBlocks(root, ["mermaid"], (text) => {
      const div = document.createElement("div");
      div.className = "mermaid";
      div.textContent = text;
      return div;
    });
    if (nodes.length === 0) return;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: isDarkTheme(theme) ? "dark" : "default",
      // mermaid 12 shadows every node (on a dark page it looks like a glow) and can draw node
      // borders as a gradient: plain borders, no shadow
      themeVariables: { dropShadow: "none", useGradient: false },
    });
    // suppressErrors: a broken diagram shows mermaid's error box, the rest still render.
    mermaid.run({ nodes, suppressErrors: true });
  }

  // PlantUML has no in-browser renderer: the source is deflated, encoded with
  // PlantUML's base64 variant and rendered as an SVG by the configured server.
  function renderPlantUml(root, server) {
    const base = server.replace(/\/+$/, "");
    replaceCodeBlocks(root, ["plantuml", "puml"], (text) => {
      const div = document.createElement("div");
      div.className = "plantuml-diagram";
      const img = document.createElement("img");
      img.alt = "PlantUML diagram";
      div.appendChild(img);
      encodePlantUml(text).then((encoded) => {
        img.src = `${base}/svg/${encoded}`;
      });
      return div;
    });
  }

  async function encodePlantUml(text) {
    const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const b1 = bytes[i];
      const b2 = bytes[i + 1] ?? 0;
      const b3 = bytes[i + 2] ?? 0;
      out += alphabet[b1 >> 2];
      out += alphabet[((b1 & 0x3) << 4) | (b2 >> 4)];
      out += alphabet[((b2 & 0xf) << 2) | (b3 >> 6)];
      out += alphabet[b3 & 0x3f];
    }
    return out;
  }

  // Click a rendered diagram to open it in a full-window viewer with
  // wheel zoom (anchored at the cursor) and drag-to-pan.
  function enableDiagramViewer(article) {
    let viewer = null;
    article.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      const diagram = event.target.closest(".mermaid, .plantuml-diagram");
      const snapshot = diagram && snapshotDiagram(diagram);
      if (!snapshot) return;
      viewer ??= createDiagramViewer();
      viewer.open(snapshot, getComputedStyle(article));
    });
  }

  // A detached copy of the diagram with its natural size, or null while it is still rendering.
  function snapshotDiagram(diagram) {
    const svg = diagram.querySelector(":scope > svg");
    if (svg) {
      const box = svg.viewBox.baseVal;
      const rect = svg.getBoundingClientRect();
      const element = svg.cloneNode(true);
      element.style.maxWidth = "none"; // mermaid caps the inline SVG at its natural width
      return {
        element,
        width: box && box.width ? box.width : rect.width,
        height: box && box.height ? box.height : rect.height,
      };
    }
    const img = diagram.querySelector("img");
    if (img && img.naturalWidth) {
      const element = img.cloneNode();
      element.draggable = false;
      return { element, width: img.naturalWidth, height: img.naturalHeight };
    }
    return null;
  }

  function createDiagramViewer() {
    const ZOOM_STEP = 1.25;
    const MIN_SCALE = 0.05;
    const MAX_SIZE = 20000; // px, largest rendered side, keeps zoomed images rasterizable

    const dialog = document.createElement("dialog");
    dialog.className = "diagram-viewer";
    dialog.innerHTML = `
      <div class="diagram-viewer-stage"></div>
      <div class="diagram-viewer-toolbar">
        <button type="button" data-action="zoom-in" title="Zoom in (+)">+</button>
        <button type="button" data-action="zoom-out" title="Zoom out (−)">−</button>
        <button type="button" data-action="fit" title="Fit to window (0, double-click)">Fit</button>
        <button type="button" data-action="close" title="Close (Esc)">×</button>
      </div>`;
    document.body.appendChild(dialog);
    const stage = dialog.querySelector(".diagram-viewer-stage");
    const view = { element: null, width: 0, height: 0, scale: 1, x: 0, y: 0 };

    // Size is changed instead of a CSS scale() so SVGs are re-rendered crisp at every zoom level.
    function apply() {
      const style = view.element.style;
      style.width = `${view.width * view.scale}px`;
      style.height = `${view.height * view.scale}px`;
      style.transform = `translate(${view.x}px, ${view.y}px)`;
    }

    function fit() {
      const { clientWidth: w, clientHeight: h } = stage;
      view.scale = Math.min(w / view.width, h / view.height) * 0.95;
      view.x = (w - view.width * view.scale) / 2;
      view.y = (h - view.height * view.scale) / 2;
      apply();
    }

    // Zoom by `factor` keeping the stage point (px, py) in place.
    function zoom(factor, px = stage.clientWidth / 2, py = stage.clientHeight / 2) {
      const maxScale = MAX_SIZE / Math.max(view.width, view.height);
      const scale = Math.min(maxScale, Math.max(MIN_SCALE, view.scale * factor));
      const k = scale / view.scale;
      view.x = px - (px - view.x) * k;
      view.y = py - (py - view.y) * k;
      view.scale = scale;
      apply();
    }

    stage.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const rect = stage.getBoundingClientRect();
        zoom(Math.exp(-event.deltaY * 0.002), event.clientX - rect.left, event.clientY - rect.top);
      },
      { passive: false },
    );

    let drag = null;
    stage.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      drag = { x: event.clientX - view.x, y: event.clientY - view.y };
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
    });
    stage.addEventListener("pointermove", (event) => {
      if (!drag) return;
      view.x = event.clientX - drag.x;
      view.y = event.clientY - drag.y;
      apply();
    });
    const endDrag = () => {
      drag = null;
      stage.classList.remove("is-dragging");
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("dblclick", fit);

    dialog.querySelector(".diagram-viewer-toolbar").addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.action;
      if (action === "zoom-in") zoom(ZOOM_STEP);
      else if (action === "zoom-out") zoom(1 / ZOOM_STEP);
      else if (action === "fit") fit();
      else if (action === "close") dialog.close();
    });

    dialog.addEventListener("keydown", (event) => {
      if (event.key === "+" || event.key === "=") zoom(ZOOM_STEP);
      else if (event.key === "-") zoom(1 / ZOOM_STEP);
      else if (event.key === "0") fit();
    });

    // The stage covers the whole dialog, so a pointerdown on the dialog itself is on the backdrop.
    dialog.addEventListener("pointerdown", (event) => {
      if (event.target === dialog) dialog.close();
    });
    // "close" fires asynchronously: skip it if a diagram was reopened in the meantime.
    dialog.addEventListener("close", () => {
      if (dialog.open) return;
      stage.replaceChildren();
      view.element = null;
    });
    window.addEventListener("resize", () => {
      if (dialog.open) fit();
    });

    return {
      open(snapshot, articleStyle) {
        Object.assign(view, snapshot);
        snapshot.element.classList.add("diagram-viewer-content");
        stage.replaceChildren(snapshot.element);
        dialog.style.backgroundColor = articleStyle.backgroundColor;
        dialog.style.color = articleStyle.color;
        dialog.showModal();
        fit();
      },
    };
  }

  function isDarkTheme(theme) {
    if (theme === "light" || theme === "dark") return theme === "dark";
    return matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function applyTheme(theme) {
    const variant = theme === "light" || theme === "dark" ? theme : "auto";
    injectStylesheet(`vendor/themes/github-markdown-${variant}.css`, syncPageBackground);
    injectStylesheet(`vendor/themes/highlight-${variant}.css`);
    document.documentElement.style.colorScheme = variant === "auto" ? "light dark" : variant;
  }

  // Raw text pages have no favicon of their own; show the extension icon in the tab.
  // An SVG, so it can switch to a light card when the browser UI is dark.
  function setFavicon() {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = chrome.runtime.getURL("icons/favicon.svg");
    document.head.appendChild(link);
  }

  // Like GitHub: the first top-level heading, else the file name. The favicon
  // already marks the tab as markdown, so the extension is dropped.
  function setTitle(article) {
    const heading = article.querySelector("h1")?.textContent.trim();
    const fileName = decodeURIComponent(location.pathname.split("/").pop() || "");
    const title = heading || fileName.replace(/\.(md|markdown|mdown|mkd)$/i, "");
    if (title) document.title = title;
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
