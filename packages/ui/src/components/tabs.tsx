import {
  ComponentPropsWithoutRef,
  createContext,
  ElementRef,
  FocusEvent,
  forwardRef,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  Ref,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react'
import type { NavLinkRenderProps } from 'react-router-dom'

import { CounterBadge } from '@/components/counter-badge'
import { IconPropsV2, IconV2 } from '@/components/icon-v2'
import { LogoPropsV2, LogoV2 } from '@/components/logo-v2'
import { StatusBadge, StatusBadgeProps } from '@/components/status-badge/status-badge'
import { NavLinkProps, useRouterContext } from '@/context'
import { afterFrames, cn, getShadowActiveElement, useMergeRefs } from '@/utils'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cva, type VariantProps } from 'class-variance-authority'
import omit from 'lodash-es/omit'

const tabsListVariants = cva('cn-tabs-list', {
  variants: {
    variant: {
      underlined: 'cn-tabs-list-underlined',
      overlined: 'cn-tabs-list-overlined',
      ghost: 'cn-tabs-list-ghost',
      outlined: 'cn-tabs-list-outlined'
    },
    orientation: {
      horizontal: '',
      vertical: 'cn-tabs-list-vertical'
    }
  },
  defaultVariants: {
    variant: 'underlined',
    orientation: 'horizontal'
  }
})

const tabsTriggerVariants = cva('cn-tabs-trigger', {
  variants: {
    variant: {
      underlined: 'cn-tabs-trigger-underlined',
      overlined: 'cn-tabs-trigger-overlined',
      ghost: 'cn-tabs-trigger-ghost',
      outlined: 'cn-tabs-trigger-outlined'
    }
  },
  defaultVariants: {
    variant: 'underlined'
  }
})

const tabsScrollContainerVariants = cva('cn-tabs-scroll-container', {
  variants: {
    orientation: {
      horizontal: '',
      vertical: 'cn-tabs-scroll-container-vertical'
    }
  },
  defaultVariants: {
    orientation: 'horizontal'
  }
})

const tabsScrollWrapperVariants = cva('cn-tabs-scroll-wrapper', {
  variants: {
    orientation: {
      horizontal: '',
      vertical: 'cn-tabs-scroll-wrapper-vertical'
    }
  },
  defaultVariants: {
    orientation: 'horizontal'
  }
})

const tabsFadeVariants = cva('cn-tabs-fade', {
  variants: {
    position: {
      left: 'cn-tabs-fade-left',
      right: 'cn-tabs-fade-right',
      top: 'cn-tabs-fade-top',
      bottom: 'cn-tabs-fade-bottom'
    }
  }
})

type TabsContextType = {
  type: 'tabs' | 'tabsnav'
  activeTabValue?: string
  onValueChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
}

const TabsContext = createContext<TabsContextType>({ type: 'tabs', orientation: 'horizontal' })

interface TabsProps {
  children: ReactNode
  onValueChange?: (value: string) => void
  /** The selected tab. */
  value?: string
  defaultValue?: string
  className?: string
  orientation?: 'horizontal' | 'vertical'
}

const useManageActiveTabValue = ({
  type,
  value,
  defaultValue,
  onValueChange
}: Partial<TabsProps> & { type: TabsContextType['type'] }) => {
  const [activeTabValue, setActiveTabValue] = useState<string | undefined>(value ?? defaultValue)

  const handleValueChange = (newValue: string) => {
    onValueChange?.(newValue)
    if (type === 'tabsnav' && value !== undefined) return
    setActiveTabValue(newValue)
  }

  useEffect(() => {
    if (value !== undefined) {
      setActiveTabValue(value)
    }
  }, [value])

  return { activeTabValue, handleValueChange }
}

const TabsRoot = ({ children, onValueChange, value, defaultValue, className, orientation }: TabsProps) => {
  const { activeTabValue, handleValueChange } = useManageActiveTabValue({
    type: 'tabs',
    value,
    defaultValue,
    onValueChange
  })

  return (
    <TabsContext.Provider value={{ type: 'tabs', activeTabValue, onValueChange: handleValueChange, orientation }}>
      <TabsPrimitive.Root
        className={className}
        onValueChange={handleValueChange}
        value={value}
        defaultValue={defaultValue}
        orientation={orientation}
      >
        {children}
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  )
}

const TabsNavRoot = ({ children }: TabsProps) => {
  return <TabsContext.Provider value={{ type: 'tabsnav' }}>{children}</TabsContext.Provider>
}

