# AlertDialog Pattern Guide

> Props, values and defaults are in the component types (`node <skill folder>/scripts/describe-component.mjs`). This file is judgment only:
> when to use it, how to compose it, and known gaps.

## Contents

- [Overview](#overview): what AlertDialog is and when it is the right component
- [Decision Framework: which AlertDialog?](#decision-framework): choose between AlertDialog and its neighbours
- [Do's and Don'ts](#dos-and-donts): quick rules
- [Examples](#examples): correct and incorrect usage
- [Accessibility](#accessibility)
- [Known Gaps](#known-gaps): what AlertDialog cannot do yet

---

## Overview

<!-- SOURCE: intake §1 (purpose), §2 (use / do-not-use). One paragraph, then the two lists. -->
An Alert Dialog is a modal dialog that stops the person to confirm an action before it happens. It has a title, a short explanation of the consequence, and a Cancel and a Confirm button.

**Use when:**

- The action destroys something or cannot be undone, such as deleting.
- The change is hard to reverse, such as overwriting or publishing.
- The action changes things for other people, such as removing a member.
- The person would lose work, such as leaving or closing with unsaved changes.

**Do not use when:**

- The person needs to fill in or read more than a confirmation, such as a form → **Dialog**
- The message only informs and needs no decision → **Alert**
- Something already happened and you are confirming it → **Toast**
- The action is routine, reversible and low risk. Do not ask; just do it.

---

## Decision Framework

<!-- SOURCE: intake §3 (neighbour components + the question that separates them). Table first, then ambiguous cases. -->

| Question | Answer | Component |
| -------- | ------ | --------- |
| Does the person need to decide before the action happens? | Yes | AlertDialog |
| Is it only information, and it must stay until dealt with? | Yes | Alert |
| Is it only information, and it can disappear on its own? | Yes | Toast |

### Ambiguous cases

- TODO(designer): real-world case → **Component** — reason

<!-- Add component-specific sections here (e.g. a vocabulary table, a default trap). SOURCE: intake §4. Delete this comment if none. -->

---

## Do's and Don'ts

### ✅ Do

- Put `AlertDialog.Cancel` and `AlertDialog.Confirm` inside `AlertDialog.Content`, as children after the body text. `Content` moves them into the footer.
- TODO(designer)

### ❌ Don't

- Don't place `AlertDialog.Cancel` or `AlertDialog.Confirm` next to `AlertDialog.Content` inside `Root`. They render outside the dialog, as loose buttons on the page, even while it is closed.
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
