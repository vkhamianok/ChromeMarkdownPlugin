# Chrome Web Store listing

Texts to paste into the Developer Dashboard
(https://chrome.google.com/webstore/devconsole). Upload `dist/markdown-viewer-<version>.zip`
built with `build.ps1`.

## Store listing tab

**Name** (from `manifest.json`): Markdown Viewer (GitHub style)

**Summary** (from `manifest.json`, max 132 chars):
Renders open .md / .markdown files in the browser with GitHub styling and syntax highlighting, Mermaid and PlantUML diagrams.

**Category:** Developer Tools

**Language:** English

**Description:**

```
Open a Markdown file in Chrome and read it as a clean, GitHub-styled page instead of raw text.

FEATURES
• GitHub Flavored Markdown: tables, task lists, strikethrough, autolinks
• GitHub look in light, dark or system theme
• Syntax highlighting for code blocks (highlight.js)
• Mermaid diagrams, rendered locally in the page
• Click any diagram to open a full-window viewer: zoom with the mouse wheel, drag to pan
• Optional PlantUML diagrams through a PlantUML server you choose
• Obsidian-style image sizing: ![alt|200] or ![alt|200x100]
• Adjustable text width
• The tab shows the document's first heading and a Markdown icon

PRIVATE BY DEFAULT
Everything is rendered on your computer. No analytics, no tracking, no accounts. PlantUML is off by default; if you turn it on, the diagram text is sent to the PlantUML server set in the options (you can run your own).

LOCAL FILES AND WEBSITES
A welcome page after installation sets up where it works:
• Local files (file:///…): turn on "Allow access to file URLs" on the extension's card; the welcome page opens it for you.
• Websites: optional and off by default. Turn it on to render .md links served over http(s), such as raw.githubusercontent.com.

Open source (MIT): https://github.com/vkhamianok/ChromeMarkdownPlugin
```

**Graphic assets** (all in `store/`):

| Field | File |
|---|---|
| Store icon 128×128 | `icons/icon128.png` |
| Screenshots 1280×800 | `screenshot-1-light.png`, `screenshot-2-diagrams.png`, `screenshot-3-viewer.png`, `screenshot-4-options.png` |
| Small promo tile 440×280 | `promo-small-440x280.png` |
| Marquee promo tile 1400×560 | `promo-marquee-1400x560.png` |

**Homepage URL:** https://github.com/vkhamianok/ChromeMarkdownPlugin

**Support URL:** https://github.com/vkhamianok/ChromeMarkdownPlugin/issues

## Privacy practices tab

**Single purpose:**
Display Markdown files (.md, .markdown) opened in the browser as formatted, GitHub-styled pages.

**Permission justifications:**

- `storage`:
  ```
  Saves the user's display settings: theme, text width, enabled diagram types and the PlantUML server address.
  ```
- `scripting`:
  ```
  Registers the Markdown renderer as a content script for website pages whose URL ends in .md or .markdown. This happens only after the user turns on website access, which is an optional host permission requested from the settings or welcome page; when the permission is removed, the script is unregistered.
  ```
- Host permission:
  ```
  The required content script runs only on local Markdown files (file:///*.md, *.markdown, *.mdown, *.mkd). Access to websites is an optional host permission (*://*/*), off by default and requested only when the user turns on "Websites" in the settings. Host permissions cannot be scoped by path, so the request covers all sites, but the renderer is registered only for URLs ending in .md or .markdown and leaves a page untouched unless Chrome displays it as plain text.
  ```

**Remote code:** No, I am not using remote code. All JavaScript (marked, DOMPurify, highlight.js, Mermaid) is bundled in the package. PlantUML diagrams, when enabled, are loaded as SVG images, not as code.

**Data usage:** Check **Website content** only, and explain: "Only when the user turns on the optional PlantUML feature: the text of PlantUML diagrams in the open page is sent to the PlantUML server configured by the user to render it as an image. Off by default." Then confirm all three certifications (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://github.com/vkhamianok/ChromeMarkdownPlugin/blob/main/PRIVACY.md

## Distribution tab

Visibility: Public. Regions: all.
