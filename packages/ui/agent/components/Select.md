# Select

Package: @harnessio/ui@1.3.30. Generated from canonical documentation.

Select component for choosing a single option from a list

Import from `@harnessio/ui/components`. Read [setup](../setup.md) first.

The `Select` component provides a dropdown interface for selecting a single value from a list of options. It supports both controlled and uncontrolled modes, clearable selections, async loading states, search functionality, and integrates seamlessly with form validation.

```tsx
() => {
  const [value, setValue] = React.useState('banana');

  return (
    <Select
      options={[
        { label: 'Apple', value: 'apple' },
        { label: 'Banana', value: 'banana' },
        { label: 'Orange', value: 'orange' },
        { label: 'Strawberry', value: 'strawberry' },
      ]}
      value={value}
      onChange={setValue}
      placeholder="Select a fruit"
    />
  );

}
```

## Usage

```typescript jsx
import { Select } from "@harnessio/ui/components";

//...

return (
  <Select
    options={[
      { label: "One", value: "one" },
      { label: "Two", value: "two" },
      { label: "Three", value: "three" },
      { label: "Four", value: "four", disabled: true },
    ]}
    defaultValue="three"
    onChange={(value) => console.log(value)}
  />
)
```

## Clearable Selection

Set `clearable` to show a clear button when a value is selected. Clearing the field resets the value to `undefined`, calls `onChange(undefined)`, and invokes `onClear` when provided.

```tsx
() => {
  const [value, setValue] = React.useState('banana');

  return (
    <Select
      label="Clearable fruit selector"
      options={[
        { label: 'Apple', value: 'apple' },
        { label: 'Banana', value: 'banana' },
        { label: 'Orange', value: 'orange' },
        { label: 'Strawberry', value: 'strawberry' },
      ]}
      value={value}
      onChange={setValue}
      onClear={() => console.log('Selection cleared')}
      clearable
      placeholder="Select a fruit"
    />
  );

}
```

## Suffix Example

The `Select` component can be customized with a suffix element that appears on the right side of the input.

```tsx
() => {
  const [value, setValue] = React.useState();

  return (
    <div className="grid gap-cn-md">
      <Select
        options={[
          { label: 'Option 1', value: '1' },
          { label: 'Option 2', value: '2' },
          { label: 'Option 3', value: '3' },
        ]}
        value={value}
        onChange={setValue}
        suffix={<Button
          onClick={() => alert('Suffix clicked.')}
          variant="ghost"
          size="sm"
          iconOnly
          className="size-full"
        >
          <IconV2 name="git-fork" size="xs" />
        </Button>}
        placeholder="With custom suffix"
      />
    </div>
  );

}
```

## Form Integration

The `Select` component integrates seamlessly with form elements like labels, captions, and validation messages.

```tsx
() => {
  const [country, setCountry] = React.useState()
  const [priority, setPriority] = React.useState()
  const [environment, setEnvironment] = React.useState('dev')

  return (
    <div className="grid gap-cn-md">
      <Select
        label="Choose your country"
        options={[
          { label: 'United States', value: 'us' },
          { label: 'United Kingdom', value: 'uk' },
          { label: 'Canada', value: 'ca' },
          { label: 'Australia', value: 'au' },
        ]}
        value={country}
        onChange={setCountry}
        caption="Select your country of residence"
        optional
        contentWidth='triggerWidth'
      />

      <Select
        label="Priority Level"
        options={[
          { label: 'Low', value: 'low' },
          { label: 'Medium', value: 'medium' },
          { label: 'High', value: 'high' },
          { label: 'Critical', value: 'critical' },
        ]}
        value={priority}
        onChange={setPriority}
        error="Please select a priority level"
        contentWidth='triggerWidth'
      />

      <Select
        label="Environment"
        options={[
          { label: 'Development', value: 'dev' },
          { label: 'Staging', value: 'staging' },
          { label: 'Production', value: 'prod' },
        ]}
        value={environment}
        onChange={setEnvironment}
        warning="Changing this will affect all deployments"
        contentWidth='triggerWidth'
      />
    </div>
  )

}
```

## Search Functionality

