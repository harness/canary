import { Drawer as DrawerPrimitive } from 'vaul'

import { DrawerHeaderV2, DrawerHeaderV2Props } from './drawer-header-v2'
import { DrawerTagline } from './Drawer.Tagline'
import { DrawerBody } from './DrawerBody'
import {
  DrawerContent,
  DrawerContentProps,
  DrawerContentVariantsDirection,
  DrawerContentVariantsSize
} from './DrawerContent'
import { DrawerDescription } from './DrawerDescription'
import { DrawerDualPane } from './DrawerDualPane'
import { DrawerDualPaneMain } from './DrawerDualPaneMain'
import { DrawerFooter, type DrawerFooterProps } from './DrawerFooter'
import { DrawerHeader, DrawerHeaderProps } from './DrawerHeader'
import { DrawerRail, type DrawerRailProps } from './DrawerRail'
import { DrawerRoot } from './DrawerRoot'
import { DrawerStep, type DrawerStepProps } from './DrawerStep'
import { DrawerSteps, type DrawerStepsProps } from './DrawerSteps'
import { DrawerSubStep, type DrawerSubStepProps } from './DrawerSubStep'
import { DrawerTitle } from './DrawerTitle'
import { DrawerTrigger } from './DrawerTrigger'

const DrawerClose = DrawerPrimitive.Close

export type {
  DrawerContentVariantsSize,
  DrawerContentVariantsDirection,
  DrawerContentProps,
  DrawerHeaderProps,
  DrawerHeaderV2Props,
  DrawerFooterProps,
  DrawerRailProps,
  DrawerStepProps,
  DrawerStepsProps,
  DrawerSubStepProps
}

export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Content: DrawerContent,
  Header: DrawerHeader,
  /**
   * Recommended header for new usage. A structured header driven by props (`title`, `tagline`,
   * `description`, `icon`/`logo`, `actions`, `tabs`, `isLoading`). `Drawer.Header` with children
   * remains the compositional layout.
   */
  HeaderV2: DrawerHeaderV2,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Close: DrawerClose,
  Tagline: DrawerTagline,
  DualPane: DrawerDualPane,
  Rail: DrawerRail,
  Steps: DrawerSteps,
  Step: DrawerStep,
  SubStep: DrawerSubStep,
  DualPaneMain: DrawerDualPaneMain
}
