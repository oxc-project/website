# Syntax Lowering

Oxc transformer supports lowering ESNext to ES2015 syntax.

## Target

Oxc transformer receives a `target` option to specify the target runtime. This will determine which syntaxes are lowered and which warnings are emitted.

Each target environment is an environment name followed by a version number. The following environment names are currently supported:

- `chrome`
- `deno`
- `edge`
- `firefox`
- `hermes`
- `ie`
- `ios`
- `node`
- `opera`
- `rhino`
- `safari`
- `samsung`
- `es`

The values that are supported by [esbuild's target option](https://esbuild.github.io/api/#target) are supported, excluding ES5.

You can pass a single string or an array of strings:

```js
import { transform } from "oxc-transform";

const result = await transform("lib.js", "const foo = a ?? b;", {
  target: "es2020",
  // or multiple targets:
  // target: ["chrome87", "es2022"],
});
```

## Transformations

Oxc supports lowering the syntaxes below. Note that RegExp related transformations only transforms the RegExp literal (`/foo/v`) to use a RegExp constructor (`new RegExp('foo', 'v')`). You will need to use a polyfill together to support older browsers.

### ES2026

- Explicit Resource Management (`using a = foo()`)

### ES2024

- RegExp v flag with set notation + properties of strings (`/\p{Emoji}--\p{ASCII}/v`)

### ES2022

- Class Static Block (`class A { static { foo() } }`)
- Class Fields (`class A { foo = 1; #bar = 2; static baz = 3; static qux = 4; foobar(a) { return #bar in a } }`)
- RegExp Match Indices (`/foo/d`)

### ES2021

- Logical Assignment Operators (`foo ||= bar`)
- Numeric separators (Note: this is not implemented as a transform, but the codegen always removes the separators)

### ES2020

- Nullish coalescing operator (`foo ?? bar`)
- Optional Chaining (`foo?.bar`)
- Export namespace from (`export * as foo from "bar"`)

### ES2019

- Optional `catch` binding (`try {} catch {}`)

### ES2018

- Rest/Spread Properties (`const foo = { a, b, ...c }`, `const { x, y, ...z } = foo;`)
- Asynchronous Iteration (`for await (const x of y) {}`, `async function* foo() {}`)
- RegExp Unicode Property Escapes (`/\p{Script=Greek}/u`)
- RegExp Lookbehind Assertions (`/(?<=foo)bar/`)
- RegExp named capture groups (`/(?<foo>bar)/`)
- `s` (`dotAll`) flag for regular expressions (`/foo./s`)

### ES2017

- Async functions (`async function foo() {}`)

### ES2016

- Exponentiation operator (`foo ** bar`)

### ES2015

- Arrow functions (`const foo = () => {}`)
- RegExp sticky flag (`/foo/y`)
- RegExp unicode flag (`/foo/u`)

## Decorators

Oxc lowers standard decorators ([the TC39 proposal](https://github.com/tc39/proposal-decorators)) and auto-accessors.

Oxc follows the current decorators proposal. It includes fixes for known issues recorded in the [proposal repository](https://github.com/tc39/proposal-decorators/issues). Other differences are tracked in [#30265](https://github.com/oxc-project/oxc/issues/30265).

### When decorators are lowered

Oxc keeps standard decorators when the target is `esnext` or no target is set. It lowers them for a concrete target such as `es2022` or `chrome100`.

With a concrete target, Oxc lowers the decorator and, in the default runtime helper mode, imports the helpers it needs from `@oxc-project/runtime`:

```js
// Input
function logged(value, context) {
  console.log(context.name);
  return value;
}

@logged
class Example {}
```

```js
// Options
{
  target: "es2022",
  sourceType: "module",
}
```

```js
// Output
import _decoratorStart from "@oxc-project/runtime/helpers/decoratorStart";
import _decorateElement from "@oxc-project/runtime/helpers/decorateElement";
import _runInitializers from "@oxc-project/runtime/helpers/runInitializers";

var _Example_decorators;
let _init;

function logged(value, context) {
  console.log(context.name);
  return value;
}

_Example_decorators = [[void 0, logged]];
class Example {}

_init = _decoratorStart(null);
Example = _decorateElement(_init, 0, "Example", _Example_decorators, Example);
_runInitializers(_init, 1, Example);
```

Use `decorator.lower` to override the target:

```js
// Lower decorators even with an esnext target.
await transform("lib.js", sourceCode, {
  target: "esnext",
  decorator: { lower: true },
});

// Keep decorators even with an es2022 target.
await transform("lib.js", sourceCode, {
  target: "es2022",
  decorator: { lower: false },
});
```

`decorator.legacy: true` switches to [TypeScript's experimental decorators](./typescript#decorators) and takes precedence over `decorator.lower`. Legacy decorators are always lowered, so `decorator.lower` has no effect in legacy mode. Decorators on parameters are an error outside legacy mode, as in TypeScript.

## Warnings

Oxc transformer emits warnings for the syntaxes below if the target runtime does not support them.

### ES2022

- Top level await (`await foo()`)
- Arbitrary module namespace identifiers (`import * as "f o o" from "bar"`)

### ES2020

- BigInt (`1n`)

## Compiler assumptions

You can specify assumptions for the compiler to make the output more smaller.

```js
import { transform } from "oxc-transform";

const result = await transform("lib.js", "const foo = a ?? b;", {
  target: ["chrome87", "es2022"],
  assumptions: {
    noDocumentAll: true,
  },
});
```

The following assumptions are supported.

### `ignoreFunctionLength`

Assume that no code relies on the `.length` property of function objects.

::: info Note
This assumption is not fully implemented yet. In particular, enabling it with object rest/spread currently produces a transform error.
:::

### `noDocumentAll`

Assume that the deprecated `document.all` with its special behavior is not used.

### `objectRestNoSymbols`

Assume that object rest/spread properties do not include Symbol keys.

::: info Note
This assumption is not fully implemented yet. In particular, enabling it with object rest/spread currently produces a transform error.
:::

### `pureGetters`

Assume that getters does not have side effects.

### `setPublicClassFields`

When using public class fields, assume that they don't shadow any getter in the current class,
in its subclasses or in its superclass. Thus, it's safe to assign them rather than using `Object.defineProperty`.

::: tip Note
For TypeScript, if you wanted behavior is equivalent to `useDefineForClassFields: false`,
you should set both `setPublicClassFields` and `removeClassFieldsWithoutInitializer` to `true`.
See [the TypeScript page](./typescript#useDefineForClassFields) for more information.
:::

## Not supported syntaxes

The following syntaxes are not lowered by Oxc transformer.

- ES2025
  - RegExp Modifiers (tracked at [#11826](https://github.com/oxc-project/oxc/issues/11826))
  - Duplicate named capture groups (tracked at [#11827](https://github.com/oxc-project/oxc/issues/11827))
