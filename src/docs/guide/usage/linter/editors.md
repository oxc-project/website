---
title: "Setup editors | Oxlint"
description: Configure Oxlint in VS Code, Zed, JetBrains, and other editors.
outline: 2
---

# Setup editors

Editor extensions use `oxlint --lsp` from your project, so `oxlint` must be installed locally.

See [Quickstart](./quickstart) to install Oxlint.

## Supported editors

- [VS Code](#vs-code) (and Cursor, etc.)
- [Zed](#zed)
- [JetBrains](#jetbrains)
- [Neovim](#neovim)
- [Other editors](#other-editors)

## VS Code

### Install

Download the official Oxc VS Code extension from:

- [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode)
- [Open VSX Registry](https://open-vsx.org/extension/oxc/oxc-vscode)

**The extension is compatible with other VS Code-based editors**, including Cursor.

### Team setup

1. Recommend the extension for contributors:

`.vscode/extensions.json`:

```json [.vscode/extensions.json]
{
  "recommendations": ["oxc.oxc-vscode"]
}
```

2. Enable fix-on-save in `.vscode/settings.json`:

```json [.vscode/settings.json]
{
  "editor.codeActionsOnSave": {
    "source.fixAll.oxc": "always"
  }
}
```

3. Enable type-aware linting (optional):

To enable it for the whole project, set it in the root Oxlint config:

::: code-group

```json [.oxlintrc.json]
{
  "options": {
    "typeAware": true
  }
}
```

```ts [oxlint.config.ts]
import { defineConfig } from "oxlint";

export default defineConfig({
  options: {
    typeAware: true,
  },
});
```

:::

Or set it in `.vscode/settings.json`:

```json [.vscode/settings.json]
{
  "oxc.typeAware": true
}
```

When `oxc.typeAware` is unset, each file follows the `options.typeAware` value of the config that governs it, so a single package can enable type-aware linting through its own [nested config](./nested-config). The value is not inherited from the root config, so opening the repository root and opening a package folder on its own give the same result. When set explicitly, `oxc.typeAware` overrides every config and applies to every file.

You also need to install `tsrs` or `oxlint-tsgolint` in your project. See [the type-aware linting installation guide](/docs/guide/usage/linter/type-aware#installation) for details.

### Reference

- [oxc-project/oxc-vscode](https://github.com/oxc-project/oxc-vscode)

## Zed

### Install

- [Oxc Zed Extension](https://zed.dev/extensions/oxc)

### Reference

- [oxc-project/oxc-zed](https://github.com/oxc-project/oxc-zed)

## JetBrains

IntelliJ IDEA and WebStorm.

### Install

- [Oxc in JetBrains Marketplace](https://plugins.jetbrains.com/plugin/27061-oxc)

### Reference

- [oxc-project/oxc-intellij-plugin](https://github.com/oxc-project/oxc-intellij-plugin)

## Neovim

### nvim-lspconfig

```sh
npm i -g oxlint
```

```lua
vim.lsp.enable('oxlint')
```

- [nvim-lspconfig: oxlint](https://github.com/neovim/nvim-lspconfig/blob/master/doc/configs.md#oxlint)

### coc.nvim

```vim
:CocInstall coc-oxc
```

- [oxc-project/coc-oxc](https://github.com/oxc-project/coc-oxc)

## Other editors

For editors with LSP support (Emacs, Helix, Sublime), you can use `oxlint --lsp` as your language server.
To configure it, refer to the [LSP configuration reference](./lsp-config-reference.md) for the supported options.

## Reference

- [oxc_language_server](https://github.com/oxc-project/oxc/tree/main/crates/oxc_language_server)
- [LSP configuration reference](/docs/guide/usage/linter/lsp-config-reference.md)
