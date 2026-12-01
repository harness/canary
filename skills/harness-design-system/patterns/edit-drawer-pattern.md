Page-level patterns compose existing components. They add no new components and no new
tokens. Every name below is a real export from `@harnessio/ui/components`; run `node <skill folder>/scripts/describe-component.mjs <Export>` for its props (it reads the installed package types).

Labels, copy, routing, and data fetching are the consuming app's decision. This file fixes
structure and components, not wording.

# Create / edit drawer

**Contents**

- [Anatomy](#anatomy)
- [Fields](#fields)
- [Form state](#form-state)
- [Submitting](#submitting)
- [Example](#example)
- [Do's and Don'ts](#dos-and-donts)
- [Accessibility](#accessibility)
- [Known gaps](#known-gaps)

**Use when:** the user creates or edits one entity from a list without leaving the page.

**Do not use when:** the user confirms something short or fills a single field (use a `Dialog`),
the flow has several steps (use a full page), or the action is a delete (use the
[destructive-confirm-pattern](./destructive-confirm-pattern.md)).

## Anatomy

The drawer always has these five parts, in this order. A file that builds `Drawer.Root` must
also build `Drawer.Content`, `Drawer.Header`, `Drawer.Body` and `Drawer.Footer`. Contract details
are in `describe-component.mjs Drawer.Content` (and the other parts) and `drawer/references/pattern.md`.

1. `Drawer.Root` — controlled with `open` and `onOpenChange`. Opens from the right by default;
   do not change `direction` for a form drawer.
2. `Drawer.Content` — set `size`. Use `sm` (the default) or `md` for a form; `lg` and above
   only when the body holds a table or side-by-side content.
3. `Drawer.Header` — pass `title` (and `description` when it helps). The header renders its
   own close button; do not add another.
4. `Drawer.Body` — scrolls by default. Holds the form: `FormWrapper` (spread the
   `useForm()` return) around `Layout.Vertical gap="lg"` of `FormInput.*` fields.
5. `Drawer.Footer` — `ButtonLayout` holding the actions. One `Button variant="primary"`
   submits; it shows `loading` while the request is in flight. Whether a secondary
   cancel button appears is the app's convention; the header close button already
   dismisses the drawer.

## Fields

Use the `FormInput` wrappers so labels, errors, and required markers come from the form state:
`FormInput.Text`, `FormInput.Textarea`, `FormInput.Select`, `FormInput.MultiSelect`,
`FormInput.Checkbox`, `FormInput.Radio`, `FormInput.Number`. Each takes `name` and `label`. Mark
fields that may be left empty with `optional`; required-ness and validation messages come from
the form's schema (zod or yup resolver), not from the HTML `required` attribute.

## Form state

The exception to "every name is an export of `@harnessio/ui/components`". `useForm` comes from
`react-hook-form`, `zodResolver` from `@hookform/resolvers/zod`, and `z` from `zod`.
`@harnessio/ui` depends on these but does not re-export them, so the app installs them itself:
`react-hook-form` 7, `@hookform/resolvers` 5, `zod` 4, the majors `@harnessio/ui` uses. If they
are not installed, say so rather than writing a validator by hand.

## Submitting

The footer sits outside the `<form>` element. Either give the form an `id` and set
`type="submit" form={id}` on the primary button, or call `handleSubmit(onSubmit)` from the
button's `onClick`.

## Example

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, ButtonLayout, Drawer, FormInput, FormWrapper, Layout } from '@harnessio/ui/components'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  environments: z.array(z.string())
})

const formMethods = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
const { isSubmitting } = formMethods.formState

<Drawer.Root open={open} onOpenChange={setOpen}>
  <Drawer.Content size="md">
    <Drawer.Header title="Create flag set" description="Group flags to target them together." />
    <Drawer.Body>
      <FormWrapper {...formMethods} id="create-flag-set" onSubmit={formMethods.handleSubmit(onSubmit)}>
        <Layout.Vertical gap="lg">
          <FormInput.Text name="name" label="Name" />
          <FormInput.Textarea name="description" label="Description" optional />
          <FormInput.MultiSelect name="environments" label="Environments" options={environmentOptions} />
        </Layout.Vertical>
      </FormWrapper>
    </Drawer.Body>
    <Drawer.Footer>
      <ButtonLayout>
        <Button variant="primary" type="submit" form="create-flag-set" loading={isSubmitting}>
          Create
        </Button>
      </ButtonLayout>
    </Drawer.Footer>
  </Drawer.Content>
</Drawer.Root>
```

## Do's and Don'ts

### ✅ Do

- Build all of `Drawer.Root`, `Drawer.Content`, `Drawer.Header`, `Drawer.Body` and
  `Drawer.Footer` whenever you build one.
- Use `size` `sm` or `md` for a form.
- Use the `FormInput` wrappers so labels, errors and required markers come from the form state.
- Mark fields that may be left empty with `optional`.
- Show `loading` on the primary button while the request is in flight.
- Say so when `react-hook-form`, `@hookform/resolvers` or `zod` is not installed.

### ❌ Don't

- Don't change `direction` for a form drawer.
- Don't add a second close button. The header renders one.
- Don't use `lg` or larger unless the body holds a table or side-by-side content.
- Don't hand-build a label and an input from primitives.
- Don't use the HTML `required` attribute. Required-ness comes from the schema.
- Don't write a validator by hand.

## Accessibility

- Labels, errors and required markers come from the `FormInput` wrappers and the form state, so
  every field has a label. Do not replace them with hand-built inputs.
- The header's own close button dismisses the drawer. Do not add another.
- Keyboard and focus behaviour of the drawer itself is owned by the Drawer component.

## Known gaps

- **Cancel button.** Whether a secondary cancel button appears is the app's convention.
- **Accessibility is not verified here.** Drawer focus handling and error announcement are not
  checked by this pattern. Test them in your page.
- Loading: not defined by this pattern beyond the primary button's `loading`.
- Empty: not applicable.

Inherits everything in [rules.md](../rules.md).
