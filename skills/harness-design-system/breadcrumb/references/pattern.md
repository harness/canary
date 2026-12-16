# Breadcrumb Pattern Guide

> Props, values and defaults are in the component types (`node <skill folder>/scripts/describe-component.mjs`). This file is judgment only:
> when to use it, how to compose it, and known gaps.

## Contents

- [Overview](#overview): what Breadcrumb is and when it is the right component
- [Decision Framework: which Breadcrumb?](#decision-framework): choose between Breadcrumb and its neighbours
- [Do's and Don'ts](#dos-and-donts): quick rules
- [Examples](#examples): correct and incorrect usage
- [Accessibility](#accessibility)
- [Known Gaps](#known-gaps): what Breadcrumb cannot do yet

---

## Overview

Breadcrumb shows where the person is in the Harness hierarchy (Account, Organization, Project) and the page they are on, and lets them jump back up to any level.

**Use when:**

- Showing the person's place in the Account / Organization / Project hierarchy above a page
- Letting the person move back up to a parent level

**Do not use when:**

- The path is a list of folders or files built from a path string → **PathBreadcrumbs**
- The links are not a hierarchy, just related pages → **Tabs** or plain **Link**s

---

## Decision Framework

| Question | Answer | Component |
| -------- | ------ | --------- |
| Is it the Account / Organization / Project hierarchy plus the current page? | Yes | Breadcrumb |
| Is it a folder or file path, such as a repository path? | Yes | PathBreadcrumbs |
| Are they sibling pages with no hierarchy? | Yes | Tabs |

### Level icons

Each level has one icon. Use it every time, and do not swap them.

| Level | Icon |
| ----- | ---- |
| Account (the ID or name) | `globe` |
| Organization | `organizations` |
| Project | `folder` |

### Which crumbs to show

The trail always ends with the current page. Before it, show the levels the person is inside:

| Where the person is | Trail |
| ------------------- | ----- |
| Account page | Account / Page |
| Organization page | Organization / Page |
| Project page | Project / Page |
| Project inside an Organization inside an Account, when there is room | Account / Organization / Project / Page |

These are the usual combinations, not a closed list. Keep the same order (Account, then Organization, then Project, then the page) and the same icons.

### Long trails

When the full trail does not fit, replace the leading crumbs with `Breadcrumb.Ellipsis`. There are two approved ways, and both are always allowed:

- **Menu (default):** the ellipsis opens a menu of the hidden crumbs. Add `showTooltip` to label it "Show full path". `showTooltip` needs a `TooltipProvider` above it.
- **Expand in place:** with `expandInline`, clicking the ellipsis reveals the hidden crumbs as normal links. Focus moves to the first revealed link, and the trail collapses again when the hidden path changes. The button is labelled automatically, and `showTooltip` only adds the tooltip.

---

## Do's and Don'ts

### ✅ Do

- Use the level icons above: globe, organizations, folder.
- End the trail with `Breadcrumb.Page` for the current page.
- Put a `Breadcrumb.Separator` between crumbs.
- Make the Account, Organization and Project crumbs links to their home pages.
- Wrap the ellipsis in a `TooltipProvider` when you use `showTooltip`.

### ❌ Don't

- Don't swap or drop the level icons.
- Don't reorder the levels.
- Don't use the `separator` prop on `Breadcrumb.Root`. It does nothing.
- Don't restyle crumbs with `className`.

---

## Examples

### ✅ Correct

An Account page. The globe is passed in through `avatar`:

```tsx
<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.RootInteractive variant="plain" avatar={{ icon: 'globe' }}>Account ID/Name</Breadcrumb.RootInteractive>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Page>Settings</Breadcrumb.Page>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

An Organization page:

```tsx
<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.RootInteractive variant="plain">Organization</Breadcrumb.RootInteractive>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Page>Settings</Breadcrumb.Page>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

A Project page:

```tsx
<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.Link href="/project" prefixIcon="folder">Project</Breadcrumb.Link>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Page>Settings</Breadcrumb.Page>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

A long trail, truncated with a labelled menu:

```tsx
<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.Ellipsis
        showTooltip
        items={[
          { label: 'Account', href: '/account', icon: 'globe' },
          { label: 'Organization', href: '/org', icon: 'organizations' }
        ]}
      />
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item>
      <Breadcrumb.Link href="/project" prefixIcon="folder">Project</Breadcrumb.Link>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Page>Page name</Breadcrumb.Page>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

The same, expanding in place:

```tsx
<Breadcrumb.Ellipsis
  expandInline
  items={[
    { label: 'Account', href: '/account', icon: 'globe' },
    { label: 'Organization', href: '/org', icon: 'organizations' }
  ]}
/>
```

### ❌ Incorrect

```tsx
<Breadcrumb.Link href="/project" prefixIcon="folder-open">Project</Breadcrumb.Link>
```

The Project icon is `folder`. Do not pick another icon for a level.

```tsx
<Breadcrumb.Root separator="›">
```

`separator` on Root is not applied. Put a `Breadcrumb.Separator` between the items.

---

## Accessibility

- The trail is a `nav` labelled "breadcrumb". The current page is marked as the current page and is not a link.
- The ellipsis button needs a label. With `expandInline` it is labelled "Show full path" automatically. In menu mode, add `showTooltip` to label it.
- When the ellipsis expands in place, focus moves to the first revealed link so keyboard and screen reader users keep their place.

---

## Known Gaps

- The Account crumb does not get the globe by default. Pass `avatar={{ icon: 'globe' }}` on `RootInteractive variant="plain"`, as in the example. The Organization crumb gets its icon by default.
- `Breadcrumb.Root` has a `separator` prop that is not applied.
