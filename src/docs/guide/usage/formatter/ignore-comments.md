---
title: "Inline ignore comments | Oxfmt"
description: Skip formatting specific code with oxfmt-ignore comments in JS/TS, CSS, HTML, JSON, YAML, and more, including ranges in Markdown and attributes in HTML.
---

# Inline ignore comments

For JS/TS files, use `oxfmt-ignore` to skip formatting the next statement:

<!-- prettier-ignore-start -->
```js
// oxfmt-ignore
const a    = 42;

/* oxfmt-ignore */
const x = () => { return 2; };

<>
  {/* oxfmt-ignore */}
  <span   ugly   format=""   />
</>;
```
<!-- prettier-ignore-end -->

For JS in Vue, Svelte, and Astro files, use `oxfmt-ignore` inside the `<script>` tag, or Astro's `---` frontmatter:

<!-- prettier-ignore-start -->
```vue
<script>
// oxfmt-ignore
const a    = 42;
</script>
```
<!-- prettier-ignore-end -->

Other [native](./language-support#native) languages also support `oxfmt-ignore` in their own comment syntax:

- `<!-- oxfmt-ignore -->` for HTML, Vue, Angular, and Markdown
- `<!-- oxfmt-ignore -->` or `{/* oxfmt-ignore */}` for Astro
- `/* oxfmt-ignore */` for CSS, SCSS, and Less
- `// oxfmt-ignore` or `/* oxfmt-ignore */` for JSON, JSONC, and JSON5
- `# oxfmt-ignore` for YAML, GraphQL, and TOML

For the rest of Svelte files (e.g., markup, `<style>`) and other [Prettier-backed](./language-support#prettier-backed) files, use `prettier-ignore` comment. See also Prettier's [ignore documentation](https://prettier.io/docs/ignore).

## Ignore a range in Markdown

In Markdown, `<!-- oxfmt-ignore-start -->` and `<!-- oxfmt-ignore-end -->` keep everything between them as written:

<!-- prettier-ignore-start -->
```md
<!-- oxfmt-ignore-start -->
| Option | Default |
|-|-|
| `semi` | `true` |
<!-- oxfmt-ignore-end -->
```
<!-- prettier-ignore-end -->

They work at the top level of the document, and directly inside `:::` container directives.
Elsewhere, such as in a list item, they are plain HTML comments.

## Ignore attributes in HTML

For HTML, Vue, Angular, and Astro, `<!-- oxfmt-ignore-attribute -->` keeps the attributes of the next element as written.
The rest of the element, including its children, is still formatted.

To keep only some attributes, list their names after it:

<!-- prettier-ignore-start -->
```html
<!-- input -->
<!-- oxfmt-ignore-attribute class -->
<div   class="a   b"   style="color:red"></div>

<!-- output -->
<!-- oxfmt-ignore-attribute class -->
<div class="a   b" style="color: red"></div>
```
<!-- prettier-ignore-end -->

## Prettier compatibility

- `prettier-ignore` comment is also supported, including the `prettier-ignore-start`, `prettier-ignore-end`, and `prettier-ignore-attribute` forms
