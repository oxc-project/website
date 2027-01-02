import type { Plugin } from "vite-plus";
import { fixMessage } from "../theme/components/utils/fixEmoji";
import version from "../../src/docs/guide/usage/linter/rules/version.data.js";

const BUILTIN_PLUGINS = ["eslint", "oxc", "typescript", "unicorn"];

function parseFrontmatter(src: string): Record<string, string> {
  const match = src.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const result: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const value = line
      .slice(colonIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    result[key] = value;
  }
  return result;
}

function generateCodeGroup(frontmatter: Record<string, string>): string {
  const rule = frontmatter.rule;
  const typeAware = frontmatter.type_aware === "true";

  const slashIdx = rule.indexOf("/");
  const plugin = slashIdx !== -1 ? rule.slice(0, slashIdx) : "eslint";
  const isBuiltin = BUILTIN_PLUGINS.includes(plugin);

  const configRuleName = plugin === "eslint" && slashIdx !== -1 ? rule.slice(slashIdx + 1) : rule;

  // Build JSON config
  const jsonLines: string[] = ["{"];
  if (typeAware) {
    jsonLines.push('  "options": {');
    jsonLines.push('    "typeAware": true');
    jsonLines.push("  },");
  }
  if (!isBuiltin) {
    jsonLines.push(`  "plugins": ["${plugin}"],`);
  }
  jsonLines.push('  "rules": {');
  jsonLines.push(`    "${configRuleName}": "error"`);
  jsonLines.push("  }");
  jsonLines.push("}");

  const tsLines: string[] = [
    'import { defineConfig } from "oxlint";',
    "",
    "export default defineConfig({",
    ...(typeAware ? ["  options: { typeAware: true },"] : []),
    ...(isBuiltin ? [] : [`  plugins: ["${plugin}"],`]),
    "  rules: {",
    `    "${configRuleName}": "error",`,
    "  },",
    "});",
  ];

  // Build CLI command
  let cli = "oxlint";
  if (typeAware) cli += " --type-aware";
  cli += ` --deny ${configRuleName}`;
  if (!isBuiltin) cli += ` --${plugin}-plugin`;

  return [
    "To **enable** this rule using the config file or in the CLI, you can use:",
    "",
    "::: code-group",
    "",
    "```json [Config (.oxlintrc.json)]",
    ...jsonLines,
    "```",
    "```ts [Config (oxlint.config.ts)]",
    ...tsLines,
    "```",
    "",
    "```bash [CLI]",
    cli,
    "```",
    "",
    ":::",
  ].join("\n");
}

function generateHeader(frontmatter: Record<string, string>): string {
  const typeAware = frontmatter.type_aware === "true";
  const lines = [`# ${frontmatter.rule}`, "", `- Category: ${frontmatter.category}`];
  if (frontmatter.default === "true") {
    lines.push(`- Turned on by default${typeAware ? " when type-aware linting is enabled" : ""}`);
  }
  if (typeAware) {
    lines.push("- Requires [type information](/docs/guide/usage/linter/type-aware.md)");
  }
  lines.push(`- Fix: ${fixMessage(frontmatter.fix)}`);
  return lines.join("\n");
}

function generateReferences(frontmatter: Record<string, string>, src: string): string {
  // The page builds `source` in its `<script setup>` from `version.data.js`
  const source = src.match(/^const source = `(.+)`;$/m)?.[1].replace("${ data }", version.load());
  if (!source) throw new Error(`No \`const source\` found in ${frontmatter.rule}`);
  return [
    `- [Rule Source](${source})`,
    ...(frontmatter.upstream ? [`- [Upstream rule docs](${frontmatter.upstream})`] : []),
  ].join("\n");
}

const llmOnly = (tag: string, markdown: string) =>
  `${tag}\n\n<llm-only>\n\n${markdown}\n\n</llm-only>`;

// Rule pages render their header, "How to use" and references with Vue components,
// which LLM-friendly outputs cannot render.
// This runs before `vitepress-plugin-llms`, so both the page and those outputs see the result:
// - Replace `<RuleHowToUse />` with the config examples
// - Pass the page's `source` to `<RuleReferences />`
// - Add the header and references as Markdown that only those outputs keep (`<llm-only>`)
export function rulePagePlugin(): Plugin {
  return {
    name: "oxc:rule-page",
    enforce: "pre",
    transform: {
      filter: { id: /\/docs\/guide\/usage\/linter\/rules\/.+\.md$/, code: "<RuleHowToUse />" },
      handler(code) {
        const frontmatter = parseFrontmatter(code);
        return code
          .replace("<RuleHeader />", (tag) => llmOnly(tag, generateHeader(frontmatter)))
          .replace("<RuleHowToUse />", generateCodeGroup(frontmatter))
          .replace(/^<RuleReferences \/>$/m, () =>
            llmOnly('<RuleReferences :source="source" />', generateReferences(frontmatter, code)),
          );
      },
    },
  };
}
