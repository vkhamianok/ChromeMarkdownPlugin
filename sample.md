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
