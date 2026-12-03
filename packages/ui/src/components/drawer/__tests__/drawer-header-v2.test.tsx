import React from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { Tabs } from '../../tabs'
import { Drawer } from '../index'

vi.mock('vaul', () => {
  const DrawerRoot = ({ children, ...props }: any) => (
    <div data-testid="drawer-root" {...props}>
      {children}
    </div>
  )
  DrawerRoot.displayName = 'DrawerRoot'

  const DrawerClose = ({ children, asChild, ...props }: any) =>
    asChild ? (
      <>{children}</>
    ) : (
      <button data-testid="drawer-close" {...props}>
        {children}
      </button>
    )
  DrawerClose.displayName = 'DrawerClose'

  const DrawerContent = React.forwardRef(({ children, ...props }: any, ref) => (
    <div ref={ref} data-testid="drawer-content" {...props}>
      {children}
    </div>
  ))
  DrawerContent.displayName = 'DrawerContent'

  const DrawerPortal = ({ children }: any) => <>{children}</>
  DrawerPortal.displayName = 'DrawerPortal'

  const DrawerOverlay = ({ children, ...props }: any) => (
    <div data-testid="drawer-overlay" {...props}>
      {children}
    </div>
  )
  DrawerOverlay.displayName = 'DrawerOverlay'

  const DrawerTitleComponent = React.forwardRef<any, any>(({ children, asChild, ...props }, ref) => {
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement, {
        ...props,
        ref,
        'data-testid': 'drawer-title'
      })
    }
    return (
      <h2 ref={ref} data-testid="drawer-title" {...props}>
        {children}
      </h2>
    )
  })
  DrawerTitleComponent.displayName = 'DrawerTitle'

  const DrawerDescriptionComponent = React.forwardRef<any, any>(({ children, asChild, ...props }, ref) => {
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement, {
        ...props,
        ref,
        'data-testid': 'drawer-description'
      })
    }
    return (
      <p ref={ref} data-testid="drawer-description" {...props}>
        {children}
      </p>
    )
  })
  DrawerDescriptionComponent.displayName = 'DrawerDescription'

  return {
    Drawer: {
      Root: DrawerRoot,
      Close: DrawerClose,
      Content: DrawerContent,
      Portal: DrawerPortal,
      Overlay: DrawerOverlay,
      Title: DrawerTitleComponent,
      Description: DrawerDescriptionComponent
    }
  }
})

vi.mock('@/context', async () => {
  const actual = await vi.importActual('@/context')
  return {
    ...actual,
    usePortal: () => ({ portalContainer: document.body }),
    DialogOpenContext: {
      Provider: ({ children }: any) => <>{children}</>
    },
    useRegisterDialog: () => ({ handleCloseAutoFocus: vi.fn() })
  }
})

const HeaderV2 = Drawer.HeaderV2