Enable client-side search filtering to help users find options quickly in large or structured lists.

```tsx
() => {
  const [value, setValue] = React.useState()
  const [customSearchValue, setCustomSearchValue] = React.useState()

  const groupedOptions = [
    {
      label: 'Fruits',
      options: [
        { label: 'Apple', value: 'apple' },
        { label: 'Apricot', value: 'apricot' },
        { label: 'Avocado', value: 'avocado' },
        { label: 'Banana', value: 'banana' },
        { label: 'Blackberry', value: 'blackberry' },
        '-',
        { label: 'Blueberry', value: 'blueberry' },
        { label: 'Cherry', value: 'cherry' },
        { label: 'Grape', value: 'grape' },
        { label: 'Kiwi', value: 'kiwi' },
        { label: 'Mango', value: 'mango' },
        '-',
        { label: 'Orange', value: 'orange' },
        { label: 'Peach', value: 'peach' },
        { label: 'Pear', value: 'pear' },
        { label: 'Pineapple', value: 'pineapple' },
        { label: 'Plum', value: 'plum' },
        '-',
        { label: 'Raspberry', value: 'raspberry' },
        { label: 'Strawberry', value: 'strawberry' },
        { label: 'Watermelon', value: 'watermelon' },
      ]
    },
    '-',
    {
      label: 'Vegetables',
      options: [
        { label: 'Artichoke', value: 'artichoke' },
        { label: 'Asparagus', value: 'asparagus' },
        { label: 'Broccoli', value: 'broccoli' },
        { label: 'Carrot', value: 'carrot' },
        { label: 'Cauliflower', value: 'cauliflower' },
        '-',
        { label: 'Celery', value: 'celery' },
        { label: 'Corn', value: 'corn' },
        { label: 'Cucumber', value: 'cucumber' },
        { label: 'Eggplant', value: 'eggplant' },
        { label: 'Lettuce', value: 'lettuce' },
        '-',
        { label: 'Mushroom', value: 'mushroom' },
        { label: 'Onion', value: 'onion' },
        { label: 'Pea', value: 'pea' },
        { label: 'Potato', value: 'potato' },
        '-',
        { label: 'Spinach', value: 'spinach' },
        { label: 'Tomato', value: 'tomato' },
        { label: 'Zucchini', value: 'zucchini' },
      ]
    }
  ]

  const users = [
    { label: 'John Doe', value: 'john', email: 'john@example.com' },
    { label: 'Jane Smith', value: 'jane', email: 'jane@example.com' },
    { label: 'Bob Johnson', value: 'bob', email: 'bob@example.com' },
    { label: 'Alice Brown', value: 'alice', email: 'alice@example.com' },
    { label: 'Charlie White', value: 'charlie', email: 'charlie@example.com' },
    { label: 'Eve Black', value: 'eve', email: 'eve@example.com' },
  ]

  return (
    <div className="grid gap-cn-md">
      <Select
        options={groupedOptions}
        value={value}
        onChange={setValue}
        allowSearch
        placeholder="Search items..."
        label="Grouped and searchable"
      />

      <Select
        options={users}
        value={customSearchValue}
        onChange={setCustomSearchValue}
        allowSearch
        onSearch={(query) => {
          return users.filter(user =>
            user.label.toLowerCase().includes(query.toLowerCase()) ||
            user.email.toLowerCase().includes(query.toLowerCase())
          )
        }}
        placeholder="Search by name or email"
        label="Custom search function"
        caption="Try searching for '@example.com'"
      />
    </div>
  )

}
```

## Async Loading

Options can be loaded asynchronously by passing a function that returns a Promise.

```tsx
() => {
  const [value, setValue] = React.useState()
  const [asyncValue, setAsyncValue] = React.useState()

  // Simulate API call
  const fetchOptions = async () => {
    await new Promise(resolve => setTimeout(resolve, 2000))
    return [
      { label: 'Option from API 1', value: 'api1' },
      { label: 'Option from API 2', value: 'api2' },
      { label: 'Option from API 3', value: 'api3' },
      { label: 'Option from API 4', value: 'api4' },
    ]
  }

  return (
    <div className="grid gap-cn-md">
      <Select
        label="Async options"
        options={fetchOptions}
        value={value}
        onChange={setValue}
        placeholder="Loading options..."
      />

      <Select
        label="With default value"
        options={async () => {
          await new Promise(resolve => setTimeout(resolve, 1500))
          return [
            { label: 'Async Option A', value: 'a' },
            { label: 'Async Option B', value: 'b' },
            { label: 'Async Option C', value: 'c' },
          ]
        }}
        defaultValue="b"
        caption="Options are loaded asynchronously"
      />
    </div>
  )

}
```

