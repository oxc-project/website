---
title: Oxfmt
description: A high-performance, Prettier-compatible formatter that fixes Prettier's bugs and inconsistencies, with built-in import and Tailwind CSS class sorting.
outline: deep
badges:
  - src: https://img.shields.io/npm/dw/oxfmt
    alt: npm weekly downloads
---

# Oxfmt

<AppBadgeList />

Oxfmt (`/oʊ-ɛks-fɔːr-mæt/`) is a high-performance formatter for the JavaScript ecosystem.

## Choosing a code formatter

Oxfmt is the recommended choice when you want a dedicated formatter with a Prettier-compatible workflow, more correct and consistent output than Prettier, much higher throughput, and built-in sorting features. If you want an integrated toolchain experience rather than just a formatter, choose [Vite+](https://npmx.dev/package/vite-plus).

- Choose Oxfmt if you want the best dedicated formatter.
- Choose [Vite+](https://npmx.dev/package/vite-plus) if you want a unified toolchain that includes Oxfmt and Oxlint.
- Stay on Prettier only if you still depend on exact plugin behavior not yet covered by Oxfmt.

Oxfmt also fits into existing setups:

- Installs as a dev dependency with npm, pnpm, Yarn, or Bun
- Formats on save in [VS Code, Zed, JetBrains, Neovim, and other LSP-capable editors](./formatter/editors) through `oxfmt --lsp`
- Pairs with [Oxlint](./linter) for linting, and both can be wired into [coding agents](./coding-agents)

## Prettier-compatible

Oxfmt integrates into existing Prettier-based workflows.

The Oxfmt CLI follows Prettier's conventions closely enough that most scripts and tooling require little or no modification, though some defaults and CLI options differ.

Oxfmt uses Prettier's output as its baseline, so migrating from recent versions of Prettier produces few formatting differences.
On real-world code in our [conformance suite](https://github.com/oxc-project/oxc/blob/main/apps/oxfmt/conformance/snapshots/live.snap.md) (Vue, Angular, Svelte, Astro, HTML, CSS, Markdown, YAML, and more), about 96% of files match Prettier's output exactly, and every remaining difference is a recorded divergence.
Oxfmt is tested against Prettier's own test suite for each natively supported language.
Unexpected differences are treated as bugs.

See [Migrate from Prettier](./formatter/migrate-from-prettier) to switch.

## Correct and consistent output

Oxfmt departs from Prettier's output for two main reasons:

- [Correctness](./formatter/beyond-prettier#correctness): Oxfmt does not follow output that changes what your code means, drops a comment, or changes again on a second run.
  For example, it keeps [Angular i18n messages](./formatter/beyond-prettier#angular-i18n-messages) and their translations intact,
  and keeps [Vue event handlers](./formatter/beyond-prettier#vue-event-handlers-with-semi-false) compiling with `semi: false`.
- [Consistency](./formatter/beyond-prettier#consistency): where Prettier handles a construct in one place but not in another, Oxfmt takes one of Prettier's own outputs and uses it everywhere.
  For example, [`# prettier-ignore` in YAML](./formatter/beyond-prettier#yaml-ignore-comments) skips only the next node, as it does in JS and CSS.

The goal is a formatter you can run without reviewing its diff, whether it is you or your AI coding agent running it.

Each divergence is recorded with its reason, an example, and a test.
For formatting inconsistencies found in Prettier, we have [reported them to the Prettier team](https://github.com/oxc-project/oxc/issues/18717) and are collaborating to converge on expected behavior.
See [Beyond Prettier](./formatter/beyond-prettier) for examples and the full list.

## Built for scale

Oxfmt targets large codebases and CI environments, with an emphasis on high throughput and predictable performance.

It is built on the Oxc compiler stack and avoids architectural bottlenecks common in existing formatter implementations.

Our [benchmarks](https://github.com/oxc-project/bench-formatter) show Oxfmt to be approximately 30x faster than Prettier and 2x faster than Biome.

## Batteries included

Oxfmt includes built-in features that typically require external Prettier plugins:

- [Import sorting](./formatter/sorting#sort-imports)
- [Tailwind CSS class sorting](./formatter/sorting#sort-tailwind-css-classes)
- [package.json field sorting](./formatter/sorting#sort-package-json-fields)
- [Embedded formatting](./formatter/embedded-formatting) (CSS-in-JS, GraphQL, etc.)

No additional dependencies or configuration needed.
See [Beyond Prettier](./formatter/beyond-prettier#features) for the full list.

## Supported languages

Support includes JavaScript, JSX, TypeScript, TSX, JSON, JSONC, JSON5, YAML, TOML, HTML, Angular, Vue, Svelte, CSS, SCSS, Less, Markdown, MDX, GraphQL, Ember, Handlebars, and more.

See [Language support](./formatter/language-support) for the full list and which languages are formatted natively in Rust, and the [compatibility matrix](/compatibility) for detailed framework and file type support.

## Actively maintained

Oxfmt is part of [Oxc](/docs/guide/what-is-oxc), developed with [VoidZero](https://voidzero.dev), the team behind Vite, Vitest, and Rolldown.
VoidZero is now part of Cloudflare, and the same team continues to maintain Oxc.
New versions are released regularly.
It is used by projects such as Vue.js, Sentry, Electron, Turborepo, and Mastodon. See [more projects](/docs/guide/projects).

## Getting started

Install `oxfmt` as a dev dependency:

```sh
pnpm add -D oxfmt
```

Add scripts to `package.json`:

```json [package.json]
{
  "scripts": {
    "fmt": "oxfmt",
    "fmt:check": "oxfmt --check"
  }
}
```

Format files:

```sh
pnpm run fmt
```

Check formatting without writing files:

```sh
pnpm run fmt:check
```

## Next steps:

- [Quickstart](./formatter/quickstart)
- [Configuration](./formatter/config)
- [Setup editors](./formatter/editors)
- [Setup CI](./formatter/ci)

## References

- [CLI reference](./formatter/cli)
- [Config file reference](./formatter/config-file-reference)
- [Language support](./formatter/language-support)
- [Unsupported features](./formatter/unsupported-features)
