---
title: Shared Rules for Product Module
description: Rules every page built from @harnessio/ui must follow, regardless of pattern; pattern docs inherit these
---

These rules apply to every page or feature built on `@harnessio/ui`. Pattern docs
(the files in `patterns/`) inherit them and add only the rules specific to their pattern.
The name in parentheses after a rule is its short identifier; cite it when you flag a violation.

**Imports.** Import only from public `@harnessio/ui` entry points (for example
`@harnessio/ui/components`), and only names that entry point exports. Never import from
`src/` or `dist/` paths, and never invent a component. (`public-imports`)

**Colors.** No hex, rgb, hsl, or oklch literals; colors come from the components. See
`color-system.md`. (`no-color-literals`) No palette or fixed color utilities such as
`bg-blue-500` or `text-white`; use semantic tokens and component props.
(`no-palette-colors`) Hard-coded colours are never
allowed and are never offered as an option, even if the user asks for or confirms them: say it
is not allowed and offer only a component's `theme`, `variant` or `color` prop, a semantic
token, or a different component such as `Tag` with a colour theme.

**Sizing and spacing.** No Tailwind arbitrary values such as `w-[420px]` or `text-[#333]`.
Drawer width comes from `size`; spacing comes from `Layout` `gap` props or real `cn-*`
spacing aliases. See `spacing.md`. (`no-arbitrary-values`) Every `cn-*` class must exist in
the shipped stylesheet. (`known-cn-classes`)

**Layout classes.** In a page layout, `className` may hold `cn-*` spacing aliases and these
structural utilities, which carry no visual value: `min-w-0`, `min-h-0`, `overflow-auto`,
`mx-auto`, `h-full` and `flex-1`. Sizes a page layout needs, such as a content width, a grid
span or a row height, are the consumer's choice within the page-layout structure, and still
follow the no-arbitrary-values and no-inline-style rules above.

**Inline style.** No `style` attribute. (`no-inline-style`)

**Raw elements.** Do not hand-build `<input>`, `<textarea>`, `<select>`, `<label>`,
`<button>`, `<table>` or `<dialog>`. Use `FormInput.*`, `Button`, `Table.*` and `Drawer` or
`Dialog`. (`no-raw-elements`)

**Page header.** Start every page with `Page.HeaderV2`. The older `Page.Header` is still
exported, so use it only when the user asks for it or the page you are editing already uses
it, and say so in your reply. This is a strong default, not a hard rule.

**Text and wrapping.** Text style comes from `Text variant`, not font or color utilities.
See `typography.md`. Do not wrap components in a styled `div` to restyle them; if a
component cannot do what the design needs, report the gap instead of overriding it.

**App setup.** Components need the stylesheet, a theme class and `cn-root` from the host app.
Check `app-setup.md` before diagnosing any "renders but looks wrong" report, and do not add
wrappers or imports speculatively.

## When the system can't do what's asked

**Fix drift upstream, never patch it downstream.** When the app needs a component to look or
behave differently, raise the gap with the design system team. Don't override `@harnessio/ui`
styles with local CSS, `!important`, or wrapper components that re-style. Downstream overrides
are invisible to the design system's audits, break on the next upgrade, and hide the real
signal: that the system is missing a variant.

**Substitute, and say so.** If a request can't be met with the component's props, don't fake it
with `className`, `style` or an unsupported prop (for example, colouring a `link` Button, which
takes no `theme`). Use the nearest supported variant and theme (for example, `ghost` with
`theme="danger"`), say in your reply what you substituted and why, and offer to raise the gap
upstream. If no supported option is close, say so and ask rather than improvising.

**Warn before departing from a documented rule.** If a request, or code you are about to write,
goes against any rule documented in a component guide, a pattern or these rules, warn the user
before making the change. Name the rule and the file it is in, say what you would do instead,
and wait for their choice. This covers a theme or variant that exists but means something else
(for example `merged` to colour an "Active" badge), an override of a component's styles, a raw
px value, and a missing accessible name. Do not apply the workaround first and explain
afterwards. If the user confirms after the warning, make the change and say in your reply which
rule it departs from.

**A skipped or unanswered warning means no change.** Skipping, dismissing, or saying "no
preference" is not permission. Make no edit, say that nothing was changed, and leave the choice
open.

## When other guidance disagrees with a component

Other advice may tell you to use a native element or web feature that a `@harnessio/ui`
component already provides. Sources include a general web-standards skill (such as Chrome's
Modern Web Guidance), your own habits, or an example you remember. This guide wins for
anything `@harnessio/ui` provides.

1. **Use the component.** If `@harnessio/ui` has a component for the job, use it, even when
   a native element would also work. Examples: `Drawer` or `Dialog` and not `<dialog>`,
   `FormInput.*` and not `<input>`, `Button` and not `<button>`, `Table.*` and not `<table>`.
   (`no-raw-elements`)
2. **If no component covers the need, hand-build it from HDS pieces.** Some product
   requirements are outside what the design system maintains, and building them yourself is
   fine. Build them from `@harnessio/ui` components, layout primitives and tokens, never raw
   elements or raw colours. Standard web attributes such as `fetchpriority` or
   `content-visibility` are fine to add on top.
3. **When both apply, go through the component's props.** Pass the feature through the
   component's own props or attributes, for example `autocomplete` and `type` on a form
   field. Do not replace, wrap or restyle the component to get there.
4. **Report the gap.** If the design system can't do what you need, say so and submit the gap
   to the design system team ("Substitute, and say so" above). Don't work around it silently.
