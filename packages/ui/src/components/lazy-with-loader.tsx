import { ComponentPropsWithRef, ComponentType, lazy, Suspense } from 'react'

import { IconV2 } from './icon-v2'

const LazyComponentFallback = () => (
  <div className="flex items-center justify-center p-cn-md" role="status" aria-label="Loading">
    <IconV2 name="loader" className="animate-spin" />
  </div>
)

export function lazyWithLoader<T extends ComponentType<any>>(
  load: () => Promise<{ default: T }>,
  displayName: string
): T {
  const LazyComponent = lazy(load) as ComponentType<ComponentPropsWithRef<T>>

  const LazyWithLoader = (props: ComponentPropsWithRef<T>) => (
    <Suspense fallback={<LazyComponentFallback />}>
      <LazyComponent {...props} />
    </Suspense>
  )

  LazyWithLoader.displayName = displayName

  return LazyWithLoader as T
}
