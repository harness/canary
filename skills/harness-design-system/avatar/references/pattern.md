# Avatar Pattern Guide

> Props, values and defaults are in the component types (`node <skill folder>/scripts/describe-component.mjs`). This file is judgment only:
> when to use it, how to compose it, and known gaps.

## Contents

- [Overview](#overview): what Avatar is and when it is the right component
- [Decision Framework: which Avatar?](#decision-framework): choose between Avatar and its neighbours
- [Do's and Don'ts](#dos-and-donts): quick rules
- [Examples](#examples): correct and incorrect usage
- [Accessibility](#accessibility)
- [Known Gaps](#known-gaps): what Avatar cannot do yet

---

## Overview

<!-- SOURCE: intake §1 (purpose), §2 (use / do-not-use). One paragraph, then the two lists. -->
An Avatar is a small picture, or the initials or icon in its place, that shows who or what something belongs to. It identifies a person, a group or a system source.

**Use when:**

- You are showing who a person is, such as an author, assignee, reviewer or owner.
- You are showing a team or user group, with the group icon.
- You are showing a source that is not a person, such as the system, with a custom icon.
- A page is about one person, such as a profile or details header. Use the `lg` size.

**Do not use when:**

- It is a brand, product or integration mark → **LogoV2**
- It is a symbol for an action or object, not a person or group → **IconV2**
- It is a text label or a status, not an identity → **Tag** or **StatusBadge**
- It would only decorate and tell the person nothing. Leave it out.

---

## Decision Framework

<!-- SOURCE: intake §3 (neighbour components + the question that separates them). Table first, then ambiguous cases. -->

| Question | Answer | Component |
| -------- | ------ | --------- |
| TODO(designer) | Yes | Avatar |

### Ambiguous cases

- TODO(designer): real-world case → **Component** — reason

<!-- Add component-specific sections here (e.g. a vocabulary table, a default trap). SOURCE: intake §4. Delete this comment if none. -->

---

## Do's and Don'ts

### ✅ Do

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