const TabsListContext = createContext<VariantProps<typeof tabsListVariants> & { activeClassName?: string }>({
  variant: 'underlined'
})

interface TabsListProps
  extends ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {
  activeClassName?: string
}

const TabsList = forwardRef<ElementRef<typeof TabsPrimitive.List>, TabsListProps>(
  ({ className, children, variant, activeClassName, ...props }, ref) => {
    const contentRef = useRef<HTMLDivElement | null>(null)
    const scrollContainerRef = useRef<HTMLDivElement | null>(null)
    const { type, activeTabValue, orientation = 'horizontal' } = useContext(TabsContext)
    const [showLeftFade, setShowLeftFade] = useState(false)
    const [showRightFade, setShowRightFade] = useState(false)
    const [isOverflowing, setIsOverflowing] = useState(false)

    const mergedRef = useMergeRefs<HTMLDivElement>([
      node => {
        if (!node) return

        contentRef.current = node
      },
      ref
    ])

    const checkOverflow = useRef(() => {
      const container = scrollContainerRef.current
      if (!container) return

      const hasOverflow =
        orientation === 'vertical'
          ? container.scrollHeight > container.clientHeight
          : container.scrollWidth > container.clientWidth
      setIsOverflowing(hasOverflow)
    })

    const updateFadeIndicators = useRef(() => {
      const container = scrollContainerRef.current
      if (!container) return

      if (orientation === 'vertical') {
        const { scrollTop, scrollHeight, clientHeight } = container
        const scrollableHeight = scrollHeight - clientHeight

        setShowLeftFade(scrollTop > 5)
        setShowRightFade(scrollTop < scrollableHeight - 5)
      } else {
        const { scrollLeft, scrollWidth, clientWidth } = container
        const scrollableWidth = scrollWidth - clientWidth

        setShowLeftFade(scrollLeft > 5)
        setShowRightFade(scrollLeft < scrollableWidth - 5)
      }
    })

    const scrollActiveTabIntoView = useRef(() => {
      const container = scrollContainerRef.current
      const contentEl = contentRef.current
      if (!container || !contentEl) return

      const activeTab = contentEl.querySelector<HTMLElement>('[role="tab"].cn-tabs-trigger-active')
      if (!activeTab) return

      const containerRect = container.getBoundingClientRect()
      const activeTabRect = activeTab.getBoundingClientRect()

      if (orientation === 'vertical') {
        const isVisible = activeTabRect.top >= containerRect.top && activeTabRect.bottom <= containerRect.bottom

        if (!isVisible) {
          const scrollTop = activeTab.offsetTop - container.offsetHeight / 2 + activeTab.offsetHeight / 2
          container.scrollTo({ top: scrollTop, behavior: 'smooth' })
        }
      } else {
        const isVisible = activeTabRect.left >= containerRect.left && activeTabRect.right <= containerRect.right

        if (!isVisible) {
          const scrollLeft = activeTab.offsetLeft - container.offsetWidth / 2 + activeTab.offsetWidth / 2
          container.scrollTo({ left: scrollLeft, behavior: 'smooth' })
        }
      }
    })

    const reserveStrongTabWidths = useRef(() => {
      const contentEl = contentRef.current
      if (!contentEl) return

      const triggers = contentEl.querySelectorAll<HTMLElement>('[role="tab"]')
      triggers.forEach(trigger => {
        trigger.style.minWidth = ''
        const restingWidth = trigger.getBoundingClientRect().width

        trigger.classList.add('cn-tabs-trigger-measure-strong')
        const strongWidth = trigger.getBoundingClientRect().width
        trigger.classList.remove('cn-tabs-trigger-measure-strong')

        trigger.style.minWidth = `${Math.ceil(Math.max(restingWidth, strongWidth))}px`
      })
    })

    useEffect(() => {
      scrollActiveTabIntoView.current()
    }, [activeTabValue])

    useEffect(() => {
      const container = scrollContainerRef.current
      const contentEl = contentRef.current
      if (!container || !contentEl) return

      reserveStrongTabWidths.current()
      checkOverflow.current()
      updateFadeIndicators.current()
      scrollActiveTabIntoView.current()

      const handleScroll = () => {
        updateFadeIndicators.current()
      }

      const resizeObserver = new ResizeObserver(() => {
        checkOverflow.current()
        updateFadeIndicators.current()
      })

      const mutationObserver = new MutationObserver(() => {
        scrollActiveTabIntoView.current()
      })

      container.addEventListener('scroll', handleScroll, { passive: true })
      resizeObserver.observe(container)

      const triggers = contentEl.querySelectorAll('[role="tab"]')
      triggers.forEach(trigger => {
        mutationObserver.observe(trigger, {
          attributes: true,
          attributeFilter: ['class']
        })
      })

      void document.fonts?.ready.then(() => {
        reserveStrongTabWidths.current()
        checkOverflow.current()
        updateFadeIndicators.current()
      })

      return () => {
        container.removeEventListener('scroll', handleScroll)
        resizeObserver.disconnect()
        mutationObserver.disconnect()
      }
    }, [])

    /**
     * !!! This code is executed only when inside a ShadowRoot
     *
     * For correct focus on the active tab when navigating through tabs using the Tab key
     */
    const handleFocusCapture = (e: FocusEvent<HTMLDivElement>) => {
      props?.onFocusCapture?.(e)
      if (e.defaultPrevented) return

      const rootEl = contentRef.current
      if (!rootEl) return

      const { isShadowRoot } = getShadowActiveElement(rootEl)
      if (!isShadowRoot) return

      if (e.currentTarget.contains(e.relatedTarget as Node)) return

      const active = rootEl.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
      afterFrames(() => active?.focus())
    }

    /**
     * !!! This code is executed only when inside a ShadowRoot
     *
     * To navigate between tabs using the arrow keys (orientation-aware)
     */
    const handleKeyDownCapture = (e: KeyboardEvent<HTMLDivElement>) => {
      props?.onKeyDownCapture?.(e)

      if (e.defaultPrevented) return
      const rootEl = contentRef.current
      if (!rootEl) return

      const { isShadowRoot, activeEl } = getShadowActiveElement(rootEl)
      if (!isShadowRoot) return

      const isPrev = orientation === 'vertical' ? e.key === 'ArrowUp' : e.key === 'ArrowLeft'
      const isNext = orientation === 'vertical' ? e.key === 'ArrowDown' : e.key === 'ArrowRight'
      if (!isPrev && !isNext) return

      const triggers = Array.from(rootEl.querySelectorAll<HTMLElement>('[role="tab"]:not([data-disabled])'))
      if (!triggers.length) return

      let i = Math.max(
        0,
        triggers.findIndex(el => el === activeEl || (activeEl && el.contains(activeEl)))
      )

      i = (i + (isNext ? 1 : -1) + triggers.length) % triggers.length

      e.preventDefault()
      e.stopPropagation()

      const next = triggers[i]
      next.focus()
      next.click()
    }

    const listContent = (
      <TabsListContext.Provider value={{ activeClassName, variant }}>
        {type === 'tabs' && (
          <TabsPrimitive.List
            ref={mergedRef}
            className={cn(tabsListVariants({ variant, orientation }), className)}
            {...props}
            onFocusCapture={handleFocusCapture}
            onKeyDownCapture={handleKeyDownCapture}
          >
            {children}
          </TabsPrimitive.List>
        )}

        {type === 'tabsnav' && (
          <nav ref={mergedRef} className={cn(tabsListVariants({ variant, orientation }), className)} {...props}>
            {children}
          </nav>
        )}
      </TabsListContext.Provider>
    )

    return (
      <div className={tabsScrollContainerVariants({ orientation })}>
        {isOverflowing && showLeftFade && (
          <div className={tabsFadeVariants({ position: orientation === 'vertical' ? 'top' : 'left' })} />
        )}
        <div ref={scrollContainerRef} className={tabsScrollWrapperVariants({ orientation })}>
          {listContent}
        </div>
        {isOverflowing && showRightFade && (
          <div className={tabsFadeVariants({ position: orientation === 'vertical' ? 'bottom' : 'right' })} />
        )}
      </div>
    )
  }
)
TabsList.displayName = TabsPrimitive.List.displayName

