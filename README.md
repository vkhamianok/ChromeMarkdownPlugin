<div align="center">

<img src="icons/icon128.png" width="96" alt="Markdown Viewer icon">

# Markdown Viewer

**Open `.md` files in Chrome and read them as clean, GitHub-styled pages.**

[![Version](https://img.shields.io/badge/version-1.2.0-0969da)](manifest.json) [![Manifest V3](https://img.shields.io/badge/manifest-v3-1a7f37)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3) [![License: MIT](https://img.shields.io/badge/license-MIT-8250df)](LICENSE) [![No tracking](https://img.shields.io/badge/tracking-none-57606a)](PRIVACY.md)

<img src="store/screenshot-2-diagrams.png" width="820" alt="A markdown file with Mermaid diagrams rendered in the dark theme">

</div>

## Features

- 📄 **GitHub look** — GitHub Flavored Markdown (tables, task lists, strikethrough, autolinks) styled with [github-markdown-css](https://github.com/sindresorhus/github-markdown-css).
- 🌗 **Light, dark or system theme**, and an adjustable text width.
- 🎨 **Syntax highlighting** for code blocks with highlight.js.
- 📊 **Mermaid diagrams**, rendered right in the page, plus optional **PlantUML**.
- 🔍 **Diagram viewer** — click a diagram to open it full-window, zoom with the mouse wheel, drag to pan.
- 🔗 **Working heading links** — GitHub-style anchors (`#org-tree`), and links into collapsed `<details>` sections open them.
- 🖼️ **Obsidian image sizing** — `![alt|200]` or `![alt|200x100]`.
- 🏷️ **Tidy tab** — the first heading becomes the tab title, with a Markdown favicon.
- 🔒 **Private** — everything renders locally: no analytics, no tracking, works offline.

<table>
  <tr>
    <td><img src="store/screenshot-1-light.png" alt="Rendered markdown in the light theme"></td>
    <td><img src="store/screenshot-3-viewer.png" alt="Diagram viewer with zoom and pan"></td>
  </tr>
  <tr>
    <td align="center"><sub>Light theme</sub></td>
    <td align="center"><sub>Diagram viewer</sub></td>
  </tr>
</table>

## Installation

The extension is on its way to the Chrome Web Store. Until then, install it from source:

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode** (top-right corner).
3. Click **Load unpacked** and select the repository folder.

A welcome page opens after installation and sets up where the extension works.

## Where it renders

| | How to enable | Notes |
|---|---|---|
| **Local files** (`file:///…`) | Turn on **Allow access to file URLs** on the extension's card in `chrome://extensions`. The welcome page has a button that opens it. | Chrome requires this for any extension that reads files from disk, and only you can flip it. |
| **Websites** (http, https) | Turn on **Websites** on the welcome or settings page. Off by default. | Renders URLs ending in `.md` or `.markdown`, such as `raw.githubusercontent.com` links. Chrome asks for access to all sites because host permissions cannot be limited by path; keeping it optional means no broad permission warning at install. |

The extension only touches a page when Chrome shows it as plain text, so web apps that happen to have `.md` in the URL are left alone.

### Open .md files in Chrome by default (Windows)

Run `file-association/install-chrome-md.reg` to add Chrome to the **Open with** menu for `.md` and `.markdown` files. It writes only to `HKEY_CURRENT_USER`, no admin rights needed. Then choose Chrome from that menu once with **Always** checked: Windows records the default app only through its own menu. `uninstall-chrome-md.reg` removes Chrome from the list without touching other apps.

## Settings

Open them from the extension's card in `chrome://extensions` → **Details** → **Extension options**.

| Option | Default | Notes |
|---|---|---|
| Where to render | Local files | See [Where it renders](#where-it-renders). |
| Theme | Follow system | Or always light / always dark. |
| Syntax highlighting | On | |
| Mermaid diagrams | On | ` ```mermaid ` blocks. |
| PlantUML diagrams | Off | ` ```plantuml ` / ` ```puml ` blocks, see [Diagrams](#diagrams). |
| PlantUML server | `https://www.plantuml.com/plantuml` | |
| Maximum text width | 980 px | |

Settings sync through `chrome.storage.sync` and apply the next time a Markdown file is opened.

## Diagrams

````markdown
```mermaid
flowchart LR
  A[.md file] --> B[marked] --> C[DOMPurify] --> D[Rendered page]
```
````

**Mermaid** diagrams are rendered locally by the bundled Mermaid library.

**Click any diagram** to open the viewer:

| Action | Mouse | Keyboard |
|---|---|---|
| Zoom around the cursor | Wheel | `+` / `-` |
| Pan | Drag | |
| Fit to window | Double-click or **Fit** | `0` |
| Close | Click outside or **×** | `Esc` |

**PlantUML** is off by default and its blocks show as code until you turn it on. It has no in-browser renderer, so the diagram text is encoded into an image URL and rendered by a PlantUML server, the public `plantuml.com` one by default. That means the diagram text leaves your machine. For private documents run your own server and point the setting at it:

```sh
docker run -p 8080:8080 plantuml/plantuml-server   # then use http://localhost:8080
```

## Markdown extras

**Image sizing.** An Obsidian-style suffix in the alt text sets the size: `![alt|200]` sets the width to 200 px, `![alt|200x100]` sets width and height. Other renderers show the suffix as part of the alt text, since it is not part of CommonMark or GFM.

**Heading links.** Headings get GitHub-style ids (`## Org tree` → `#org-tree`, repeats numbered `-1`, `-2`), so links between sections work as on GitHub, including when the file is opened with a `#heading` in the URL.

**Collapsed sections.** Use plain HTML with Markdown inside, leaving a blank line after `<summary>`. A link to something inside a collapsed section opens it.

```html
<details><summary>Details</summary>

Markdown **inside**.

</details>
```

## Privacy

Everything is rendered on your computer. The extension has no analytics or tracking and makes no network requests, except PlantUML when you turn it on. Details in [PRIVACY.md](PRIVACY.md).

## Development

### How it works

Chrome shows a Markdown file as plain text. The content script takes that text, parses it with `marked`, sanitizes the HTML with `DOMPurify`, and puts it into a `.markdown-body` container. It injects the GitHub and highlight themes for the selected setting, highlight.js colors the code, Mermaid renders diagrams, and PlantUML blocks, when enabled, become images from the PlantUML server.

On `file://` the content script is declared in the manifest. For websites, `src/background.js` registers the same script while the optional host permission is granted and removes it when the permission is revoked.

### Project layout

| Path | Purpose |
|---|---|
| `manifest.json` | Manifest V3: permissions, content script, URL patterns |
| `src/content.js`, `src/content.css` | Rendering, diagrams, diagram viewer, page layout |
| `src/background.js` | Service worker: website content script, welcome page on install |
| `src/access.js`, `src/access-ui.js` | Local file and website access: permission helpers and shared switches |
| `src/options.*`, `src/welcome.html` | Settings page and the page shown after installation |
| `src/defaults.js` | Default settings shared by all scripts |
| `vendor/` | Bundled libraries and themes (`auto` / `light` / `dark`) |
| `icons/` | Extension icons and the tab favicon |
| `store/` | Chrome Web Store listing texts and images |
| `file-association/` | Windows `.reg` files that associate `.md` with Chrome |
| `build.ps1` | Packs the release zip |

Libraries are bundled rather than loaded from a CDN: Manifest V3 forbids remote code, and this keeps the extension working offline. Pinned versions: `marked@12.0.2`, `dompurify@3.1.6`, `@highlightjs/cdn-assets@11.10.0`, `github-markdown-css@5.6.1`, `mermaid@12.2.0` (`dist/mermaid.min.js`). `highlight-auto.css` combines the light `github` and dark `github-dark` themes.

### Building a release

```powershell
powershell -File build.ps1
```

This packs only the runtime files into `dist/markdown-viewer-<version>.zip`, ready for the Chrome Web Store. Listing texts and images are in [`store/`](store/listing.md).

## License

[MIT](LICENSE). Bundled libraries keep their own licenses, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
