// Single source of default settings, shared by content.js and options.js.
const MARKDOWN_SETTINGS_DEFAULTS = {
  theme: "auto", // "auto" | "light" | "dark"
  highlight: true,
  maxWidth: 980, // px, width of the text column
  mermaid: true,
  plantuml: false, // opt-in: it sends diagram text to plantumlServer
  plantumlServer: "https://www.plantuml.com/plantuml", // receives the diagram source
};
