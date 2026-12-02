# @harnessio/design-system-mcp — Agent Guide

Read-only MCP server that serves Harness design system documentation (`@harnessio/ui`) to coding agents over stdio. It does not edit the design system. Changes go through PRs to this repo.

## Layout

- `src/content.ts` — content types and the markdown section parser
- `src/server.ts` — `createServer(content)`, tool registration, server instructions
- `src/index.ts` — public exports and `loadContent()`
- `src/cli.ts` — stdio entry, built to the `harness-design-system-mcp` bin
- `scripts/build-content.ts` — reads `packages/ui/agent` and writes `content/index.json` (generated, gitignored)

## Rules

- Tools: at most 5. Each description is one or two sentences, under 40 words.
- Responses are small by default. Return an overview first, and full text only when a caller asks for specific sections.
- Every response must come from bundled content. Never read the monorepo at runtime.
- When something is not documented, say so and point to the installed type declarations. Never invent props.
- No write or update tools.
- Large or optional content belongs in resources, not tool responses.

## Adding a component

Components come from `packages/ui/agent/components/*.md`. Add or regenerate the markdown there, then run `pnpm build:content`.

## Commands

- `pnpm build` builds content, then the server
- `pnpm typecheck`
- `pnpm test`
