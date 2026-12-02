# Button

Package: @harnessio/ui@1.3.30. Generated from canonical documentation.

Interactive button component for user actions

Import from `@harnessio/ui/components`. Read [setup](../setup.md) first.

The `Button` component allows users to trigger actions, submit forms, and navigate through the application. The button component supports various combinations of variants, themes, sizes, and states.

## Default Button

The default button with no specified variant or theme.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button>Default Button</Button>
</div>
```

## Primary Button

Primary buttons are the most prominent buttons in the interface.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button variant="primary" theme="default">Primary Button</Button>

<hr />

<h4>Primary Button with Themes</h4>

<div className="flex gap-cn-sm">
<Button variant="primary" theme="default">
  Default
</Button>
<Button variant="primary" theme="success">
  Success
</Button>
<Button variant="primary" theme="danger">
  Danger
</Button>
</div>

<hr />

<h4>Primary Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="primary">Medium</Button>
<Button variant="primary" size="sm">
  Small
</Button>
<Button variant="primary" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>Primary Button with States</h4>

<div className="flex flex-col gap-cn-sm">
<div className="flex gap-cn-sm">
  <Button variant="primary" disabled>
    Default Disabled
  </Button>
  <Button variant="primary" theme="success" disabled>
    Success Disabled
  </Button>
  <Button variant="primary" theme="danger" disabled>
    Danger Disabled
  </Button>
</div>
<div className="flex gap-cn-sm">
  <Button variant="primary" loading>
    Loading
  </Button>
</div>
</div>
</div>
```

## Secondary Button

Secondary buttons are less prominent than primary buttons.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button variant="secondary" theme="default">Secondary Button</Button>

<hr />

<h4>Secondary Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="secondary">Medium</Button>
<Button variant="secondary" size="sm">
  Small
</Button>
<Button variant="secondary" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>Secondary Button with States</h4>

<div className="flex flex-col gap-cn-sm">
<div className="flex gap-cn-sm">
  <Button variant="secondary" disabled>
    Default Disabled
  </Button>
  <Button variant="secondary" loading>
    Loading
  </Button>
</div>
</div>
</div>
```

## Secondary Button with Themes

Secondary buttons can be styled with different themes for various contexts.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<div className="flex gap-cn-sm items-center">
  <Button variant="secondary" theme="default">Secondary Default</Button>
  <Button variant="secondary" theme="success">Secondary Success</Button>
  <Button variant="secondary" theme="danger">Secondary Danger</Button>
</div>

<hr />

<h4>Secondary Button Themes with Sizes</h4>

<div className="flex flex-col gap-cn-md">
<div className="flex gap-cn-sm items-end">
  <Button variant="secondary" theme="success">
    Medium
  </Button>
  <Button variant="secondary" theme="success" size="sm">
    Small
  </Button>
  <Button variant="secondary" theme="success" size="xs">
    Extra Small
  </Button>
</div>

<div className="flex gap-cn-sm items-end">
  <Button variant="secondary" theme="danger">
    Medium
  </Button>
  <Button variant="secondary" theme="danger" size="sm">
    Small
  </Button>
  <Button variant="secondary" theme="danger" size="xs">
    Extra Small
  </Button>
</div>
</div>

<hr />

<h4>Secondary Button Themes with States</h4>

<div className="flex flex-col gap-cn-sm">
<div className="flex gap-cn-sm">
  <Button variant="secondary" theme="success" disabled>
    Success Disabled
  </Button>
  <Button variant="secondary" theme="success" loading>
    Success Loading
  </Button>
</div>

<div className="flex gap-cn-sm">
  <Button variant="secondary" theme="danger" disabled>
    Danger Disabled
  </Button>
  <Button variant="secondary" theme="danger" loading>
    Danger Loading
  </Button>
</div>
</div>
</div>
```

## Outline Button

Outline buttons have a transparent background with a visible border.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button variant="outline" theme="default">Outline Button</Button>

<hr />

<h4>Outline Button with Themes</h4>

<div className="flex gap-cn-sm">
<Button variant="outline" theme="default">
  Default
</Button>
<Button variant="outline" theme="success">
  Success
</Button>
<Button variant="outline" theme="danger">
  Danger
</Button>
</div>

<hr />

<h4>Outline Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="outline">Medium</Button>
<Button variant="outline" size="sm">
  Small
</Button>
<Button variant="outline" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>Outline Button with States</h4>

<div className="flex flex-col gap-cn-sm">
<div className="flex gap-cn-sm">
  <Button variant="outline" disabled>
    Default Disabled
  </Button>
  <Button variant="outline" theme="success" disabled>
    Success Disabled
  </Button>
  <Button variant="outline" theme="danger" disabled>
    Danger Disabled
  </Button>
