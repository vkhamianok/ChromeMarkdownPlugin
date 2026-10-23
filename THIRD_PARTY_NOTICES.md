# Third-party notices

The extension bundles the following libraries unmodified in `vendor/`. Their
original copyright and license headers are kept in the files.

| Library | Version | License | Files |
|---|---|---|---|
| [marked](https://github.com/markedjs/marked) | 12.0.2 | MIT | `vendor/marked.min.js` |
| [DOMPurify](https://github.com/cure53/DOMPurify) | 3.1.6 | Apache-2.0 or MPL-2.0 | `vendor/dompurify.min.js` |
| [highlight.js](https://github.com/highlightjs/highlight.js) | 11.10.0 | BSD-3-Clause | `vendor/highlight.min.js`, `vendor/themes/highlight-*.css` |
| [Mermaid](https://github.com/mermaid-js/mermaid) | 12.2.0 | MIT | `vendor/mermaid.min.js` |
| [github-markdown-css](https://github.com/sindresorhus/github-markdown-css) | 5.6.1 | MIT | `vendor/themes/github-markdown-*.css` |

`vendor/mermaid.min.js` is Mermaid's single-file build, which includes its own
dependencies, among them d3 (ISC), dagre (MIT), DOMPurify (Apache-2.0 or
MPL-2.0) and elkjs (EPL-2.0). See
[Mermaid's repository](https://github.com/mermaid-js/mermaid) for the full list.

The extension icon is based on the
[Markdown Mark](https://github.com/dcurtis/markdown-mark) by Dustin Curtis,
dedicated to the public domain (CC0).
