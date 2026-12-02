---
name: drawer
description: Side panel for creating, editing, or inspecting one entity over the current page — Root, Content, Header, Body and Footer
metadata:
  category: Overlays
  use-when: 'Create, edit or inspect one entity without leaving the list. For confirming one decision, use Dialog; for several steps or its own URL, use a page.'
---

# Drawer Component

Import: `import { Drawer } from '@harnessio/ui/components'`

Read in this order:

1. Run `node <this skill folder>/scripts/describe-component.mjs Drawer` from the project root ([script](../scripts/describe-component.mjs)): the contract, read from the installed `@harnessio/ui` types. If a prop or value is not printed, it does not exist. Inherited HTML and Radix attributes (onClick, title, id, aria-*) are omitted; pass `--all` to list them.
2. [references/pattern.md](./references/pattern.md): when to use it, composition, judgment calls.

Before writing code, read [rules.md](../rules.md). If you cannot, these still apply:

- Import only from `@harnessio/ui/components` (public entry points), never from `src/` or `dist/` paths.
- No hex, rgb or hsl colours, no palette utilities like `bg-blue-500`, and no `style` attribute. Use component props and semantic tokens.
- No arbitrary values like `w-[420px]`. Spacing comes from `Layout` `gap`, and drawer width from `size`.
- Do not restyle a component with `className` or a wrapper. If it cannot do what is asked, use the nearest supported option, say what you substituted, and offer to raise the gap with the design system team.
- If a request goes against a documented rule, warn the user before changing anything and wait for their answer.
- A component not listed in [components.md](../components.md) has no guide here: say so rather than guessing its props.