export interface TabBadgeProps extends Pick<StatusBadgeProps, 'size' | 'theme'> {
  content: string
  variant?: StatusBadgeProps['variant']
}

interface TabsTriggerBaseProps {
  /** With Tabs.Root it matches a Tabs.Content value. With Tabs.NavRoot it is the route the trigger goes to. */
  value: string
  children?: ReactNode
  className?: string
  counter?: number | null
  badge?: string | TabBadgeProps
}

interface TabsTriggerBasePropsWithIcon extends TabsTriggerBaseProps {
  /** Don't set both icon and logo on the same trigger; pick one. */
  icon?: IconPropsV2['name']
  logo?: never
}

interface TabsTriggerBasePropsWithLogo extends TabsTriggerBaseProps {
  icon?: never
  /** Don't set both icon and logo on the same trigger; pick one. */
  logo?: LogoPropsV2['name']
}

type TabsTriggerExtendedProps = (TabsTriggerBasePropsWithIcon | TabsTriggerBasePropsWithLogo) & {
  disabled?: boolean
}

type TabsTriggerButtonProps = TabsTriggerExtendedProps &
  Omit<ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>, keyof TabsTriggerExtendedProps>

type TabsTriggerLinkProps = TabsTriggerExtendedProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof TabsTriggerExtendedProps | 'href'> & {
    linkProps?: Omit<NavLinkProps, 'to'>
    disabled?: boolean
    exact?: boolean
  }

