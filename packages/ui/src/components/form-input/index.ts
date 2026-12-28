import { ForwardedRef, ReactElement } from 'react'

import { Checkbox } from '../checkbox'
import { Select, SelectProps } from '../form-primitives/select'
import { Textarea } from '../form-primitives/textarea'
import { NumberInput } from '../inputs/number-input'
import { TextInput } from '../inputs/text-input'
import { MultiSelect } from '../multi-select'
import { Radio } from '../radio'
import { TimeInput } from '../time-input'
import { withForm, WithFormProps } from './components/form-hoc'

const FormInput = {
  Text: withForm(TextInput),
  Textarea: withForm(Textarea),
  Number: withForm(NumberInput),
  Time: withForm(TimeInput),
  Radio: withForm(Radio.Root, ({ field }) => ({
    onValueChange: field.onChange
  })),
  Checkbox: withForm(Checkbox, ({ field }) => ({
    checked: field.value,
    onCheckedChange: field.onChange
  })),
  /**
   * Unlike other inputs, Select component's internal state is a generic type T,
   * which is defined by the consumer of the component. Therefore, we need to
   * explicitly define the type of the returned component here to ensure type safety.
   *
   * The `as` casting is necessary because `withForm` returns a generic component
   * that doesn't inherently carry the specific type information of Select.
   * By casting it, we inform TypeScript about the expected props and ref types.
   *
   * This ensures that when consumers use `FormInput.Select`, they get proper
   * type checking and IntelliSense support for the Select component's props,
   * including the generic type T.
   */
  Select: withForm(Select) as <T = string>(
    props: FormSelectProps<T> & { ref?: ForwardedRef<HTMLButtonElement> }
  ) => ReactElement,
  MultiSelect: withForm(MultiSelect)
}

type FormSelectProps<T = string> = Omit<SelectProps<T>, 'onChange'> & WithFormProps

export { FormInput, FormSelectProps }