## Disabled States

Both the entire select and individual options can be disabled.

```tsx
() => {
  const [value1, setValue1] = React.useState()
  const [value2, setValue2] = React.useState('available')

  return (
    <div className="grid gap-cn-md">
      <Select
        label="Disabled select"
        options={[
          { label: 'Option 1', value: '1' },
          { label: 'Option 2', value: '2' },
          { label: 'Option 3', value: '3' },
        ]}
        disabled
        placeholder="This select is disabled"
      />

      <Select
        label="With disabled options"
        options={[
          { label: 'Available', value: 'available' },
          { label: 'Unavailable', value: 'unavailable', disabled: true },
          { label: 'Coming Soon', value: 'coming-soon', disabled: true },
          { label: 'Beta', value: 'beta' },
        ]}
        value={value2}
        onChange={setValue2}
        caption="Some options are disabled"
      />
    </div>
  )

}
```

## On Open Callback

The `onOpen` callback is triggered when the dropdown menu opens. This is useful for lazy loading data, logging analytics, or triggering side effects when users interact with the select.

```tsx
() => {
  const [value, setValue] = React.useState()
  const [openCount, setOpenCount] = React.useState(0)
  const [options, setOptions] = React.useState([
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
    { label: 'Orange', value: 'orange' },
  ])

  const handleOpen = () => {
    setOpenCount(prev => prev + 1)
    console.log('Select dropdown opened')

    // Example: Fetch fresh data when dropdown opens
    // fetchLatestOptions().then(setOptions)
  }

  return (
    <div className="grid gap-cn-md">
      <Select
        label="Fruit selector"
        options={options}
        value={value}
        onChange={setValue}
        onOpen={handleOpen}
        placeholder="Select a fruit"
        caption={`Dropdown opened ${openCount} time(s)`}
      />
    </div>
  )

}
```

## Loading States

The Select component provides clear loading indicators for different scenarios.

```tsx
() => {
  return (
    <div className="grid gap-cn-md">
      <Select
        label="Initial loading"
        options={[]}
        isLoading={true}
        placeholder="Loading options..."
      />

      <Select
        label="Loading more items"
        options={[
          { label: 'Item 1', value: '1' },
          { label: 'Item 2', value: '2' },
          { label: 'Item 3', value: '3' },
        ]}
        isLoading={true}
        placeholder="Select an item"
        caption="Scroll to see loading indicator"
      />
    </div>
  )

}
```

## Complex Option Labels

Options can have ReactNode labels for rich content display.

```tsx
() => {
  const [value, setValue] = React.useState()

  const options = [
    {
      label: (
        <div className="flex items-center gap-cn-xs">
          <IconV2 name="git-branch" />
          <span className="font-medium">main</span>
          <span className="text-cn-size-1 text-cn-3">default</span>
        </div>
      ),
      value: 'main'
    },
    {
      label: (
        <div className="flex items-center gap-cn-xs">
          <IconV2 name="git-branch" />
          <span>feature/new-select</span>
        </div>
      ),
      value: 'feature/new-select'
    },
    {
      label: (
        <div className="flex items-center gap-cn-xs">
          <IconV2 name="git-branch" />
          <span>hotfix/critical-bug</span>
        </div>
      ),
      value: 'hotfix/critical-bug'
    },
  ]

  return (
    <Select
      label="Select branch"
      options={options}
      value={value}
      onChange={setValue}
      placeholder="Choose a branch"
    />
  )

}
```

## Custom Option Renderer

Customize how individual options are rendered using the `optionRenderer` prop. This allows advanced layouts or UI elements for each option.

