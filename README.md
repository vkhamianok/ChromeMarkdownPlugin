# Markdown Viewer (GitHub style)

A Chrome extension that renders `.md` / `.markdown` files opened in the browser
as HTML with [github-markdown-css](https://github.com/sindresorhus/github-markdown-css)
styling and syntax highlighting via highlight.js. The theme follows the system
by default and can be pinned in the settings.

## Installation

1. Open `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** and select this folder.

## Local file access

To make the extension work with files on disk (`file:///...`), open its card on
`chrome://extensions` → **Details** and enable **Allow access to file URLs**.
Without it Chrome does not run the content script on `file://`, and the extension
only works for `.md` served over the network (http/https).

## Settings

Open the extension card on `chrome://extensions` → **Details** → **Extension
options**. Available options:

- **Theme** — follow system / always light / always dark.
- **Syntax highlighting** — enable or disable code block coloring.
- **Maximum text width** — column width in pixels.

Settings are stored in `chrome.storage.sync` and applied the next time a markdown
file is opened.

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
selected setting, and highlight.js colors the code blocks.

## Layout

| Path | Purpose |
|------|---------|
| `manifest.json` | Manifest V3: permissions, file list, URL patterns |
| `src/defaults.js` | Default settings (shared across scripts) |
| `src/content.js` | Reads the text, renders, sanitizes, highlights |
| `src/content.css` | Page layout (centering, padding) |
| `src/options.*` | Settings page |
| `vendor/` | Vendored libraries (`marked`, `DOMPurify`, `highlight.js`) |
| `vendor/themes/` | GitHub styles and highlight themes: `auto` / `light` / `dark` |
| `file-association/` | Windows `.reg` files to associate `.md` with Chrome |

The libraries in `vendor/` are bundled locally: Manifest V3 forbids loading
scripts from a CDN, and this keeps the extension working offline.

## Updating the libraries

Versions are pinned: `marked@12.0.2`, `dompurify@3.1.6`,
`github-markdown-css@5.6.1`, `@highlightjs/cdn-assets@11.10.0`. Each theme has
three variants: `auto` (follows the system via `@media (prefers-color-scheme)`),
`light`, and `dark`. The `highlight-auto.css` file is assembled from the light
`github` and dark `github-dark` themes.