</div>
<div className="flex gap-cn-sm">
  <Button variant="outline" loading>
    Loading
  </Button>
</div>
</div>
</div>
```

## Ghost Button

Ghost buttons are minimally styled and blend into the background when not interacted with.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<div>
  <Button variant="ghost">Ghost Button</Button>
</div>

<hr />

<h4>Ghost Button with Themes</h4>

<div className="flex gap-cn-sm">
<Button variant="ghost" theme="default">
  Default
</Button>
<Button variant="ghost" theme="success">
  Success
</Button>
<Button variant="ghost" theme="danger">
  Danger
</Button>
</div>

<hr />

<h4>Ghost Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="ghost">Medium</Button>
<Button variant="ghost" size="sm">
  Small
</Button>
<Button variant="ghost" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>Ghost Button with States</h4>

<div className="flex gap-cn-sm">
<Button variant="ghost" disabled>
  Disabled
</Button>
<Button variant="ghost" loading>
  Loading
</Button>
</div>
</div>
```

## AI Button

AI variant buttons are used specifically for AI-related actions.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button variant="ai">AI Button</Button>

<hr />

<h4>AI Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="ai">Medium</Button>
<Button variant="ai" size="sm">
  Small
</Button>
<Button variant="ai" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>AI Button with States</h4>

<div className="flex gap-cn-sm">
<Button variant="ai" disabled>
  Disabled
</Button>
<Button variant="ai" loading>
  Loading
</Button>
</div>
</div>
```

## Link Button

Link buttons appear as text links and don't accept theme props.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button variant="link">Link Button</Button>

<hr />

<h4>Link Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="link">Medium</Button>
<Button variant="link" size="sm">
  Small
</Button>
<Button variant="link" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>Link Button with States</h4>

<div className="flex gap-cn-sm">
<Button variant="link" disabled>
  Disabled
</Button>
<Button variant="link" loading>
  Loading
</Button>
</div>
</div>
```

## Transparent Button

Transparent buttons have no background or border and don't accept theme props.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<Button variant="transparent">Transparent Button</Button>

<hr />

<h4>Transparent Button with Sizes</h4>

<div className="flex gap-cn-sm items-end">
<Button variant="transparent">Medium</Button>
<Button variant="transparent" size="sm">
  Small
</Button>
<Button variant="transparent" size="xs">
  Extra Small
</Button>
</div>

<hr />

<h4>Transparent Button with States</h4>

<div className="flex gap-cn-sm">
<Button variant="transparent" disabled>
  Disabled
</Button>
<Button variant="transparent" loading>
  Loading
</Button>
</div>
</div>
```

## Promise callback

When the `onClick` prop returns a promise, the button automatically shows a loading state until the promise resolves or rejects.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<h4>Promise-based onClick Handlers</h4>

<div className="flex gap-cn-sm">
<Button
  onClick={async () => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log("API call completed");
  }}
>
  Save Data (2s)
</Button>

<Button
variant="secondary"
onClick={() => {
  // Return a promise directly
  return fetch("/api/endpoint")
    .then((response) => response.json())
    .then((data) => console.log("Data:", data))
    .catch((error) => console.error("Error:", error));
}}
>
Fetch Data
</Button>

<Button
  variant="outline"
  onClick={() => {
    // Promise that might reject
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        Math.random() > 0.5 ? resolve("Success!") : reject("Failed!");
      }, 1500);
    });
  }}
>
  Random Result (1.5s)
</Button>
</div>

<hr />

<h4>Combined with Manual Loading State</h4>

<div className="flex gap-cn-sm">
<Button 
  loading={true}
  onClick={async () => {
    await new Promise(resolve => setTimeout(resolve, 1000))
  }}
>
  Always Loading
</Button>

<Button 
  iconOnly
  variant="ai"
  tooltipProps={{ content: "Ask AI" }}
  onClick={async () => {
    await new Promise(resolve => setTimeout(resolve, 1000))
  }}
>
  <IconV2 name="ai-solid" skipSize />
</Button>
</div>
</div>
```

## Additional Features

When the `iconOnly` prop is used, you must also provide `tooltipProps` to display content in the tooltip.

If you need to skip showing the tooltip, you should set `ignoreIconOnlyTooltip`.

