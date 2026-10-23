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

LOCAL FILES
To open files from disk (file:///…), go to chrome://extensions → Markdown Viewer → Details and turn on "Allow access to file URLs".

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

- `storage`: Saves the user's display settings (theme, text width, enabled diagram types, PlantUML server address).
- Host permissions (content script on `file:///*.md`, `*://*/*.md` and other Markdown extensions): The extension's only job is to render Markdown files, so it must run on pages whose URL ends in a Markdown extension, both local files and files served over http(s). It leaves the page untouched unless Chrome displays it as plain text.

**Remote code:** No, I am not using remote code. All JavaScript (marked, DOMPurify, highlight.js, Mermaid) is bundled in the package. PlantUML diagrams, when enabled, are loaded as SVG images, not as code.

**Data usage:** Check **Website content** only, and explain: "Only when the user turns on the optional PlantUML feature: the text of PlantUML diagrams in the open page is sent to the PlantUML server configured by the user to render it as an image. Off by default." Then confirm all three certifications (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://github.com/vkhamianok/ChromeMarkdownPlugin/blob/main/PRIVACY.md

## Distribution tab

Visibility: Public. Regions: all.