```tsx
() => {
  const [value, setValue] = React.useState();

  const users = [
    {
      value: 'alice',
      label: 'Alice Brown',
      email: 'alice@example.com',
      avatar: '/avatar.png'
    },
    {
      value: 'bob',
      label: 'Bob Johnson',
      email: 'bob@example.com',
      avatar: '/avatar.png'
    }
  ];

  return (
    <Select
      label="Invite a user"
      value={value}
      onChange={setValue}
      options={users}
      optionRenderer={(option) => (
        <DropdownMenu.AvatarItem
          key={option.value}
          title={option.label}
          onSelect={() => setValue(option.value)}
          name={option.label}
          description={users.find(u => u.value === option.value)?.email}
          src={users.find(u => u.value === option.value)?.avatar}
        />
      )}
      placeholder="Select a user"
      allowSearch
    />
  );

}
```

## Grouped Options and Separators

```tsx
() => {
  const [value, setValue] = React.useState()

  return (
    <Select
      label="Grouped options"
      options={[
        {
          label: 'Fruits',
          options: [
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            '-',
            { label: 'Orange', value: 'orange' },
          ]
        },
        '-',
        {
          label: 'Vegetables',
          options: [
            { label: 'Carrot', value: 'carrot' },
            { label: 'Lettuce', value: 'lettuce' },
          ]
        }
      ]}
      value={value}
      onChange={setValue}
      placeholder="Select an item"
    />
  )

}
```

## Header and Footer

```tsx
() => {
  const [value1, setValue1] = React.useState('banana');
  const [value2, setValue2] = React.useState('banana');

  return (
    <div className="grid gap-cn-md">
      <Select
        label="Without search"
        options={[
          { label: 'Apple', value: 'apple' },
          { label: 'Banana', value: 'banana' },
          { label: 'Orange', value: 'orange' },
          { label: 'Strawberry', value: 'strawberry' },
        ]}
        value={value1}
        onChange={setValue1}
        placeholder="Select a fruit"
        header={<Text>Select a fruit</Text>}
        footer={<Text>Footer content here</Text>}
      />

      <Select
        label="With search"
        options={[
          { label: 'Apple', value: 'apple' },
          { label: 'Banana', value: 'banana' },
          { label: 'Orange', value: 'orange' },
          { label: 'Strawberry', value: 'strawberry' },
        ]}
        value={value2}
        onChange={setValue2}
        placeholder="Select a fruit"
        allowSearch
        header={<Text className="mt-cn-xs">Select a fruit</Text>}
        footer={<Text>Footer content here</Text>}
      />
    </div>
  );

}
```

## Sizes

The `Select` component supports two sizes: `default` and `sm`. The default size is suitable for most use cases, while the `sm` size is useful for compact layouts.

```tsx
() => {
  const [value, setValue] = React.useState('banana');

  return (
    <div className="grid gap-cn-md">
      <div>
        <Text>Size sm:</Text>
        <Select
          options={[
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            { label: 'Orange', value: 'orange' },
            { label: 'Strawberry', value: 'strawberry' },
          ]}
          value={value}
          onChange={setValue}
          placeholder="Select a fruit"
          size="sm"
        />
      </div>

      <div>
        <Text>Size md:</Text>
        <Select
          options={[
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            { label: 'Orange', value: 'orange' },
            { label: 'Strawberry', value: 'strawberry' },
          ]}
          value={value}
          onChange={setValue}
          placeholder="Select a fruit"
          size="md"
        />
      </div>
    </div>
  );

}
```

## With Tooltip

`tooltipContent` is used to display the content of the tooltip. `tooltipProps` is used to pass additional props to the tooltip.

```tsx
() => {
  const [value, setValue] = React.useState('banana');

  return (
    <Layout.Vertical gap="xl" className="min-w-[400px]">
      <Select
        label="Tooltip Input"
        placeholder="Enter the value"
        tooltipContent="This is a tooltip"
        tooltipProps={{
          disabled: false,
        }}
        options={[
          { label: 'Apple', value: 'apple' },
          { label: 'Banana', value: 'banana' },
          { label: 'Orange', value: 'orange' },
          { label: 'Strawberry', value: 'strawberry' },
        ]}
      />
    </Layout.Vertical>
  );

}
```

