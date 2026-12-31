---
title: TypeScript Runner
description: Run TypeScript and JSX directly in Node.js with Oxc.
outline: deep
---

# TypeScript Runner

::: info Experimental
The TypeScript runner is experimental and under active development. APIs and behavior may change between releases.
:::

[`oxc-node`](https://github.com/oxc-project/oxc-node) is Oxc's TypeScript runner. It runs TypeScript and JSX without a separate build step while preserving the standard Node.js command-line workflow.

The runner provides:

- The `oxnode` command for running scripts and starting a REPL.
- A Node.js register hook for use with `node --import`.
- Synchronous and asynchronous transformation APIs.
- ESM and CommonJS support.
- Source maps for stack traces.
- `tsconfig.json` integration.

## CLI

Install [`@oxc-node/cli`](https://npmx.dev/package/@oxc-node/cli) as a development dependency:

::: code-group

```sh [npm]
$ npm add -D @oxc-node/cli
```

```sh [pnpm]
$ pnpm add -D @oxc-node/cli
```

```sh [yarn]
$ yarn add -D @oxc-node/cli
```

```sh [bun]
$ bun add -D @oxc-node/cli
```

:::

::: tip
A project-local installation keeps the runner version consistent across your team. You can instead install `@oxc-node/cli` globally if you want to invoke `oxnode` outside a project or package script.
:::

Run a TypeScript entry point:

```sh
oxnode ./src/index.ts
```

Arguments are passed through to Node.js, so Node.js features such as watch mode remain available:

```sh
oxnode --watch ./src/index.ts
```

Running `oxnode` without a script starts the Node.js REPL. Use `oxnode --node-help` to display Node.js command-line help.

For a repeatable project command, add a script to `package.json`:

```json [package.json]
{
  "scripts": {
    "dev": "oxnode ./src/index.ts"
  }
}
```

## Node.js register hook

Install [`@oxc-node/core`](https://npmx.dev/package/@oxc-node/core) when you want to keep using the `node` command directly:

::: code-group

```sh [npm]
$ npm add -D @oxc-node/core
```

```sh [pnpm]
$ pnpm add -D @oxc-node/core
```

```sh [yarn]
$ yarn add -D @oxc-node/core
```

```sh [bun]
$ bun add -D @oxc-node/core
```

:::

Register Oxc before loading the entry point:

```sh
node --import @oxc-node/core/register ./src/index.ts
```

Because this uses Node.js's register hook, it composes with other Node.js commands and flags. For example, run TypeScript tests with the built-in test runner:

```sh
node --import @oxc-node/core/register --test ./test.ts
```

## Supported files

The register hook transforms the following extensions:

```
.js .jsx .ts .tsx .mjs .mts .cjs .cts .es6 .es
```

Module format is inferred from the file extension, the nearest `package.json`, and `tsconfig.json`. Files in `node_modules` are not transformed by default. Set `OXC_TRANSFORM_ALL=1` to transform them as well.

## TypeScript configuration

For each file, the runner uses the nearest `tsconfig.json` in the file's parent directories that includes it. If no `tsconfig.json` includes the file, the runner uses the default options.

Set `OXC_TSCONFIG_PATH` or `TS_NODE_PROJECT` to use one config for every file instead:

```sh
OXC_TSCONFIG_PATH=./config/tsconfig.dev.json oxnode ./src/index.ts
```

The transformer uses relevant compiler options for module format, JSX, decorators, class fields, and rewriting relative import extensions.

## TypeScript support

The runner compiles TypeScript with Oxc's transformer instead of erasing types, so it supports syntax that Node.js's built-in type stripping rejects:

- `enum` and `const enum` declarations.
- `namespace` declarations that contain values.
- Constructor parameter properties, such as `constructor(private name: string)`.
- [Decorators](#decorators) and `accessor` fields.
- `import x = require()` and `export =` in CommonJS files.
- JSX and TSX.

The runner transforms each file on its own, without type information, so it has the same restrictions as TypeScript's [`isolatedModules`](https://www.typescriptlang.org/tsconfig/#isolatedModules) option:

- Re-export types with `export type`. In an ES module, `export { SomeInterface } from "./types"` fails at runtime because the runner cannot tell that `SomeInterface` is a type.
- Ambient `declare const enum` declarations from `.d.ts` files have no runtime value.

Enable `isolatedModules` or `verbatimModuleSyntax` in `tsconfig.json` so that type checking reports these cases.

The runner does not type-check your program. Use [Oxlint's type checking](./linter/type-aware#type-checking-diagnostics) to report TypeScript errors:

```sh
oxlint --type-aware --type-check
```

### Decorators

As in `tsc`, `experimentalDecorators` in `tsconfig.json` selects the decorator semantics:

- By default, decorators are standard (TC39) decorators. They require `oxc-node` 1.2.0 or later.
- With `experimentalDecorators` enabled, decorators are legacy decorators. The runner also emits decorator metadata when `emitDecoratorMetadata` is enabled. For JavaScript files, enable `allowJs` as well.

Standard decorators cannot decorate parameters. Enable `experimentalDecorators` for frameworks that rely on parameter decorators, such as NestJS.

## Links

- [`oxc-node` repository](https://github.com/oxc-project/oxc-node)
- [`@oxc-node/cli`](https://npmx.dev/package/@oxc-node/cli)
- [`@oxc-node/core`](https://npmx.dev/package/@oxc-node/core)
