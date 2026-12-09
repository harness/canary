# DropdownMenu Pattern Guide

> Props, values and defaults are in the component types (`node <skill folder>/scripts/describe-component.mjs`). This file is judgment only:
> when to use it, how to compose it, and known gaps.

## Contents

- [Overview](#overview): what DropdownMenu is and when it is the right component
- [Decision Framework: which DropdownMenu?](#decision-framework): choose between DropdownMenu and its neighbours
- [Do's and Don'ts](#dos-and-donts): quick rules
- [Examples](#examples): correct and incorrect usage
- [Accessibility](#accessibility)
- [Known Gaps](#known-gaps): what DropdownMenu cannot do yet

---

## Overview

<!-- SOURCE: intake §1 (purpose), §2 (use / do-not-use). One paragraph, then the two lists. -->
TODO(designer): what DropdownMenu is, in one or two sentences.

**Use when:**

- TODO(designer)

**Do not use when:**

- TODO(designer): condition → **OtherComponent**

---

## Decision Framework

<!-- SOURCE: intake §3 (neighbour components + the question that separates them). Table first, then ambiguous cases. -->

| Question | Answer | Component |
| -------- | ------ | --------- |
| TODO(designer) | Yes | DropdownMenu |

### Ambiguous cases

- TODO(designer): real-world case → **Component** — reason

<!-- Add component-specific sections here (e.g. a vocabulary table, a default trap). SOURCE: intake §4. Delete this comment if none. -->

---

## Do's and Don'ts

### ✅ Do

- Give every item an icon, or none: if one item in a menu has an icon, all of them do.
- Let the icon match the item's text color. Do not set a different color on an icon.
- Choose unfilled (outline-style) icons over filled ones.
- Anchor Delete, Remove, Revoke and similar functions at the bottom of the menu, in the neutral color.
- TODO(designer)

### ❌ Don't

- Don't put icons on a table filter dropdown menu. Every other menu type, and its trigger, can have icons.
- Don't color Delete, Remove, Revoke or similar items red or any other danger color. They stay neutral. A delete still opens its confirmation (see [destructive-confirm-pattern](../../patterns/destructive-confirm-pattern.md)).
- Don't mix items with icons and items without in one menu.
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
