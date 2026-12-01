---
title: "Coding agents | Oxlint and Oxfmt"
description: Configure coding agents to use Oxlint and Oxfmt.
---

# Coding agents

Configure coding agents to run Oxlint and Oxfmt as part of their editing workflow.

These examples use `npx` to run locally installed packages. Replace it with `pnpm exec`, `yarn exec`, or `bunx` if needed.

## AGENTS.md

[Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md) and [Claude Code](https://code.claude.com/docs/en/memory#agents-md) read `AGENTS.md` before starting work. Claude Code reads it only when there is no `CLAUDE.md`; otherwise, import it from `CLAUDE.md` with `@AGENTS.md`. Add these instructions to the `AGENTS.md` in your project root:

```md [AGENTS.md]
## Linting and formatting

- After making code changes, run `npx oxlint --fix`, then run `npx oxfmt`.
- Before finishing, run `npx oxlint --deny-warnings --format=agent`.
```

Agents load project instructions when a session starts. Start a new session after adding or changing `AGENTS.md`.

## Claude Code

[Claude Code hooks](https://code.claude.com/docs/en/hooks-guide#auto-format-code-after-edits) can run Oxlint and Oxfmt after Claude edits a file.

Install [Oxlint](./linter/quickstart), [Oxfmt](./formatter/quickstart), and [`jq`](https://jqlang.org/download/), then merge this project hook into `.claude/settings.json`:

```json [.claude/settings.json]
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "file=$(jq -r '.tool_input.file_path'); npx oxlint --fix --no-error-on-unmatched-pattern \"$file\"; npx oxfmt --no-error-on-unmatched-pattern \"$file\""
          }
        ]
      }
    ]
  }
}
```

The hook applies safe lint fixes and formats the edited file. Unsupported files are skipped. Run `/hooks` in Claude Code to confirm that the hook is registered.

## Notes on Oxfmt

Points that coding agents often get wrong:

- Let Oxfmt own the formatting: do not hand-format files or run Prettier on them as well
- Some output intentionally differs from Prettier; do not revert a difference listed in [Known divergences](./formatter/migrate-from-prettier#known-divergences)
- `oxfmt` rewrites files in place by default; run `oxfmt --check` to verify without writing
- Set options in the [config file](./formatter/config) (`.oxfmtrc.json`, `.oxfmtrc.jsonc`, or `oxfmt.config.ts`), not as CLI flags: options like `--no-semi` are not supported, and `.prettierrc` is not read
- Quote glob patterns, e.g. `oxfmt "src/**/*.ts"`, so the shell does not expand them