## Orientation

The `Select` component accepts an optional `orientation` prop, which defines the layout direction of the input and its label.
Available options are `horizontal` and `vertical` (default).

```tsx
() => {
  const [value, setValue] = React.useState('banana');

  return (
    <Layout.Vertical gap="xl" className="min-w-[400px]">
      <Select
        label="Vertical"
          options={[
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            { label: 'Orange', value: 'orange' },
            { label: 'Strawberry', value: 'strawberry' },
          ]}
          value={value}
          onChange={setValue}
          placeholder="Select a fruit"
          size="sm"
          caption="Caption text"
        />
        <Select
          label="Horizontal"
          options={[
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            { label: 'Orange', value: 'orange' },
            { label: 'Strawberry', value: 'strawberry' },
          ]}
          value={value}
          onChange={setValue}
          placeholder="Select a fruit"
          size="sm"
          caption="Caption text"
          orientation="horizontal"
        />
    </div>
  );

}
```

## API Reference

### `Select`

The `Select` component is the main component for creating dropdown selections.

```typescript jsx
<Select
  options={options}         // Array of options or async function
  value={value}             // [OPTIONAL] controlled value
  defaultValue              // [OPTIONAL] default value for uncontrolled mode
  onChange={onChange}       // [OPTIONAL] change handler
  clearable                 // [OPTIONAL] show clear button when selected
  onClear={onClear}         // [OPTIONAL] callback when selection is cleared
  onOpen={onOpen}           // [OPTIONAL] callback when dropdown opens
  disabled                  // [OPTIONAL] disable the select
  onScrollEnd={onScroll}    // [OPTIONAL] infinite scroll callback
  placeholder="Select..."   // [OPTIONAL] placeholder text
  isLoading                 // [OPTIONAL] loading state
  allowSearch               // [OPTIONAL] enable search
  onSearch={customSearch}   // [OPTIONAL] custom search function
  optionRenderer={renderer} // [OPTIONAL] custom option renderer

  // Form integration props
  id="my-select"            // [OPTIONAL] HTML id
  label="Label"             // [OPTIONAL] form label
  error="Error message"     // [OPTIONAL] error message
  warning="Warning"         // [OPTIONAL] warning message
  caption="Help text"       // [OPTIONAL] caption text
  optional                  // [OPTIONAL] mark as optional
  theme="default"           // [OPTIONAL] theme variant
  className="custom-class"  // [OPTIONAL] custom className
/>
```

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| options | SelectOption&lt;T&gt;[] &#124; () =&gt; Promise&lt;SelectOption&lt;T&gt;[]&gt; | true |  | Flat or grouped array of selectable items, including optional separators. Can be async. |
| value | T | false |  | Currently selected value (controlled mode). |
| defaultValue | T | false |  | Default selected value (uncontrolled mode). |
| onChange | (value: T &#124; undefined) =&gt; void | false |  | Callback fired when selection changes. Receives undefined when a clearable selection is cleared. |
| clearable | boolean | false | false | Shows a clear button when a value is selected, allowing the selection to be reset. |
| onClear | () =&gt; void | false |  | Callback fired when the selected value is cleared. |
| onOpen | () =&gt; void | false |  | Callback fired when the dropdown opens. Useful for lazy loading data or tracking user interactions. |
| tooltipContent | Exclude&lt;ReactNode, boolean &#124; null &#124; undefined&gt; | false |  | Content to display in the label tooltip. |
| tooltipProps | IconWithTooltipProps | false |  | Additional props for configuring the tooltip. |
| onSelectedChange | (event: ChangeEvent&lt;HTMLInputElement&gt;) =&gt; void | false |  | Callback fired when the selected option changes (useful for controlled components). |
| disabled | boolean | false | false | Disable the entire select. |
| onScrollEnd | () =&gt; void | false |  | Callback fired when user scrolls near the bottom of options list. |
| size | 'sm' &#124; 'md' | false | 'md' | Size of the select input. |
| placeholder | string | false | 'Select an option' | Placeholder text when no option is selected. |
| isLoading | boolean | false | false | Show loading indicator. |
| id | string | false | Auto-generated | HTML id attribute for the select trigger. |
| name | string | false |  | HTML name attribute for form submission. |
| label | string | false |  | Label text displayed above the select. |
| suffix | ReactNode | false |  | Custom element to display on the right side of the select input. |
| theme | 'default' &#124; 'danger' &#124; 'warning' | false | 'default' | Visual theme variant. |
| caption | string | false |  | Helper text displayed below the select. |
| error | string | false |  | Error message (sets theme to 'danger'). |
| warning | string | false |  | Warning message (sets theme to 'warning'). |
| optional | boolean | false | false | Shows '(optional)' next to the label. |
| allowSearch | boolean | false | false | Enable client-side search filtering. |
| onSearch | (query: string) =&gt; SelectOption&lt;T&gt;[] | false | Filters by label containing query | Custom search filter function. |
| searchValue | string | false |  | Controlled search input value. |
| optionRenderer | (option: ValueOption&lt;T&gt;) =&gt; SelectItemType | false |  | Function to render custom SelectItemType for each value option. |
| header | ReactNode | false |  | Custom header content for the dropdown. |
| footer | ReactNode | false |  | Custom footer content for the dropdown. |
| contentWidth | 'triggerWidth' &#124; 'auto' | false | 'auto' | Width of the dropdown content. Can be 'triggerWidth' or 'auto'. If 'auto', it will take the full width of the parent container. |
| rootClassName | string | false |  | Custom class name for the root container. |
| triggerClassName | string | false |  | Custom class name for the trigger button. |
| contentClassName | string | false | '' | Custom class name for the dropdown content container. This can be used to apply custom styles to the dropdown content, such as setting a custom maximum width. |
| orientation | 'vertical' &#124; 'horizontal' | false | 'vertical' | Defines the layout direction of the select and its label. |

### `SelectOption`

The `SelectOption` interface defines the shape of each option in the select dropdown.

```typescript
type SelectOption<T = string> =
  | {
      label: string | ReactNode;
      value: T;
      disabled?: boolean;
    }
  | {
      label: string;
      options: Array<
        | {
            label: string | ReactNode;
            value: T;
            disabled?: boolean;
          }
        | "-"
      >;
    }
  | "-";
```

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| label | string &#124; ReactNode | true |  | Display text or custom ReactNode for the option. |
| value | T | true |  | Value that will be passed to onChange when selected. |
| disabled | boolean | false | false | Disable this specific option. |

> **Note**
>
> Only unique props are documented here. Common input props like `label`,
>   `placeholder`, `caption`, `error` etc. follow the same patterns as other form
>   components.

## Behavior

- When `options` is a promise-returning function, the component shows a loading spinner while fetching
- The dropdown shows a loading spinner at the bottom when `isLoading` is true and there are existing options (for infinite scroll)
- Search input appears at the top of the dropdown when `allowSearch` is true
- The default search implementation filters options by checking if the label contains the query (case-insensitive)
- Search query is cleared when the dropdown closes or an option is selected
- When `clearable` is true, selected values can be reset to `undefined`
- Form validation states (`error`, `warning`) automatically set the appropriate theme
- The component supports generic types for option values, not limited to strings
- If optionRenderer is provided, it overrides the default option rendering logic. This can be used to inject custom components such as avatars, icons, or descriptions for each option.

## Accessibility

- The Select component uses semantic HTML with proper ARIA attributes
- Keyboard navigation is fully supported (Arrow keys, Enter, Escape)
- Screen readers announce the selected value and available options
- The trigger button is properly labeled when used with the `label` prop
- Focus management follows WCAG guidelines
- Search input receives focus automatically when the dropdown opens with search enabled

## Package verification scope

[Standalone starter example](../examples/Select.tsx). Export includes 16 live-example snippets and 38 documented prop rows from this page. Exported snippets retain the documentation site's shared scope; they are not all standalone or type-checked. The packaged starter is selected from the introductory section. Consult installed dist/components.d.ts for the complete contract; export does not certify documentation accuracy or runtime behavior.

Source: apps/portal/src/content/docs/components/form/select.mdx
