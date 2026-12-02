# Dialog Pattern Guide

> Props, values and defaults are in the component types (`node <skill folder>/scripts/describe-component.mjs`). This file is judgment only:
> when to use it, how to compose it, and known gaps.

## Contents

- [Overview](#overview): what Dialog is and when it is the right component
- [Decision Framework: which Dialog?](#decision-framework): choose between Dialog and its neighbours
- [Do's and Don'ts](#dos-and-donts): quick rules
- [Examples](#examples): correct and incorrect usage
- [Accessibility](#accessibility)
- [Known Gaps](#known-gaps): what Dialog cannot do yet

---

## Overview

<!-- SOURCE: intake §1 (purpose), §2 (use / do-not-use). One paragraph, then the two lists. -->
A Dialog is a modal window that holds content or a short task the person must finish or dismiss before going back to the page. `AlertDialog` is built on it.

**Use when:**

- The person needs to fill in or read more than a confirmation, such as a small form.

**Do not use when:**

- The person only confirms or cancels an action, such as a delete → **AlertDialog**
- The task is several steps, or should have its own URL → a page
- The person creates, edits or inspects one entity from a list → **Drawer**

---

## Decision Framework

<!-- SOURCE: intake §3 (neighbour components + the question that separates them). Table first, then ambiguous cases. -->

| Question | Answer | Component |
| -------- | ------ | --------- |
| TODO(designer) | Yes | Dialog |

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
