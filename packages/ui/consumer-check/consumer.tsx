/**
 * Consumer-side type check. Compiled against the BUILT `dist/*.d.ts`, the way platformUI sees @harnessio/ui.
 * Run with `pnpm check:consumer-types` (after `pnpm build:ci`). Not shipped, not bundled.
 *
 * Valid usage must compile. Each `@ts-expect-error` proves a prop is really typed:
 * if the built types regress to `any` (e.g. a dangling import in dist/*.d.ts), the line stops erroring and this file fails.
 */

import { Button, Drawer, Skeleton, Tag } from '@harnessio/ui/components'

export const Valid = () => (
  <>
    <Button variant="primary" size="md">
      Save
    </Button>
    <Tag value="env" theme="blue" />
    <Skeleton.List linesCount={3} hasActions />
    <Drawer.Root open>
      <Drawer.Content size="xs">
        <Drawer.Body scrollable>content</Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  </>
)

export const MustFail = () => (
  <>
    {/* @ts-expect-error unknown variant value */}
    <Button variant="not-a-variant">x</Button>
    {/* @ts-expect-error status names are not tag themes */}
    <Tag value="x" theme="success" />
    {/* @ts-expect-error unknown prop on Skeleton.List (was `any` before the d.ts import fix) */}
    <Skeleton.List notAProp />
    {/* @ts-expect-error wrong type for a Drawer.Body prop (was `any` before the d.ts import fix) */}
    <Drawer.Body scrollable="yes">x</Drawer.Body>
  </>
)