export type TabsTriggerProps = TabsTriggerButtonProps | TabsTriggerLinkProps

interface TabsTriggerComponent {
  (props: TabsTriggerButtonProps & { ref?: Ref<HTMLButtonElement> }): JSX.Element
  (props: TabsTriggerLinkProps): JSX.Element
  displayName?: string
}

const TabsTrigger = forwardRef<HTMLButtonElement | HTMLAnchorElement, TabsTriggerProps>((props, ref) => {
  const { className, children, value, icon, logo, counter, badge, ...restProps } = props
  const { variant, activeClassName } = useContext(TabsListContext)
  const { type, activeTabValue, onValueChange } = useContext(TabsContext)
  const { NavLink, isRouterVersion5 } = useRouterContext()

  const TabTriggerContent = () => (
    <>
      {!!icon && <IconV2 size="sm" name={icon} />}
      {!!logo && <LogoV2 size="xs" name={logo} />}
      {children}
      {Number.isInteger(counter) && <CounterBadge>{counter}</CounterBadge>}
      {!!badge &&
        (typeof badge === 'string' ? (
          <StatusBadge size="sm" variant="status">
            {badge}
          </StatusBadge>
        ) : (
          <StatusBadge size="sm" variant="status" {...omit(badge, ['content'])}>
            {badge.content}
          </StatusBadge>
        ))}
    </>
  )

  if (type === 'tabsnav') {
    const { linkProps, disabled, exact, ..._restProps } = restProps as TabsTriggerLinkProps

    const handleClick = (e: MouseEvent) => {
      if (disabled) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      onValueChange?.(value)
    }

    const versionsProps = isRouterVersion5
      ? {
          ...(exact ? { exact: true } : {}),
          activeClassName: `cn-tabs-trigger-active ${activeClassName ?? ''}`,
          className: cn(tabsTriggerVariants({ variant }), className)
        }
      : {
          ...(exact ? { end: true } : {}),
          className: ({ isActive }: NavLinkRenderProps) => {
            return cn(
              tabsTriggerVariants({ variant }),
              { 'cn-tabs-trigger-active': isActive, [activeClassName ?? '']: isActive },
              className
            )
          }
        }

    return (
      <NavLink
        role="tab"
        to={value}
        onClick={handleClick}
        aria-disabled={disabled}
        {...versionsProps}
        {...(linkProps as Omit<NavLinkProps, 'to' | 'className'>)}
        {...(_restProps as Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className'>)}
        ref={ref as Ref<HTMLAnchorElement>}
      >
        <TabTriggerContent />
      </NavLink>
    )
  }

  const isTabActive = activeTabValue === value

  return (
    <TabsPrimitive.Trigger
      ref={ref as Ref<HTMLButtonElement>}
      value={value}
      className={cn(
        tabsTriggerVariants({ variant }),
        { 'cn-tabs-trigger-active': isTabActive, [activeClassName ?? '']: isTabActive },
        className
      )}
      {...(restProps as Omit<ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>, 'value'>)}
    >
      <TabTriggerContent />
    </TabsPrimitive.Trigger>
  )
}) as TabsTriggerComponent

TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

interface TabsContentProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Content> {}

const TabsContent = forwardRef<ElementRef<typeof TabsPrimitive.Content>, TabsContentProps>(
  ({ className, ...props }, ref) => {
    const { type } = useContext(TabsContext)

    if (type === 'tabsnav') {
      return <div ref={ref} className={cn('cn-tabs-content', className)} {...props} />
    }

    return <TabsPrimitive.Content ref={ref} className={cn('cn-tabs-content', className)} {...props} tabIndex={-1} />
  }
)
TabsContent.displayName = TabsPrimitive.Content.displayName

const Tabs = {
  Root: TabsRoot,
  NavRoot: TabsNavRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent
}

export { Tabs }
