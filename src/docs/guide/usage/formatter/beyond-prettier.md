---
title: "Beyond Prettier | Oxfmt"
description: Where and why Oxfmt departs from Prettier's output, and features Prettier lacks or needs plugins for, such as built-in sorting and native TOML support.
---

# Beyond Prettier

Oxfmt uses Prettier's output as its baseline.
If you are used to Prettier's layout, Oxfmt's output is almost always the same:
on real-world code in our [conformance suite](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/conformance/snapshots/live.snap.md), about 96% of files match Prettier's output exactly.

It departs from Prettier for two main reasons:

- [Correctness](#correctness): Prettier's output breaks your code or your comments
- [Consistency](#consistency): Prettier formats the same construct differently depending on the language or context

The examples on this page are a small selection.
More than 300 cases are recorded so far, see [all divergences](#all-divergences).

On top of that, Oxfmt ships [features](#features) that Prettier lacks or needs plugins for.

## Correctness

The goal is a formatter you can run without reviewing its diff.
So Oxfmt does not follow Prettier where its output would:

- change what the code means, or make it no longer compile or render the same
- drop a comment, or detach it from the code it applies to, such as `eslint-disable-next-line`
- change again on a second run

These are easy to miss, because a formatting diff is assumed to change nothing.
Neither you in code review nor an AI coding agent formatting its own edits expects one.

### CSS: Linter directives in values

A comment that starts a line inside a value keeps its line:

<!-- oxfmt-ignore-start -->
```css
/* input (unchanged by Oxfmt) */
.card {
  transition:
    opacity 0.2s,
    /* stylelint-disable-next-line value-no-vendor-prefix */
    -webkit-transform 0.2s;
}

/* Prettier, printWidth: 80 */
.card {
  transition:
    opacity 0.2s,
    /* stylelint-disable-next-line value-no-vendor-prefix */ -webkit-transform
      0.2s;
}
```
<!-- oxfmt-ignore-end -->

Prettier pulls the next value up onto the comment's line.
The directive then applies to `0.2s;`, and no longer to `-webkit-transform`.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_css/DIVERGENCES.md#block-comment-ending-line).

### Angular: i18n messages

The content of an element marked with `i18n` is kept as written.
Its start tag is still formatted.

<!-- oxfmt-ignore-start -->
```html
<!-- input -->
<p i18n>
  Welcome back, <b>{{ user.name }}</b>!
  You have {{ count }} unread messages.
</p>

<!-- Oxfmt -->
<p i18n>
  Welcome back, <b>{{ user.name }}</b>!
  You have {{ count }} unread messages.
</p>

<!-- Prettier -->
<p i18n>
  Welcome back, <b>{{ user.name }}</b>! You have {{ count }} unread messages.
</p>
```
<!-- oxfmt-ignore-end -->

Angular identifies a message by a hash of its text, whitespace included.
Prettier reflows the content, which changes the message ID and silently drops its existing translations.
Prettier also reformats `{{ }}` in attributes marked with `i18n-*`, with the same effect.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_htmlish/DIVERGENCES.md#angular-i18n-content-as-written).

### Vue: Event handlers with `semi: false`

With `semi: false`, the `;` between statements in a Vue event handler is kept:

<!-- oxfmt-ignore-start -->
```vue
<!-- input -->
<template>
  <button @click="count++; if (count > 10) { reset(); notify() }">Click</button>
</template>

<!-- Oxfmt, semi: false -->
<template>
  <button
    @click="
      count++;
      if (count > 10) {
        reset()
        notify()
      }
    "
  >
    Click
  </button>
</template>

<!-- Prettier, semi: false -->
<template>
  <button
    @click="
      count++
      if (count > 10) {
        reset()
        notify()
      }
    "
  >
    Click
  </button>
</template>
```
<!-- oxfmt-ignore-end -->

Vue reads a handler that contains a `;` as statements, and one without as a single expression.
Prettier drops every `;`, and the template no longer compiles.
See [details](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/DIVERGENCES.md#js-in-vue-handler-statements).

### Vue: Whitespace between elements

In Vue templates, a space between two inline elements stays a space, and a line break stays a line break:

<!-- oxfmt-ignore-start -->
```vue
<!-- input -->
<template>
  <p><strong>Free shipping</strong> <em>on all orders over $50 placed before the end of this month</em></p>
</template>

<!-- Oxfmt, printWidth: 80 -->
<template>
  <p>
    <strong>Free shipping</strong> <em
      >on all orders over $50 placed before the end of this month</em
    >
  </p>
</template>

<!-- Prettier, printWidth: 80 -->
<template>
  <p>
    <strong>Free shipping</strong>
    <em>on all orders over $50 placed before the end of this month</em>
  </p>
</template>
```
<!-- oxfmt-ignore-end -->

Vue's compiler removes whitespace that contains a line break between elements.
Prettier turns the space into a line break, so the page renders "Free shippingon all orders".
To keep the space, Oxfmt breaks inside the tag instead, as Prettier does in other whitespace-sensitive places in HTML.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_htmlish/DIVERGENCES.md#vue-element-gap-kind).

### Svelte: Quotes in attributes

An attribute value that contains `"` keeps its `'` quotes:

<!-- oxfmt-ignore-start -->
```svelte
<!-- input (unchanged by Oxfmt) -->
<input placeholder='Try "hello world"' />

<!-- Prettier -->
<input placeholder="Try "hello world"" />
```
<!-- oxfmt-ignore-end -->

Prettier always writes `"`, which ends the value early, and the component no longer compiles.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_htmlish/DIVERGENCES.md#svelte-attribute-quotes).

### Markdown: GitHub alerts

With `proseWrap: "always"` or `"never"`, an alert marker such as `[!NOTE]` stays alone on its line:

<!-- oxfmt-ignore-start -->
```md
<!-- input -->
> [!NOTE]
> Highlights information that users should take into account.

<!-- Oxfmt, proseWrap: "always" -->
> [!NOTE]
> Highlights information that users should take into account.

<!-- Prettier, proseWrap: "always" -->
> [!NOTE] Highlights information that users should take into account.
```
<!-- oxfmt-ignore-end -->

GitHub renders an alert only when the marker is alone on its line.
Prettier joins it with the next line, and the alert becomes a plain blockquote.
VitePress `<<<` snippet imports and component tags such as `<Badge />` are kept on their own lines too.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_markdown/DIVERGENCES.md#line-shapes).

### Markdown: Container directives

`:::` container directives (VitePress, Docusaurus, remark-directive, Pandoc) are parsed as blocks.
Fence lines are kept as written, and only the content inside is formatted.

<!-- oxfmt-ignore-start -->
```md
<!-- input -->
:::warning
Some **text** that is
long.
:::

<!-- Oxfmt, proseWrap: "always" -->
:::warning
Some **text** that is long.
:::

<!-- Prettier, proseWrap: "always" -->
:::warning Some **text** that is long. :::
```
<!-- oxfmt-ignore-end -->

With `proseWrap: "always"` or `"never"`, Prettier treats the fences as plain text and merges them into the paragraph, which breaks the container.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_markdown/DIVERGENCES.md#container-directive).

## Consistency

A codebase spans many languages and frameworks,
and its formatting should follow one set of rules, not a patchwork of conventions.
Prettier's output does not always agree with itself, across languages or even within one.

Where Prettier handles a construct in one place but not in another,
Oxfmt takes one of Prettier's own outputs and uses it everywhere.

### JavaScript: Test calls

Like Prettier, Oxfmt keeps a test call's description and callback on one line, even if it exceeds `printWidth`.
Prettier does this only for Jest / Jasmine / Playwright style calls (`it`, `describe`, `test` with `.only` / `.skip`, etc.).
Oxfmt also recognizes:

- Vitest: `.concurrent`, `.sequential`, `.fails`, `.shuffle`, `bench`
- `Deno.test`

<!-- oxfmt-ignore-start -->
```js
// Oxfmt, printWidth: 80
it.concurrent("does something really long and descriptive with the formatter output", async () => {
  expect(1).toBe(1);
});

// Prettier, printWidth: 80
it.concurrent(
  "does something really long and descriptive with the formatter output",
  async () => {
    expect(1).toBe(1);
  },
);
```
<!-- oxfmt-ignore-end -->

See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter/DIVERGENCES.md#vitest-test-call).

### JavaScript: Members of `this`

A member of `this` or `super` stays on one line with its object, as Prettier keeps a member of an identifier:

<!-- oxfmt-ignore-start -->
```js
// input (unchanged by Oxfmt)
class Users {
  find(id) {
    const a = db.sql`SELECT * FROM users WHERE id = ${id} AND deleted_at IS NULL`;
    const b = this.sql`SELECT * FROM users WHERE id = ${id} AND deleted_at IS NULL`;
  }
}

// Prettier, printWidth: 80
class Users {
  find(id) {
    const a = db.sql`SELECT * FROM users WHERE id = ${id} AND deleted_at IS NULL`;
    const b = this
      .sql`SELECT * FROM users WHERE id = ${id} AND deleted_at IS NULL`;
  }
}
```
<!-- oxfmt-ignore-end -->

Prettier keeps `db.sql` together, but splits `this` from `.sql`.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter/DIVERGENCES.md#single-level-member-no-break).

### CSS: Font family lists

A name starting with `-`, such as `-apple-system`, is treated like any other name:

<!-- oxfmt-ignore-start -->
```css
/* input (unchanged by Oxfmt) */
a {
  font-family: -apple-system, Arial;
  font-family: Arial, -apple-system;
}

/* Prettier */
a {
  font-family: -apple-system, Arial;
  font-family:
    Arial,
    -apple-system;
}
```
<!-- oxfmt-ignore-end -->

Prettier reads the `-` as a minus sign when the name is not first in the list.
The name then counts as two words, and as for a list like `transition: opacity 0.2s, color 0.2s`, Prettier puts each item on its own line.
This hits the common system font stack (`system-ui, -apple-system, "Segoe UI", ...`).
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_css/DIVERGENCES.md#signed-value-resplit).

### CSS: `@layer` lists

`@layer` name lists are formatted as Prettier formats `@media` query lists:

<!-- oxfmt-ignore-start -->
```css
/* input (unchanged by Prettier) */
@layer reset,base,
  components,utilities;

/* Oxfmt */
@layer reset, base, components, utilities;
```
<!-- oxfmt-ignore-end -->

Prettier has no case for `@layer` and leaves it as written.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_css/DIVERGENCES.md#layer-comma-list).

### CSS-in-JS: `${}` in property names

In CSS-in-JS templates (styled-components, Emotion, etc.), a `${}` inside a property name does not stop formatting:

<!-- oxfmt-ignore-start -->
```js
// input (unchanged by Prettier)
const Box = styled.div`
  color:red;
  margin-${side}:   4px;
  padding:0 8px;
`;

// Oxfmt
const Box = styled.div`
  color: red;
  margin-${side}: 4px;
  padding: 0 8px;
`;
```
<!-- oxfmt-ignore-end -->

Prettier formats a property name that starts with a `${}`, but leaves the whole template as-is when the `${}` comes later.
Likewise, after a `${}` line without `;` (such as a mixin), Prettier leaves the next declaration as-is, while Oxfmt formats it.
See details on [property names](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_css/DIVERGENCES.md#placeholder-property-name) and [mixin lines](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_css/DIVERGENCES.md#placeholder-swallow-run).

### Angular: Control flow parameters

The `let` aliases of `@for` are formatted, as Prettier formats the other parameters of `@for`:

<!-- oxfmt-ignore-start -->
```html
<!-- input -->
@for (item of items;track item.id;let i=$index,last=$last) {
  <li>{{ item.name }}</li>
}

<!-- Oxfmt -->
@for (item of items; track item.id; let i = $index, last = $last) {
  <li>{{ item.name }}</li>
}

<!-- Prettier -->
@for (item of items; track item.id; let i=$index,last=$last) {
  <li>{{ item.name }}</li>
}
```
<!-- oxfmt-ignore-end -->

Prettier leaves them as written.
Likewise, the triggers and conditions in `@defer` parameters are formatted, as Prettier formats the conditions of `@if`.
See details on [`@for`](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/DIVERGENCES.md#js-in-angular-for-let-formatted) and [`@defer`](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/DIVERGENCES.md#js-in-angular-defer-parameters-formatted).

### Svelte: Long block conditions

A block such as `{#if}` or `{#each}` that exceeds `printWidth` is broken, as Prettier breaks Angular's `@if (...)`:

<!-- oxfmt-ignore-start -->
```svelte
<!-- input (unchanged by Prettier) -->
{#if user?.isAdmin && !user.suspended && organization.plan === "enterprise" && features.auditLog}
  <AuditLog />
{/if}

<!-- Oxfmt, printWidth: 80 -->
{#if
  user?.isAdmin &&
  !user.suspended &&
  organization.plan === "enterprise" &&
  features.auditLog
}
  <AuditLog />
{/if}
```
<!-- oxfmt-ignore-end -->

Prettier keeps it on one line, however long.
See [details](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/DIVERGENCES.md#svelte-block-head-breaks).

### HTML in JS: Dynamic end tags

In `html` tagged templates (Lit, Solid, etc.), an element whose end tag is a `${}` expression is formatted,
as Prettier formats an element closed by htm's `<//>`:

<!-- oxfmt-ignore-start -->
```js
// input
const view = html`
  <${Show} when=${loggedIn}>
      <p>Welcome back!</p>
   <button   onclick=${logout}>Log out</button>
  </${Show}>
`;

// Oxfmt
const view = html`
  <${Show} when=${loggedIn}>
    <p>Welcome back!</p>
    <button onclick=${logout}>Log out</button>
  </${Show}>
`;
```
<!-- oxfmt-ignore-end -->

Prettier fails to parse the end tag and leaves the whole template as-is.
See [details](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/DIVERGENCES.md#dynamic-tag-name-end-tag).

### YAML: Ignore comments

`# prettier-ignore` (or `# oxfmt-ignore`) skips only the next node, as it does in JS, CSS and GraphQL:

<!-- oxfmt-ignore-start -->
```yaml
# input
# prettier-ignore
matrix:   [  1,  2,  3  ]
name:   build
steps:   [  checkout,  test  ]

# Oxfmt
# prettier-ignore
matrix:   [  1,  2,  3  ]
name: build
steps: [checkout, test]

# Prettier
# prettier-ignore
matrix:   [  1,  2,  3  ]
name:   build
steps:   [  checkout,  test  ]
```
<!-- oxfmt-ignore-end -->

Prettier skips every following entry of the same mapping or sequence, so they are silently left unformatted.
See [details](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_yaml/DIVERGENCES.md#prettier-ignore-range).

## All divergences

The examples above are only some of them.
Every case found so far, more than 300 across all languages, is recorded with its reason, an example, and a test.
Where relevant, they are reported to the Prettier team, and we are collaborating to converge on expected behavior.
A difference from Prettier that is not listed is treated as a bug, so please [report it](https://github.com/oxc-project/oxc/issues).
The full lists per language:

- [JavaScript / TypeScript](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter/DIVERGENCES.md)
- [CSS / SCSS / Less](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_css/DIVERGENCES.md)
- [JSON](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_json/DIVERGENCES.md)
- [GraphQL](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_graphql/DIVERGENCES.md)
- [YAML](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_yaml/DIVERGENCES.md)
- [Markdown](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_markdown/DIVERGENCES.md)
- [HTML / Vue / Angular / Astro / Svelte](https://github.com/oxc-project/oxc/blob/main/crates/oxc_formatter_htmlish/DIVERGENCES.md)
- [Embedded formatting](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/DIVERGENCES.md)

## Features

### Built-in plugins

Popular Prettier plugins are built in, with no extra install:

- [`sortImports`](./sorting#sort-imports)
  - Based on `eslint-plugin-perfectionist/sort-imports`
  - Disabled by default
- [`sortTailwindcss`](./sorting#sort-tailwind-css-classes)
  - Based on `prettier-plugin-tailwindcss`
  - Disabled by default
- [`sortPackageJson`](./sorting#sort-package-json-fields)
  - Based on `prettier-plugin-packagejson`
  - Enabled by default
- [`jsdoc`](./config-file-reference#jsdoc)
  - Based on `prettier-plugin-jsdoc`
  - Disabled by default

`oxfmt --migrate prettier` converts their options too.
See [Migrate from Prettier](./migrate-from-prettier#step-3-migrate-configuration).

### TOML

`.toml` files are formatted natively.
Prettier needs a plugin for TOML.

`+++` front matter and `toml` code blocks in Markdown are formatted too:

<!-- oxfmt-ignore-start -->
````md
<!-- input -->
+++
a   =   1
+++

```toml
b   =  [1,2]
```

<!-- Oxfmt -->
+++
a = 1
+++

```toml
b = [1, 2]
```
````
<!-- oxfmt-ignore-end -->

Prettier leaves both as-is.

### Options

- [`insertFinalNewline`](./config-file-reference#insertfinalnewline)
  - Whether to insert a final newline at the end of the file.
  - Also respects `insert_final_newline` in `.editorconfig`.
