# @harnessio/design-system-mcp — Agent Guide

Read-only MCP server that serves Harness design system documentation (`@harnessio/ui`) to coding agents over stdio. It does not edit the design system. Changes go through PRs to this repo.

## Layout

- `src/content.ts` — content types, lookup by name or alias, search
- `src/catalog.ts` — turns agent catalog records into `ComponentDoc` and `GuidelineDoc`
- `src/server.ts` — `createServer(content)`, the `list_components`, `get_component` and `get_guideline` tools, server instructions
- `src/index.ts` — public exports and `loadContent()`
- `src/cli.ts` — stdio entry, built to the `harness-design-system-mcp` bin
- `scripts/build-content.ts` — runs the `@harnessio/ui` agent catalog compiler and writes `content/index.json` (generated, gitignored)

## Rules

- Tools: at most 5 (3 today). Each description is one or two sentences, under 40 words.
- Responses are small by default. Return an overview first, and full text only when a caller asks for specific sections.
- Every response must come from bundled content. Never read the monorepo at runtime.
- When something is not documented, say so and point to the installed type declarations. Never invent props.
- No write or update tools.
- Large or optional content belongs in resources, not tool responses.

## Where content comes from

`packages/ui/scripts/compile-agent-catalog.mjs` builds `packages/ui/catalog/generated/agent/{components,foundations}.json` from three sources:

- the component inventory (`packages/ui/catalog/component-inventory.json`)
- the Portal docs in `apps/portal/src/content/docs/components`
- the skill package in `skills/harness-design-system`

Each component record has a confidence level:

- `stable`: a reviewed contract exists in `packages/ui/catalog/contracts`
- `guided`: a skill guide exists (`skills/harness-design-system/<component>/`, matched by `references/props.json` `code.export`). Use when, avoid when, do, don't and the usage guide come from `pattern.md`. Props are the Portal table, with descriptions and per-value guidance from `props.json`. A `props.json` prop with a `member` belongs to that part (`Drawer.Content`); one without applies to the whole component, or to every part. Props missing from the Portal table are appended in the same place.
- `fallback`: props, examples and summary harvested from the Portal page
- `unreviewed`: no Portal page; only the import is known

`get_guideline` serves `rules.md`, `foundations/*.md` and `patterns/*.md` from the skill package, plus the installation foundation.

To improve what agents see, edit the skill guide or the Portal page (PropsTable, examples, frontmatter description), or add aliases in `packages/ui/catalog/agent-aliases.json`. Then run `pnpm build:content`. A new public export needs `pnpm --filter @harnessio/ui catalog:inventory` first.

## Commands

- `pnpm build` builds content, then the server
- `pnpm typecheck`
- `pnpm test`