```tsx
<div className="flex flex-col items-start min-w-[600px] gap-cn-2xl">
<h4>Icon Only Buttons</h4>

<div className="flex gap-cn-sm">
<Button iconOnly tooltipProps={{ content: "Add" }}>
  <IconV2 name="plus" skipSize />
</Button>
<Button variant="secondary" size="sm" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="git-branch" skipSize />
</Button>
<Button variant="transparent" size="sm" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="xmark" skipSize />
</Button>
<Button variant="outline" size="xs" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="check" skipSize />
</Button>
<Button variant="outline" size="2xs" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="check" skipSize />
</Button>
<Button variant="outline" size="3xs" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="check" skipSize />
</Button>
<Button variant="outline" size="2xs" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="xmark" skipSize />
</Button>
<Button variant="outline" size="3xs" iconOnly ignoreIconOnlyTooltip>
  <IconV2 name="xmark" skipSize />
</Button>
</div>

<hr />

<h4>Rounded Buttons</h4>

<div className="flex gap-cn-sm">
<Button rounded>Rounded Button</Button>
<Button rounded variant="outline">
  Rounded Outline
</Button>
</div>
</div>
```

## Usage

```tsx
import { Button } from '@harnessio/ui/components'

// Default button
<Button>Default Button</Button>

// Primary button with themes
<Button variant="primary" theme="default">Primary Button</Button>
<Button variant="primary" theme="success">Success Button</Button>
<Button variant="primary" theme="danger">Danger Button</Button>

// Secondary button
<Button variant="secondary">Secondary Button</Button>

// Outline button with themes
<Button variant="outline">Outline Button</Button>
<Button variant="outline" theme="success">Success Outline</Button>
<Button variant="outline" theme="danger">Danger Outline</Button>

// Ghost button
<Button variant="ghost">Ghost Button</Button>

// AI button (a special variant for AI-related actions)
<Button variant="ai">AI Button</Button>

// Link button (note: doesn't accept theme prop)
<Button variant="link">Link Button</Button>

// Transparent button (note: doesn't accept theme prop)
<Button variant="transparent">Transparent Button</Button>

// Button sizes
<Button>Medium Size Button (default)</Button>
<Button size="sm">Small Button</Button>
<Button size="xs">Extra Small Button</Button>

// Rounded button
<Button rounded>Rounded Button</Button>

// Icon only button
<Button iconOnly tooltipProps={{ content: 'Add' }}>
  <IconV2 name="plus" />
</Button>

// Loading state
<Button loading>Loading Button</Button>

// Disabled state
<Button disabled>Disabled Button</Button>
```

## Type Constraints

The Button component implements a discriminated union pattern with conditional prop requirements:

- When variant is "ghost" or "link", no theme is allowed
- When variant is "ai", no theme is needed
- When variant is "solid", themes "success" and "danger" are not allowed

This ensures type safety and provides proper development-time feedback on invalid component usage.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| variant | 'primary' &#124; 'secondary' &#124; 'outline' &#124; 'ghost' &#124; 'link' &#124; 'transparent' | false | 'primary' | Visual style of the button. |
| type | 'button' &#124; 'submit' &#124; 'reset' | false | 'button' | Type of the button. |
| theme | 'default' &#124; 'success' &#124; 'danger' | false | 'default' | Color theme of the button. Note: not all variants support themes. |
| size | 'md' &#124; 'sm' &#124; 'xs' &#124; '2xs' &#124; '3xs' | false | 'md' | Size of the button. '2xs' and '3xs' set iconOnly props to true. |
| rounded | boolean | false | false | Applies rounded corners to the button. |
| iconOnly | boolean | false | false | Optimizes the button styling for displaying only an icon. |
| loading | boolean | false | false | Shows a loading spinner and disables the button. |
| disabled | boolean | false | false | Disables the button. |
| asChild | boolean | false | false | Passes the component styling to a child element. |
| className | string | false |  | Additional CSS class names. |
| children | ReactNode | true |  | Content to display inside the button. |
| tooltipProps | Pick&lt;TooltipProps, 'title' &#124; 'content' &#124; 'side'&gt; | false | undefined | If provided, wraps the Button in a tooltip with the specified properties. |
| ignoreIconOnlyTooltip | boolean | false | undefined | Allows skipping the required tooltipProps when using iconOnly. |

## Package verification scope

[Standalone starter example](../examples/Button.tsx). Export includes 11 live-example snippets and 13 documented prop rows from this page. Exported snippets retain the documentation site's shared scope; they are not all standalone or type-checked. The packaged starter is selected from the "Default Button" section. Consult installed dist/components.d.ts for the complete contract; export does not certify documentation accuracy or runtime behavior.

Source: apps/portal/src/content/docs/components/actions/button.mdx
