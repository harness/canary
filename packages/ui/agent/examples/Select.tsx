import React from 'react'

import { Select } from '@harnessio/ui/components'

export const Example: () => React.ReactElement = () => {
  const [value, setValue] = React.useState('banana')

  return (
    <Select
      options={[
        { label: 'Apple', value: 'apple' },
        { label: 'Banana', value: 'banana' },
        { label: 'Orange', value: 'orange' },
        { label: 'Strawberry', value: 'strawberry' }
      ]}
      value={value}
      onChange={setValue}
      placeholder="Select a fruit"
    />
  )
}
