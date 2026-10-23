# Markdown Viewer (GitHub style)

A Chrome extension that renders `.md` / `.markdown` files opened in the browser
as HTML with [github-markdown-css](https://github.com/sindresorhus/github-markdown-css)
styling and syntax highlighting via highlight.js. The theme follows the system
by default and can be pinned in the settings.

## Installation

1. Open `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** and select this folder.

## Where it renders

After installation a welcome page opens with two switches, also available at the
top of the settings page:

- **Local files** (`file:///...`) — open the extension card on
  `chrome://extensions` → **Details** and enable **Allow access to file URLs**.
  Chrome requires this switch for any extension that reads files from disk, and
  only the user can flip it; the welcome page has a button that opens the card.
- **Websites** (http/https) — off by default. Turning it on asks Chrome for the
  optional permission to access sites; the extension then renders pages whose
  URL ends in `.md` or `.markdown`, such as `raw.githubusercontent.com` links.
  Host permissions cannot be limited by path, so the prompt mentions all sites.
  Keeping this optional means the extension installs without a broad
  host-permission warning.

## Settings

Open the extension card on `chrome://extensions` → **Details** → **Extension
options**. Besides the access switches above, the options are:

- **Theme** — follow system / always light / always dark.
- **Syntax highlighting** — enable or disable code block coloring.
- **Mermaid diagrams** — render ` ```mermaid ` code blocks.
- **PlantUML diagrams** — render ` ```plantuml ` / ` ```puml ` code blocks (off by default, see below).
- **PlantUML server** — server that renders PlantUML (default `https://www.plantuml.com/plantuml`).
- **Maximum text width** — column width in pixels.

Settings are stored in `chrome.storage.sync` and applied the next time a markdown
file is opened.

## Image sizing

Images accept an Obsidian-style size suffix in the alt text: `![alt|200]` sets
the width to 200px, and `![alt|200x100]` sets width and height. Files using this
syntax still render everywhere else, but the suffix shows up as literal alt text
outside this viewer, since it is not part of CommonMark or GFM.

## Links and collapsed sections

Headings get GitHub-style ids (`## Org tree` → `#org-tree`, repeats numbered `-1`, `-2`),
so links to headings work as on GitHub, also when the file is opened with a `#heading` in
the URL. Collapsed sections are plain HTML, `<details><summary>Title</summary>…</details>`
with markdown inside (leave a blank line after `<summary>`); a link to something inside a
collapsed section opens it.

## Diagrams

Mermaid diagrams are rendered locally by the bundled `vendor/mermaid.min.js`.

Click any diagram to open it in a full-window viewer: the mouse wheel zooms
around the cursor, dragging pans, double-click or `0` fits it to the window,
`+` / `-` zoom in steps, and `Esc` or a click outside closes the viewer.

PlantUML is off by default, and its blocks show as code until you turn it on in
the settings. It has no in-browser renderer, so the diagram source is encoded
into the image URL and rendered by a PlantUML server. By default that is the
public `plantuml.com` server, which means diagram text leaves your machine. For
private documents, run your own server
(`docker run -p 8080:8080 plantuml/plantuml-server`) and set
`http://localhost:8080` in the settings.

## Open .md in Chrome by default (Windows)

The `file-association/` folder holds `.reg` files. `install-chrome-md.reg` adds
Chrome to the **Open with** menu for `.md` and `.markdown` (it writes only to
`HKEY_CURRENT_USER`, no admin rights needed). Then pick Chrome from that menu with
the **Always** checkbox — Windows records the default choice only through its own
menu, a `.reg` file cannot do that. `uninstall-chrome-md.reg` removes Chrome from
the list without touching other apps.

## How it works

Chrome shows a markdown file as plain text. The content script takes that text,
parses it with `marked`, runs the result through `DOMPurify` (protection against
HTML embedded in the markdown), and places it into a `.markdown-body` container.
It injects the theme (GitHub styles + highlight theme) at runtime based on the
selected setting, and highlight.js colors the code blocks. Mermaid blocks are rendered by the bundled
Mermaid library, PlantUML blocks (when enabled) as images from a PlantUML server.

## Layout

| Path | Purpose |
|------|---------|
| `manifest.json` | Manifest V3: permissions, file list, URL patterns |
| `src/defaults.js` | Default settings (shared across scripts) |
| `src/background.js` | Service worker: registers the content script for websites while that permission is granted, opens the welcome page on install |
| `src/access.js`, `src/access-ui.js` | Website and local file access: permission helpers and the switches shared by the settings and welcome pages |
| `src/welcome.html` | Page shown after installation |
| `src/content.js` | Reads the text, renders, sanitizes, highlights |
| `src/content.css` | Page layout (centering, padding) |
| `src/options.*` | Settings page |
| `vendor/` | Vendored libraries (`marked`, `DOMPurify`, `highlight.js`, `mermaid`) |
| `vendor/themes/` | GitHub styles and highlight themes: `auto` / `light` / `dark` |
| `icons/` | Extension icons and the tab favicon (`favicon.svg`) |
| `store/` | Chrome Web Store listing texts and images |
| `build.ps1` | Packs the release zip into `dist/` |
| `file-association/` | Windows `.reg` files to associate `.md` with Chrome |

The libraries in `vendor/` are bundled locally: Manifest V3 forbids loading
scripts from a CDN, and this keeps the extension working offline.

## Updating the libraries

Versions are pinned: `marked@12.0.2`, `dompurify@3.1.6`,
`github-markdown-css@5.6.1`, `@highlightjs/cdn-assets@11.10.0`, `mermaid@12.2.0`
(`dist/mermaid.min.js`). Each theme has
three variants: `auto` (follows the system via `@media (prefers-color-scheme)`),
`light`, and `dark`. The `highlight-auto.css` file is assembled from the light
`github` and dark `github-dark` themes.

## Building a release

`powershell -File build.ps1` packs the files the extension needs into
`dist/markdown-viewer-<version>.zip`, ready to upload to the Chrome Web Store.
Store listing texts and images are in `store/`.

## License

MIT, see [LICENSE](LICENSE). Bundled libraries keep their own licenses, see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Privacy policy:
[PRIVACY.md](PRIVACY.md).