describe('DrawerHeaderV2', () => {
  test('renders title', () => {
    render(<HeaderV2 title="Build #142" />)
    expect(screen.getByText('Build #142')).toBeInTheDocument()
  })

  test('renders title through Drawer.Title (asChild)', () => {
    render(<HeaderV2 title="Build #142" />)
    const title = screen.getByTestId('drawer-title')
    expect(title).toBeInTheDocument()
    expect(title).toHaveTextContent('Build #142')
  })

  test('renders description when provided', () => {
    render(<HeaderV2 title="Build #142" description="main branch" />)
    expect(screen.getByText('main branch')).toBeInTheDocument()
  })

  test('renders description through Drawer.Description (asChild)', () => {
    render(<HeaderV2 title="Build #142" description="main branch" />)
    const description = screen.getByTestId('drawer-description')
    expect(description).toBeInTheDocument()
    expect(description).toHaveTextContent('main branch')
    expect(description).not.toHaveClass('sr-only')
  })

  test('renders sr-only fallback description when description is omitted', () => {
    render(<HeaderV2 title="Build #142" />)
    const description = screen.getByTestId('drawer-description')
    expect(description).toBeInTheDocument()
    expect(description).toHaveClass('sr-only')
    expect(description).toHaveTextContent('No description available')
  })

  test('does not render sr-only fallback when description is provided', () => {
    const { container } = render(<HeaderV2 title="Build #142" description="main branch" />)
    expect(container.querySelector('.sr-only')).not.toBeInTheDocument()
    expect(screen.getAllByTestId('drawer-description')).toHaveLength(1)
  })

  test('renders tagline above the title when provided', () => {
    const { container } = render(<HeaderV2 title="Build #142" tagline="Pipelines / main" />)
    expect(screen.getByText('Pipelines / main')).toBeInTheDocument()
    expect(container.querySelector('.cn-drawer-tagline')).toBeInTheDocument()
  })

  test('clamps the description via the header-v2 description class', () => {
    const { container } = render(<HeaderV2 title="Build #142" description="a very long description" />)
    expect(container.querySelector('.cn-drawer-header-v2-description')).toBeInTheDocument()
  })

  test('Drawer.Header renders the structured layout when a title prop is passed', () => {
    const { container } = render(
      <Drawer.Header title="Build #142" tagline="Pipelines / main" description="main branch" />
    )
    expect(screen.getByText('Build #142')).toBeInTheDocument()
    expect(screen.getByText('main branch')).toBeInTheDocument()
    expect(container.querySelector('.cn-drawer-header-v2')).toBeInTheDocument()
  })

  test('Drawer.Header still renders the legacy composition layout with children', () => {
    const { container } = render(
      <Drawer.Header>
        <Drawer.Title>Legacy Title</Drawer.Title>
      </Drawer.Header>
    )
    expect(screen.getByText('Legacy Title')).toBeInTheDocument()
    // legacy wrapper class, not the structured one
    expect(container.querySelector('.cn-drawer-header')).toBeInTheDocument()
    expect(container.querySelector('.cn-drawer-header-v2')).not.toBeInTheDocument()
  })

  test('renders icon when provided', () => {
    const { container } = render(<HeaderV2 title="Build" icon="pipeline" />)
    expect(container.querySelector('.cn-drawer-header-v2-icon')).toBeInTheDocument()
  })

  test('renders logo when icon is an object with logo key', () => {
    const { container } = render(<HeaderV2 title="Build" icon={{ logo: 'github' }} />)
    expect(container.querySelector('.cn-drawer-header-v2-icon')).toBeInTheDocument()
  })

  test('string icon keeps the default xl size', () => {
    const { container } = render(<HeaderV2 title="Build" icon="pipeline" />)
    expect(container.querySelector('.cn-drawer-header-v2-icon')).toHaveClass('cn-icon-xl')
  })

  test('applies color and size when icon is an object with name key', () => {
    const { container } = render(<HeaderV2 title="Build" icon={{ name: 'pipeline', color: 'warning', size: 'md' }} />)
    const iconEl = container.querySelector('.cn-drawer-header-v2-icon')
    expect(iconEl).toHaveClass('text-cn-icon-warning')
    expect(iconEl).toHaveClass('cn-icon-md')
  })

  test('title row stays top-aligned by default', () => {
    const { container } = render(<HeaderV2 title="Build" icon="pipeline" />)
    expect(container.querySelector('.cn-drawer-header-v2-title-row')).not.toHaveClass(
      'cn-drawer-header-v2-title-row-center'
    )
  })

  test('centers the title row when align is center', () => {
    const { container } = render(<HeaderV2 title="Build" icon="pipeline" align="center" />)
    expect(container.querySelector('.cn-drawer-header-v2-title-row')).toHaveClass(
      'cn-drawer-header-v2-title-row-center'
    )
  })

  test('falls back to xl size when icon object omits size', () => {
    const { container } = render(<HeaderV2 title="Build" icon={{ name: 'pipeline' }} />)
    expect(container.querySelector('.cn-drawer-header-v2-icon')).toHaveClass('cn-icon-xl')
  })

  test('renders close button by default', () => {
    render(<HeaderV2 title="Build" />)
    // DrawerPrimitive.Close with asChild renders children directly
    // The Button inside should be rendered
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  test('hides close button when hideClose=true', () => {
    render(<HeaderV2 title="Build" hideClose />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('renders actions in title row', () => {
    render(<HeaderV2 title="Build" actions={<button data-testid="action-btn">Actions</button>} />)
    expect(screen.getByTestId('action-btn')).toBeInTheDocument()
  })

  test('renders children (metadata slot)', () => {
    render(
      <HeaderV2 title="Build">
        <div data-testid="stats">Status: Success</div>
      </HeaderV2>
    )
    expect(screen.getByTestId('stats')).toBeInTheDocument()
  })

  test('renders tabs when provided', () => {
    render(
      <Tabs.Root defaultValue="logs">
        <HeaderV2
          title="Build"
          tabs={[
            { label: 'Logs', value: 'logs' },
            { label: 'Inputs', value: 'inputs' }
          ]}
        />
      </Tabs.Root>
    )
    expect(screen.getByRole('tablist')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Logs' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Inputs' })).toBeInTheDocument()
  })

  test('renders tab badge when provided', () => {
    render(
      <Tabs.Root defaultValue="logs">
        <HeaderV2
          title="Build"
          tabs={[{ label: 'Logs', value: 'logs', badge: { variant: 'primary', theme: 'info', content: 'New' } }]}
        />
      </Tabs.Root>
    )
    expect(screen.getByText('New')).toBeInTheDocument()
  })

  test('does not render tabs when omitted', () => {
    render(<HeaderV2 title="Build" />)
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
  })

  test('hides actions when isLoading=true', () => {
    render(<HeaderV2 title="Build" isLoading actions={<button data-testid="action-btn">Actions</button>} />)
    expect(screen.queryByTestId('action-btn')).not.toBeInTheDocument()
  })

  test('shows skeleton for children when isLoading=true', () => {
    const { container } = render(
      <HeaderV2 title="Build" isLoading>
        <div data-testid="stats">Status: Success</div>
      </HeaderV2>
    )
    expect(screen.queryByTestId('stats')).not.toBeInTheDocument()
    expect(container.querySelector('.cn-skeleton-base')).toBeInTheDocument()
  })

  test('still renders tabs when isLoading=true', () => {
    render(
      <Tabs.Root defaultValue="logs">
        <HeaderV2 title="Build" isLoading tabs={[{ label: 'Logs', value: 'logs' }]} />
      </Tabs.Root>
    )
    expect(screen.getByRole('tablist')).toBeInTheDocument()
  })
})
