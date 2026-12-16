---
title: Stabilizing raw transfer in oxc-parser
outline: deep
authors:
  - cameron
  - overlookmotel
---

<AppBlogPostHeader />

Raw transfer in [`oxc-parser`](https://npmx.dev/package/oxc-parser) is now stable.

You can enable it today via the new `rawTransfer: true` option on `parseSync` and `parse`. It produces the exact same ESTree / TS-ESTree AST, comments, module information, and diagnostics as the default JSON transfer path, while cutting out JSON serialization and `JSON.parse` overhead entirely.

Raw transfer was previously hidden behind the untyped `experimentalRawTransfer` flag while we resolved platform, memory, and runtime blockers. Those blockers are now resolved across macOS, Linux, Windows, Android, Node.js, Bun, and Deno.

## Getting started

Upgrade to the latest version of `oxc-parser`:

::: code-group

```sh [Vite+]
vp add oxc-parser
```

```sh [npm]
npm add oxc-parser
```

```sh [pnpm]
pnpm add oxc-parser
```

```sh [yarn]
yarn add oxc-parser
```

```sh [bun]
bun add oxc-parser
```
:::

Check whether the current platform supports raw transfer with `rawTransferSupported()`, then pass `rawTransfer` to `parseSync` or `parse`:

```js
import { parseSync, rawTransferSupported } from "oxc-parser";

const rawTransferSupported = rawTransferSupported();
const result = parseSync(filename, code, { rawTransfer: rawTransferSupported });
```

Prefer `parseSync` for most workloads. While `parse` runs the Rust parser on a worker-pool thread, AST deserialization still runs synchronously on the calling JavaScript thread and accounts for most of the work. If you need to parse many files in parallel, run `parseSync` inside worker threads.

### Migrating from `experimentalRawTransfer`

If you were already using the experimental flag:

- Replace `experimentalRawTransfer: true` with `rawTransfer: true`.
- Remove any `@ts-expect-error` comments or type casts—`rawTransfer` is now part of `ParserOptions`.

`experimentalRawTransfer` continues to work for now when `rawTransfer` is not set, and emits a one-time runtime `DeprecationWarning`. We will remove it in a future release.


## Performance

TODO


## Platform and runtime support

Raw transfer works on almost all 64-bit platforms and JavaScript runtimes, including:

- **Runtimes**: All Node.js versions supported by `oxc-parser`, Bun, and Deno.
- **Operating systems**: macOS, Linux, Windows, and Android.

It is unsupported on:

- 32-bit systems (including `wasm32`).
- Big-endian systems.
- JavaScript runtimes that disallow external `ArrayBuffer`s (such as Electron, which enables the V8 sandbox).

Calling `rawTransferSupported()` checks both the CPU architecture and runtime external `ArrayBuffer` support, so you can safely fall back to JSON transfer on unsupported environments.

## What's next?

Our next milestone is enabling `rawTransfer` by default on supported platforms once we've gathered real-world feedback from wider adoption.

If you're using `oxc-parser` directly or building tools on top of it, try enabling `rawTransfer: true` and let us know how it behaves in your environment:

- **Issues**: Report bugs or platform issues on [GitHub](https://github.com/oxc-project/oxc/issues)
- **Discord**: Join the [Oxc Discord](https://discord.gg/9uXCAwqQZW) to share feedback and benchmarks
