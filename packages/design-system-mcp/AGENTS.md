# @harnessio/design-system-mcp — Agent Guide

Read-only MCP server that serves Harness design system documentation (`@harnessio/ui`) to coding agents over stdio. It does not edit the design system. Changes go through PRs to this repo.

## Layout

- `src/content.ts` — content types, lookup by name or alias, search
- `src/catalog.ts` — turns an agent catalog record into a `ComponentDoc`
- `src/server.ts` — `createServer(content)`, the `list_components` and `get_component` tools, server instructions
- `src/index.ts` — public exports and `loadContent()`
- `src/cli.ts` — stdio entry, built to the `harness-design-system-mcp` bin
- `scripts/build-content.ts` — runs the `@harnessio/ui` agent catalog compiler and writes `content/index.json` (generated, gitignored)

## Rules

- Tools: at most 5. Each description is one or two sentences, under 40 words.
- Responses are small by default. Return an overview first, and full text only when a caller asks for specific sections.
- Every response must come from bundled content. Never read the monorepo at runtime.
- When something is not documented, say so and point to the installed type declarations. Never invent props.
- No write or update tools.
- Large or optional content belongs in resources, not tool responses.

## Where content comes from

`packages/ui/scripts/compile-agent-catalog.mjs` builds `packages/ui/catalog/generated/agent/components.json` from the component inventory and the Portal docs in `apps/portal/src/content/docs/components`. Each record has a confidence level:

- `stable` — a reviewed contract exists in `packages/ui/catalog/contracts`
- `fallback` — props, examples, and summary harvested from the Portal page
- `unreviewed` — no Portal page; only the import is known

To improve what agents see, edit the Portal page (PropsTable, examples, frontmatter description), or add aliases in `packages/ui/catalog/agent-aliases.json`. Then run `pnpm build:content`. A new public export needs `pnpm --filter @harnessio/ui catalog:inventory` first.

## Commands

- `pnpm build` builds content, then the server
- `pnpm typecheck`
- `pnpm test`
