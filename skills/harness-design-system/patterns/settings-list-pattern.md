Page-level patterns compose existing components. They add no new components and no new
tokens. Every name below is a real export from `@harnessio/ui/components`; check its props in
the component's `references/props.json` where one exists, otherwise in the installed
package's `dist/components.d.ts`.

Labels, copy, routing, and data fetching are the consuming app's decision. This file fixes
structure and components, not wording.

# Settings list page

**Contents**

- [Anatomy](#anatomy)
- [Example](#example)
- [Do's and Don'ts](#dos-and-donts)
- [Accessibility](#accessibility)
- [Known gaps](#known-gaps)

This pattern is the content of a page, not the page frame. Every page has a `Page.HeaderV2`, so
the title, breadcrumbs, tabs and the page actions come from the header of a
[standard page](./page-layouts/standard-page-pattern.md). This pattern goes inside its `Page.Content` and
does not repeat the title as a heading.

**Use when:** a settings area lists entities of one kind (for example flag sets, API keys,
webhooks) and the user can create more.

**Do not use when:** the page is not a list of one kind of entity, or the user does not create
more of them. Use another [page layout](./page-layouts/standard-page-pattern.md).

## Anatomy

Top to bottom:

1. **Create action** — `Button variant="primary"` that opens the create drawer. Its place
   depends on what it creates:
   - If it applies to the whole page, pass it to `Page.HeaderV2` `actions`.
   - If the page has a section menu and it creates something in the selected section, place it
     at the top right of the section content, above the list.
   See [section-menu-page-pattern](./page-layouts/section-menu-page-pattern.md).
2. **List** — `Table.Root` with `Table.Header` / `Table.Row` / `Table.Head` and
   `Table.Body` / `Table.Row` / `Table.Cell`. Use `DataTable` instead when the list needs
   sorting, selection, or column visibility.
3. **Empty state** — when there are no rows, render `NoData` in place of the table, not
   inside it. Pass `title`, `description` (an array of strings), and `primaryButton` with the
   same action as the create button.

## Example

```tsx
<Page.Root scrollable>
  <Page.HeaderV2
    title="Flag sets"
    actions={
      <Button variant="primary" onClick={() => setOpen(true)}>
        Create flag set
      </Button>
    }
  />
  <Page.Content>
    {rows.length === 0 ? (
      <NoData
        title="No flag sets yet"
        description={['Group flags so they can be targeted together.']}
        primaryButton={{ label: 'Create flag set', onClick: () => setOpen(true) }}
      />
    ) : (
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
            <Table.Head>Description</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map(row => (
            <Table.Row key={row.id}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell>{row.description}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    )}
  </Page.Content>
</Page.Root>
```

## Do's and Don'ts

### ✅ Do

- Put the page title and actions in `Page.HeaderV2`. This pattern goes inside `Page.Content`.
- Pass a page-wide create action to `Page.HeaderV2` `actions`.
- In a page with a section menu, put a create action for the selected section at the top right of
  the section content, above the list.
- Use `DataTable` instead of `Table.Root` when the list needs sorting, selection or column
  visibility.
- Give `NoData` the same action as the create button.

### ❌ Don't

- Don't repeat the title as a heading in the content.
- Don't render `NoData` inside the table. Render it in place of the table.

## Accessibility

- The page title comes from `Page.HeaderV2`, so the content adds no second heading.
- Accessibility of the table and the empty state is owned by `Table` and `NoData`.

## Known gaps

- **Accessibility is not verified here.** Test the table and empty state in your page.
- Loading: not defined by this pattern.
- Empty: `NoData` in place of the table, with the same action as the create button.

Inherits everything in [rules.md](../rules.md).
