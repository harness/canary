# @harnessio/design-system-mcp

An MCP server that gives coding agents the Harness design system docs for [`@harnessio/ui`](https://www.npmjs.com/package/@harnessio/ui): components, props, examples, usage guidance, foundations and page patterns.

It runs locally over stdio and is read-only. The docs ship inside the package, so it makes no network calls and needs no account or token.

## Requirements

Node.js 18.17.1 or later.

## Set up your agent

The server starts with `npx -y @harnessio/design-system-mcp`. Add it to your agent once per project or per user.

**Claude Code**

```bash
claude mcp add harness-design-system -- npx -y @harnessio/design-system-mcp
```

**Cursor** (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "harness-design-system": {
      "command": "npx",
      "args": ["-y", "@harnessio/design-system-mcp"]
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "harness-design-system": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@harnessio/design-system-mcp"]
    }
  }
}
```

Other MCP clients take the same command and arguments.

## Tools

| Tool              | What it returns                                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list_components` | Every component with its confidence level and a one-line summary. Pass `query` to filter.                                                            |
| `get_component`   | A component's overview and section ids. Pass `sections` (for example `["props"]`, or `["all"]`) for the full text.                                   |
| `get_guideline`   | The rules every page must follow (`rules`), foundations such as color, spacing and typography, and page patterns. Without `id` it lists what exists. |

Agents should read `get_guideline` with id `rules` before writing UI code. The server tells them so when they connect.

## Confidence levels

Each component says how much of its documentation a person has reviewed:

- **stable**: a reviewed contract.
- **guided**: reviewed usage guidance, with do and don't rules.
- **fallback**: summary and examples from the Portal docs page.
- **unreviewed**: no docs page or guide yet.

Props for every level come from the `@harnessio/ui` types. When a component lists no props, check the installed type declarations instead of guessing.

## Versions

Each release bundles the docs of the `@harnessio/ui` source it was built from. If your project uses an older `@harnessio/ui`, a prop may appear here that your version doesn't have yet. Your type checker will catch it.

## Contributing

The package lives in [`packages/design-system-mcp`](https://github.com/harness/canary/tree/main/packages/design-system-mcp) of the canary repo. To change what agents see, edit the component's JSDoc, its skill guide, or its Portal page. [`AGENTS.md`](https://github.com/harness/canary/blob/main/packages/design-system-mcp/AGENTS.md) explains where each piece of content comes from and how to build it.
