# Alert Pattern Guide

> Props, values and defaults are in the component types (`node <skill folder>/scripts/describe-component.mjs`). This file is judgment only:
> when to use it, how to compose it, and known gaps.

## Contents

- [Overview](#overview): what Alert is and when it is the right component
- [Decision Framework: which Alert?](#decision-framework): choose between Alert and its neighbours
- [Placement](#placement): where an Alert goes, by level
- [Do's and Don'ts](#dos-and-donts): quick rules
- [Examples](#examples): correct and incorrect usage
- [Accessibility](#accessibility)
- [Known Gaps](#known-gaps): what Alert cannot do yet

---

## Overview

<!-- SOURCE: intake §1 (purpose), §2 (use / do-not-use). One paragraph, then the two lists. -->
TODO(designer): what Alert is, in one or two sentences.

**Use when:**

- TODO(designer)

**Do not use when:**

- TODO(designer): condition → **OtherComponent**

---

## Decision Framework

<!-- SOURCE: intake §3 (neighbour components + the question that separates them). Table first, then ambiguous cases. -->

| Question | Answer | Component |
| -------- | ------ | --------- |
| TODO(designer) | Yes | Alert |

### Ambiguous cases

- TODO(designer): real-world case → **Component** — reason

<!-- Add component-specific sections here (e.g. a vocabulary table, a default trap). SOURCE: intake §4. Delete this comment if none. -->

---

## Placement

Where an Alert goes depends on what it is about.

| Level | Where | Use for |
| ----- | ----- | ------- |
| Platform | Above the global nav, chat and page | System issues, announcements |
| Product | Above the page header | Product issues, announcements |
| Page or drawer | Just below the page or drawer header | Page loading issues, API issues |
| Inline | Next to the thing it is about | Form field validation, dashboard widget errors |
| Form submit | In the drawer footer, above the submit button | The result of submitting a form |

### In a drawer

- When the drawer has a footer, anchor an Alert that comes from a submission in the footer, above the submit button.
- When the drawer has no footer, put the Alert at the top of `Drawer.Body`, under `Drawer.Header`.

---

## Do's and Don'ts

### ✅ Do

- Put `Alert.Link` last, after `Alert.Description`, as a direct child of `Alert.Root`. It is the one next step, such as a docs link or a settings page. It is not part of the description text.
- Swap `Alert.Link` for a `Button` with variant `outline` or `ghost` when the action should read as a button rather than a link.
- Use `ButtonLayout` when an Alert holds two actions. This is rare. Use only `ghost`, `outline` or `link` buttons, never `primary`.
- TODO(designer)

### ❌ Don't

- TODO(designer)

---

## Examples

### ✅ Correct

<!-- Every prop and value used here is checked against the component source by the lint. Examples must obey rules.md. -->

```tsx
TODO(designer)
```

### ❌ Incorrect

<!-- Exempt from rules.md checks: these show what NOT to do. Say why under each. -->

```tsx
TODO(designer)
```

---

## Accessibility

<!-- SOURCE: intake §6. Cross-check against foundations/accessibility.md. -->
TODO(designer)

---

## Known Gaps

<!-- SOURCE: intake §7. Things the component cannot do yet and the sanctioned substitute. -->
- TODO(designer)
