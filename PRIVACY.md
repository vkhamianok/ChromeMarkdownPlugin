# Privacy policy

_Last updated: October 23, 2026_

Markdown Viewer (GitHub style) renders Markdown files in your browser. It does
not collect, store, sell or share personal data, and it contains no analytics,
tracking or advertising.

## What stays on your device

- Markdown files are parsed and rendered locally in the tab where you open them.
- Mermaid diagrams are rendered locally by the bundled Mermaid library.
- Your settings (theme, text width, enabled features, PlantUML server address)
  are saved with `chrome.storage.sync`. If Chrome sync is on, Chrome syncs them
  between your own browsers; the developer has no access to them.

## The one exception: PlantUML (off by default)

PlantUML diagrams cannot be rendered in the browser. If you turn on
**Render PlantUML diagrams** in the options, the text of each PlantUML block in
a page you open is compressed into an image URL and requested from the PlantUML
server set in the options. That server receives the diagram text and the
standard request data any web request carries, such as your IP address. The
default server is `https://www.plantuml.com/plantuml`, operated by the PlantUML
project under its own privacy policy. You can point the setting at a server you
run yourself, or leave the feature off; nothing is sent while it is off.

## Permissions

- **storage** — to save your settings.
- **Access to `.md` / `.markdown` pages and local files** — to render those
  pages. The extension leaves a page alone unless Chrome shows it as plain text.

## Contact

Questions: open an issue at
https://github.com/vkhamianok/ChromeMarkdownPlugin/issues
