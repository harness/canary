import React from 'react'

import { Layout, TextInput } from '@harnessio/ui/components'

export function Example(): React.ReactElement {
  return (
    <Layout.Vertical gap="xl" className="min-w-[400px]">
      <TextInput label="Text input label" placeholder="Enter the value" />
    </Layout.Vertical>
  )
}
