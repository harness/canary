import { PortalProvider } from '@/context/portal-context'
import { render, screen, waitFor } from '@testing-library/react'

import { useMonacoTheme } from '../use-monaco-theme'

function ThemePreview({ theme, rootSelector }: { theme?: string; rootSelector?: string }) {
  const config = useMonacoTheme(theme, rootSelector)
  const colors = config?.themes?.find(({ themeName }) => themeName === config.defaultTheme)?.themeData.colors
  const background = colors?.['editor.background'] ?? 'built-in'
  return <output>{`${config?.defaultTheme}: ${background}`}</output>
}

describe('useMonacoTheme', () => {
  it.each(['document', 'detached fragment'])('ignores conflicting portal colors in a %s', async rootKind => {
    const root = document.documentElement
    const originalClass = root.getAttribute('class')
    const parent = rootKind === 'document' ? document.body : document.createDocumentFragment()
    const portal = parent.appendChild(document.createElement('div'))
    root.className = 'light-document-std'
    portal.className = 'dark-portal-std'
    portal.style.setProperty('--cn-comp-monaco-background', '#123456')
    portal.style.setProperty('--cn-comp-monaco-foreground', '#ffffff')

    try {
      render(
        <PortalProvider portalContainer={portal}>
          <ThemePreview />
        </PortalProvider>
      )
      expect(screen.getByText(/^light-document-std:/)).not.toHaveTextContent('#123456')

      root.className = 'dark-document-std'
      expect(await screen.findByText(/^dark-document-std:/)).not.toHaveTextContent('#123456')
    } finally {
      portal.remove()
      if (originalClass === null) root.removeAttribute('class')
      else root.setAttribute('class', originalClass)
    }
  })

  it('preserves an explicit root selector even inside a shadow portal', async () => {
    const root = document.body.appendChild(document.createElement('div'))
    const portal = root.attachShadow({ mode: 'open' }).appendChild(document.createElement('div'))
    root.id = 'theme-root'
    const rootSelector = `#${root.id}`
    root.className = 'light-std-std'
    portal.className = 'dark-custom-std'

    try {
      render(
        <PortalProvider portalContainer={portal}>
          <ThemePreview rootSelector={rootSelector} theme="" />
        </PortalProvider>
      )
      expect(screen.getByText(/^light-std-std:/)).toBeInTheDocument()

      root.className = 'dark-std-std'
      expect(await screen.findByText(/^dark-std-std:/)).toBeInTheDocument()
    } finally {
      root.remove()
    }
  })

  it('uses the current shadow portal for colors and keeps an explicit theme name', async () => {
    const host = document.createElement('div')
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const portal = shadowRoot.appendChild(document.createElement('div'))
    const unthemedPortal = shadowRoot.appendChild(document.createElement('div'))
    const explicitTheme = 'light-std-std'
    portal.className = 'dark-std-std'
    portal.style.setProperty('--cn-comp-monaco-background', '#101010')
    portal.style.setProperty('--cn-comp-monaco-foreground', '#ffffff')
    document.body.appendChild(host)

    try {
      const { rerender } = render(
        <PortalProvider portalContainer={portal}>
          <ThemePreview />
        </PortalProvider>
      )
      expect(screen.getByText('dark-std-std: #101010')).toBeInTheDocument()

      rerender(
        <PortalProvider portalContainer={portal}>
          <ThemePreview theme={explicitTheme} />
        </PortalProvider>
      )
      expect(screen.getByText('light-std-std: #101010')).toBeInTheDocument()

      rerender(
        <PortalProvider portalContainer={unthemedPortal}>
          <ThemePreview theme={explicitTheme} />
        </PortalProvider>
      )
      await waitFor(() => expect(screen.getByText('light-std-std: built-in')).toBeInTheDocument())
    } finally {
      host.remove()
    }
  })
})
