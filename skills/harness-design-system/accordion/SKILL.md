---
name: accordion
description: Expandable and collapsible sections that disclose related content progressively
metadata:
  category: Data display
  use-when: 'Related, secondary or optional content, or grouped settings, that people can open as needed. For content that must stay visible, critical messages, or navigation between views, do not use an accordion.'
---

# Accordion Component

Import: `import { Accordion } from '@harnessio/ui/components'`

Read in this order:

1. Run `node <skills folder>/scripts/describe-component.mjs Accordion` from the project root (`<skills folder>` is the folder that contains this skill's folder, and the [script](../scripts/describe-component.mjs) is in it): the contract, read from the installed `@harnessio/ui` types. Inherited HTML and Radix attributes (onClick, title, id, aria-*) are omitted unless they matter for the component, such as `to` and `href` on a link; pass `--all` to list every one. A prop or value that is missing even from the `--all` output does not exist.
2. [references/pattern.md](./references/pattern.md): when to use it, composition, judgment calls.

Before writing code, read [rules.md](../rules.md). If you cannot, these still apply:

- Import only from `@harnessio/ui/components` (public entry points), never from `src/` or `dist/` paths.
- No hex, rgb or hsl colours, no palette utilities like `bg-blue-500`, and no `style` attribute. Use component props and semantic tokens.
- No arbitrary values like `w-[420px]`. Spacing comes from `Layout` `gap`, and drawer width from `size`.
- Do not restyle a component with `className` or a wrapper. If it cannot do what is asked, use the nearest supported option, say what you substituted, and offer to raise the gap with the design system team.
- If a request goes against a documented rule, warn the user before changing anything and wait for their answer.
- A component not listed in [components.md](../components.md) has no guide here: say so rather than guessing its props.
