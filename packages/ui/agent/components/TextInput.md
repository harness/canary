# TextInput

Package: @harnessio/ui@1.3.30. Generated from canonical documentation.

TextInput component

Import from `@harnessio/ui/components`. Read [setup](../setup.md) first.

The `TextInput` component is used to handle user input, providing options for styling via themes and sizes.
Also offers options for adding icons, captions, custom content, and error text for the field.



```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
    <TextInput label="Text input label" placeholder="Enter the value" />
  </Layout.Vertical>
```

## Usage

```typescript jsx
import { TextInput } from '@harnessio/ui/components'

//...

return (
    <TextInput
    label="Success Input"
    id="someinput"
    value="input with value"
    placeholder="Enter the value"
    theme="success"
  />
)
```

## Disable

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput disabled placeholder="Username" label="Disabled Input" />
</Layout.Vertical>
```

## Read only

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput label="Text input label" placeholder="Enter the value" value="Value" readOnly />
</Layout.Vertical>
```

## Optional

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput label="Text input label" placeholder="Enter the value" value="Value" optional />
</Layout.Vertical>
```

## Theme

The `TextInput` component accepts a `theme` prop, which defines the visual state of the input: either `success`, `warning`, or `danger`.

When an error occurs, set `theme="danger"` and pass the error message to the `error` prop.

For warnings, set `theme="warning"` and provide the warning message via the `warning` prop.

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput
    label="Success Input"
    id="someinput"
    placeholder="Enter the value"
    theme="success"
    caption="Caption text"
  />
  <TextInput
    label="Input with Error"
    error="This field is required"
    theme="danger"
    caption="Caption text"
  />
  <TextInput
    label="Input with Warning"
    warning="Please double-check this field"
    theme="warning"
    caption="Caption text"
  />
</Layout.Vertical>
```

## Size

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput
    label="Medium Input"
    placeholder="Enter the value"
  />
  <TextInput
    size="sm"
    label="Small Input"
    placeholder="Enter the value"
  />
</Layout.Vertical>
```

The `TextInput` component accepts a `size` prop, which defines the overall size of the input field.
Available options are `md` (medium) and `sm` (small)

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput
    label="Medium Input"
    placeholder="Enter the value"
  />
  <TextInput
    size="sm"
    label="Small Input"
    placeholder="Enter the value"
  />
</Layout.Vertical>
```

## Prefix & suffix

The `TextInput` component supports `prefix` and `suffix` props, which allow adding content before or after the input field.

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
    <TextInput prefix="https://" suffix=".com" />

    <TextInput
      suffix={
        <Button variant="outline" iconOnly>
          <IconV2 name="nav-arrow-right" size="xs" />
        </Button>
      }
    />
  </Layout.Vertical>
```

## With Tooltip

`tooltipContent` is used to display the content of the tooltip. `tooltipProps` is used to pass additional props to the tooltip.

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
    <TextInput
      label="Tooltip Input"
      placeholder="Enter the value"
      tooltipContent="This is a tooltip"
      tooltipProps={{
        disabled: false,
      }}
    />
  </Layout.Vertical>
```

## Orientation

The `TextInput` component accepts an optional `orientation` prop, which defines the layout direction of the input and its label.
Available options are `horizontal` and `vertical` (default).

```tsx
<Layout.Vertical gap="xl" className="min-w-[400px]">
  <TextInput
    label="Vertical orientation"
    error="This field is required"
    theme="danger"
    caption="Caption text"
  />
  <TextInput
    label="Horizontal orientation"
    error="This field is required"
    theme="danger"
    caption="Caption text"
    orientation="horizontal"
  />
</Layout.Vertical>
```

## API Reference

```typescript
interface IconWithTooltipProps extends Omit<TooltipProps, "children"> {
  className?: string;
  /**
   * If disabled, the tooltip will not be shown
   */
  disabled?: boolean;
  iconProps?: IconPropsV2;
}
```

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| type | string | false | text | HTML input type, excludes 'number' and 'search'. |
| wrapperClassName | string | false |  | Additional CSS classes for the wrapper element. |
| label | string | false |  | Label text for the input field. |
| caption | string | false |  | Helper text displayed below the input. |
| error | string | false |  | Error message to display (will use danger theme and icon). |
| warning | string | false |  | Warning message to display (will use warning theme). |
| optional | boolean | false | false | When true, hides the required asterisk. This controls the label indicator, not validation or the input's required semantics. |
| id | string | false |  | Unique identifier for the input element (auto-generated if not provided). |
| disabled | boolean | false | false | Whether the input is disabled. |
| className | string | false |  | Additional CSS classes for the input element. |
| inputContainerClassName | string | false |  | Additional CSS classes for the input container. |
| theme | 'default' &#124; 'success' &#124; 'danger' &#124; 'warning' | false | 'default' | Theme styling for the input and caption (automatically set to danger for errors, warning for warnings). |
| size | 'md' &#124; 'sm' | false | 'md' | Size of the input field. |
| prefix | ReactNode | false |  | Content to display before the input field. |
| suffix | ReactNode | false |  | Content to display after the input field. |
| value | string | false |  | Controlled value for the input. |
| defaultValue | string | false |  | Default value for uncontrolled input. |
| onChange | React.ChangeEventHandler&lt;HTMLInputElement&gt; | false |  | Callback when value changes. |
| placeholder | string | false |  | Placeholder text for the input field. |
| readOnly | boolean | false | false | Whether the input is read-only. |
| tooltipContent | Exclude&lt;ReactNode, boolean &#124; null &#124; undefined&gt; | false |  | Content to display in the label tooltip. |
| tooltipProps | IconWithTooltipProps | false |  | Additional props for configuring the tooltip. |
| labelSuffix | ReactNode | false |  | Customized with a suffix element that appears on the right side of the label. |
| orientation | 'vertical' &#124; 'horizontal' | false | 'vertical' | Defines the layout direction of the input and its label. |

## Package verification scope

[Standalone starter example](../examples/TextInput.tsx). Export includes 10 live-example snippets and 24 documented prop rows from this page. Exported snippets retain the documentation site's shared scope; they are not all standalone or type-checked. The packaged starter is selected from the introductory section. Consult installed dist/components.d.ts for the complete contract; export does not certify documentation accuracy or runtime behavior.

Source: apps/portal/src/content/docs/components/form/text-input.mdx
