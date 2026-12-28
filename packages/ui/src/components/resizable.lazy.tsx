import { ComponentProps, ComponentType } from 'react'
import type * as ResizablePrimitive from 'react-resizable-panels'

import { lazyWithLoader } from './lazy-with-loader'

type PanelGroupProps = ComponentProps<typeof ResizablePrimitive.PanelGroup>
type PanelProps = ComponentProps<typeof ResizablePrimitive.Panel>
type HandleProps = ComponentProps<typeof ResizablePrimitive.PanelResizeHandle> & { withHandle?: boolean }

const PanelGroup: ComponentType<PanelGroupProps> = lazyWithLoader(
  () => import('./resizable').then(module => ({ default: module.Resizable.PanelGroup })),
  'ResizablePanelGroup'
)
const Panel: ComponentType<PanelProps> = lazyWithLoader(
  () => import('./resizable').then(module => ({ default: module.Resizable.Panel })),
  'ResizablePanel'
)
const Handle: ComponentType<HandleProps> = lazyWithLoader(
  () => import('./resizable').then(module => ({ default: module.Resizable.Handle })),
  'ResizableHandle'
)

export const Resizable = { PanelGroup, Panel, Handle }
