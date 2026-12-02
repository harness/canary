import React from 'react'

import { Button } from '@harnessio/ui/components'

export function Example(): React.ReactElement {
  return (
    <div className="flex min-w-[600px] flex-col items-start gap-cn-2xl">
      <Button>Default Button</Button>
    </div>
  )
}
