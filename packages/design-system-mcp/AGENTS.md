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

The sources of truth are files that already exist and are checked in, plus one file the `@harnessio/ui` build generates:

- the component inventory, `packages/ui/catalog/component-inventory.json` (checked in; regenerate with `pnpm --filter @harnessio/ui catalog:inventory`)
- the Portal docs in `apps/portal/src/content/docs/components`
- the skill package in `skills/harness-design-system`
- `packages/ui/dist/component-contracts.json`, which the `@harnessio/ui` build writes from the component types and their JSDoc

Everything below those is build output, so none of it is checked in:

1. `packages/ui/scripts/compile-agent-catalog.mjs` reads the sources and writes `packages/ui/catalog/generated/agent/{components,icons,foundations}.json` (gitignored).
2. `scripts/build-content.ts` runs the compiler and writes `content/index.json` (gitignored).
3. `pnpm build` bundles `content/index.json` into the published package, and the server reads only that file at runtime.

Checking in the generated JSON would add a second copy that drifts from its sources. `design-system-mcp` takes `@harnessio/ui` as a workspace devDependency, so `pnpm -r build` builds the contracts first. `build:content` fails if they are missing.

Each component record has a confidence level:

- `stable`: a reviewed contract exists in `packages/ui/catalog/contracts`
- `guided`: a finished skill guide exists in `skills/harness-design-system/<component>/`, matched to the export by folder name. Use when, avoid when, do, don't and the usage guide come from `references/pattern.md`. Guides that still contain `TODO(designer)` are skipped.
- `fallback`: summary and examples come from the Portal page
- `unreviewed`: no Portal page and no guide

Props for every level come from `component-contracts.json`, keyed by part (`Drawer.Content`), merged with any Portal prop table. The types supply the type, and the JSDoc description replaces the Portal one when it has one. Components whose types resolve to `any` have no props, and the server tells agents to read the installed type declarations.

`get_guideline` serves `rules.md`, `foundations/*.md` and `patterns/**/*.md` from the skill package, plus the installation foundation.

To improve what agents see, edit the component's JSDoc (props and per-value `@whenToUse` / `@whenToNotUse`), the skill guide, or the Portal page (examples, frontmatter description), or add aliases in `packages/ui/catalog/agent-aliases.json`. Then build `@harnessio/ui` and run `pnpm build:content`. A new public export needs `pnpm --filter @harnessio/ui catalog:inventory` first.

## Commands

- `pnpm build` builds content, then the server
- `pnpm typecheck`
- `pnpm test`
