# Markdown Viewer — sample file

Open this file in Chrome (`file:///.../sample.md`) to check the rendering.

## Formatting

**Bold**, *italic*, ~~strikethrough~~, `inline code`, [a link](https://github.com).

> A multi-line blockquote.
> Second line.

## Task list (GFM)

- [x] Parsing with marked
- [x] Sanitizing with DOMPurify
- [ ] Syntax highlighting

## Table

| Library | Version | Role |
|-------------|---------|-------------|
| marked | 12.0.2 | parser |
| DOMPurify | 3.1.6 | sanitizer |
| highlight.js | 11.10.0 | highlighter |

## Code

```js
function render(markdown) {
  const html = marked.parse(markdown);
  return DOMPurify.sanitize(html);
}
```

```python
def greet(name: str) -> str:
    return f"Hello, {name}!"
```

## Image

![alt](icons/icon128.png)

### Resized (Obsidian syntax)

![alt|64](icons/icon128.png)

![alt|48x48](icons/icon128.png)

## Diagrams

### Mermaid

```mermaid
flowchart LR
  A[.md file] --> B[marked] --> C[DOMPurify] --> D[Rendered page]
```

### PlantUML

```plantuml
@startuml
Browser -> Extension: open .md
Extension -> Extension: render markdown
Extension --> Browser: HTML page
@enduml
```
