import type { ReactNode } from 'react'

import { render, screen } from '@testing-library/react'

import { Alert } from './'

// Stand-in for the app's router link. Like react-router's Link it only understands `to`, so an
// external link that wrongly goes through it loses its href.
vi.mock('@/context', async importOriginal => ({
  ...(await importOriginal<object>()),
  useRouterContext: () => ({
    Link: ({ to, children, className }: { to?: string; children?: ReactNode; className?: string }) => (
      <a data-router-link href={to} className={className}>
        {children}
      </a>
    )
  })
}))

describe('Alert', () => {
  test('it should display the alert title and description', async () => {
    const title = 'TEST TITLE'
    const description = 'TEST DESCRIPTION'

    render(
      <Alert.Root>
        <Alert.Title>{title}</Alert.Title>
        <Alert.Description>
          <p>{description}</p>
        </Alert.Description>
      </Alert.Root>
    )

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(await screen.findByText(description)).toBeInTheDocument()
  })

  test('an external link renders a plain anchor with its href, not the router link', () => {
    render(
      <Alert.Root>
        <Alert.Link external href="https://developer.harness.io/docs">
          Docs
        </Alert.Link>
      </Alert.Root>
    )

    const link = screen.getByRole('link', { name: 'Docs' })
    expect(link).toHaveAttribute('href', 'https://developer.harness.io/docs')
    expect(link).not.toHaveAttribute('data-router-link')
  })

  test('an in-app link goes through the router link', () => {
    render(
      <Alert.Root>
        <Alert.Link to="/releases/42/notes">Notes</Alert.Link>
      </Alert.Root>
    )

    const link = screen.getByRole('link', { name: 'Notes' })
    expect(link).toHaveAttribute('data-router-link')
    expect(link).toHaveAttribute('href', '/releases/42/notes')
  })
})
