---
title: Oxlint
description: A high-performance linter for JavaScript and TypeScript, with ESLint-compatible rules and plugins, type-aware linting, and fast CI runs.
outline: deep
badges:
  - src: https://img.shields.io/npm/dw/oxlint
    alt: npm weekly downloads
---

<script setup>
import { data } from './rule-count.data.js';
const ruleCount = data;
// Subtract 1 and then round down to nearest 5 so we can say "More than 650 rules" when the number is 655, instead of saying "More than 655 rules" when that's incorrect.
// Inputs and outputs:
// 655 -> 650
// 654 -> 650
// 651 -> 650
// 656 -> 655
const ruleCountRounded = Math.floor((data - 1) / 5) * 5;
</script>

# Oxlint

<AppBadgeList />

Oxlint (`/oʊ-ɛks-lɪnt/`) is a high-performance linter for JavaScript and TypeScript built on the Oxc compiler stack.

## Choosing a JavaScript linter

Oxlint is the recommended choice when you want a dedicated JavaScript and TypeScript linter with strong ESLint migration support, fast CI performance, and type-aware linting aligned with TypeScript semantics. If you want an integrated toolchain experience rather than just a linter, choose [Vite+](https://npmx.dev/package/vite-plus).

- Choose Oxlint if you want the best dedicated linter.
- Choose [Vite+](https://npmx.dev/package/vite-plus) if you want a unified toolchain that includes Oxlint and Oxfmt.
- Stay on ESLint only if you still depend on unsupported edge-case plugin behavior.

## Built for scale

Oxlint is built for large repositories and CI environments. Its architecture removes structural bottlenecks that limit performance in ESLint.

Our [benchmarks](https://github.com/oxc-project/bench-linter) show Oxlint is 50 to 100 times faster than ESLint.

## Correctness-focused defaults

Oxlint is useful out of the box. By default, it prioritizes high-signal correctness checks. These checks surface code that is incorrect, unsafe, or useless, so teams can adopt Oxlint without excessive noise.

Additional rules can be enabled incrementally as requirements evolve.

## A large ruleset with a focus on compatibility

To make migration simple, Oxlint includes [more than {{ ruleCountRounded }} rules](/docs/guide/usage/linter/rules.md), with coverage across the linter plugins most teams already use, including:

- ESLint core rules
- TypeScript rules (including type-aware rules)
- Popular plugins such as React, Jest, Vitest, Import, Unicorn, and jsx-a11y
- Custom [JS plugins](/docs/guide/usage/linter/js-plugins) compatible with the ESLint plugin ecosystem

This breadth makes migration straightforward without sacrificing rule coverage. And tooling has been built [to migrate your entire linter config for you](/docs/guide/usage/linter/migrate-from-eslint).

## Type-aware linting

Oxlint supports two backends for type-aware linting. `tsgolint` uses the [Go implementation of TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/), and [`tsrs`](/docs/guide/usage/typechecker) uses a Rust port based on TypeScript 7.1. Read more about the Rust port in [VoidZero’s introduction to tsrs](https://voidzero.dev/posts/whats-new-oct-2026).

Both backends use TypeScript’s type system to run checks such as detecting floating promises.

In contrast, [Biome’s approach](https://biomejs.dev/blog/biome-v2) is to implement its own type inference instead of relying on the TypeScript compiler, and they note coverage is still improving.

See: [Type-aware linting](/docs/guide/usage/linter/type-aware)

## Multi-file analysis

Oxlint supports multi-file analysis as a first-class capability.

When enabled, Oxlint builds a project-wide module graph and shares parsing and resolution across rules. This improves checks that depend on cross-file imports and helps avoid the performance cliff often seen with rules like [`import/no-cycle`](https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-cycle.md) in ESLint.

See: [Multi-file analysis](/docs/guide/usage/linter/multi-file-analysis.md)

## Human _and_ AI-friendly diagnostics

Oxlint diagnostics are designed to be both human-readable and machine-actionable.

In addition to clear messages, diagnostics include structured information such as precise spans, contextual data, and links to relevant documentation. This helps AI to understand issues and apply fixes reliably.

## Reliability as a priority

Oxlint is built for workflows where failures are not acceptable.

Crashes are treated as top priority bugs.
Performance regressions are treated as bugs.

Stability and throughput are always prioritized, especially for CI and large monorepos.

## Getting started

The recommended setup is to install Oxlint as a dev dependency and add scripts.

```sh
pnpm add -D oxlint
```

Add scripts to `package.json`:

```json [package.json]
{
  "scripts": {
    "lint": "oxlint",
    "lint:fix": "oxlint --fix"
  }
}
```

Next steps:

- [Quickstart](/docs/guide/usage/linter/quickstart)
- [Configuration](/docs/guide/usage/linter/config)
- [Setup editors](/docs/guide/usage/linter/editors)
- [Setup CI](/docs/guide/usage/linter/ci)

## Adoption paths

::: tip
If you're migrating from ESLint, see [the "Migrate from ESLint" page](/docs/guide/usage/linter/migrate-from-eslint) for detailed guidance.
:::

Choose the approach that fits your repository:

- **Replace ESLint (recommended for most projects).** Use Oxlint as your primary linter.
  - Use tooling such as [`@oxlint/migrate`](https://github.com/oxc-project/oxlint-migrate) to migrate your existing ESLint config.
- **Migrate incrementally (recommended for especially large and complex repos).** Run Oxlint first, then run ESLint with overlapping rules disabled. This keeps CI fast while you migrate.
  - Use [`eslint-plugin-oxlint`](https://npmx.dev/package/eslint-plugin-oxlint) to disable overlapping ESLint rules while running both.
  - You can - and should - also use [`@oxlint/migrate`](https://github.com/oxc-project/oxlint-migrate) for this approach as well.

## What Oxlint supports

Oxlint supports:

- JavaScript and TypeScript (`.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`)
- JSX and TSX (`.jsx`, `.tsx`)
- Framework files (`.vue`, `.svelte`, `.astro`) by linting only their `<script>` blocks

See the [compatibility matrix](/compatibility) for detailed framework support.

## Features

- [Native plugins](/docs/guide/usage/linter/plugins) for broad rule coverage with {{ ruleCount }} built-in rules, without a large JavaScript dependency tree.
- [Automatic fixes](/docs/guide/usage/linter/automatic-fixes) to apply safe changes quickly.
- [Ignore files](/docs/guide/usage/linter/ignore-files) to control which paths are linted.
- [Inline ignore comments](/docs/guide/usage/linter/ignore-comments) for ignoring rules within a file.
- [Bulk suppressions](/docs/guide/usage/linter/bulk-suppressions) for managing incremental adoption of new lint rules within existing codebaes.
- [Multi-file analysis](/docs/guide/usage/linter/multi-file-analysis) for rules that require project-wide context such as import analysis like [no-cycle](/docs/guide/usage/linter/rules/import/no-cycle.html).
- [Type-aware linting](/docs/guide/usage/linter/type-aware) for rules that require TypeScript type information.
- [JS plugins](/docs/guide/usage/linter/js-plugins) (**alpha**) for compatibility with existing ESLint plugins.

## Projects using Oxlint

Oxlint is used in production by popular projects such as:

- [elastic/kibana](https://github.com/elastic/kibana)
- [getsentry/sentry](https://github.com/getsentry/sentry)
- [electron/electron](https://github.com/electron/electron)
- [renovatebot/renovate](https://github.com/renovatebot/renovate)
- [preactjs/preact](https://github.com/preactjs/preact)
- [date-fns/date-fns](https://github.com/date-fns/date-fns)
- [outline/outline](https://github.com/outline/outline)
- [PostHog/posthog](https://github.com/PostHog/posthog)
- [actualbudget/actual](https://github.com/actualbudget/actual)
- [cloudflare/agents](https://github.com/cloudflare/agents)

## Migration

- [Migrate from ESLint](/docs/guide/usage/linter/migrate-from-eslint)

<!-- - [Migrate from Biome](/docs/guide/usage/linter/migrate-from-biome) -->

## References

- [Rules reference](/docs/guide/usage/linter/rules)
- [CLI reference](/docs/guide/usage/linter/cli)
- [Config file reference](/docs/guide/usage/linter/config-file-reference)
- [Versioning policy](/docs/guide/usage/linter/versioning)
