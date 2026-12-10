import { ComponentType } from 'react'

import { render, screen } from '@testing-library/react'

import { lazyWithLoader } from '../lazy-with-loader'

describe('lazyWithLoader', () => {
  it('shows a loader until the component loads', async () => {
    let resolveModule: (module: { default: ComponentType<{ text: string }> }) => void = () => {}
    const modulePromise = new Promise<{ default: ComponentType<{ text: string }> }>(resolve => {
      resolveModule = resolve
    })
    const LazyComponent = lazyWithLoader(() => modulePromise, 'LazyTestComponent')

    const { container } = render(<LazyComponent text="Loaded content" />)

    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Loading')
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.queryByText('Loaded content')).not.toBeInTheDocument()

    resolveModule({ default: ({ text }) => <div>{text}</div> })

    expect(await screen.findByText('Loaded content')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(LazyComponent.displayName).toBe('LazyTestComponent')
  })
})
