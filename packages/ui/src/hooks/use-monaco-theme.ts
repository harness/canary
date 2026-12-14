import { useEffect, useState } from 'react'

import { usePortal } from '@/context/portal-context'
import { getMonacoThemes } from '@utils/monaco-theme-utils'

import { YamlEditorProps } from '@harnessio/yaml-editor'

type ThemeConfig = YamlEditorProps<unknown>['themeConfig']

const THEME_CLASS_PATTERN = /\b(light|dark)-[a-z]+-[a-z]+\b/
const DEFAULT_THEME = 'light-std-std'

function getThemeRoot(rootSelector: string, shadowContainer?: Element): Element | null {
  return shadowContainer ?? (typeof document === 'undefined' ? null : document.querySelector(rootSelector))
}

function readThemeFromRoot(root: Element | null): string | undefined {
  return root?.getAttribute('class')?.match(THEME_CLASS_PATTERN)?.[0]
}

export function useMonacoTheme(theme?: string, rootSelector = 'html'): ThemeConfig {
  const { portalContainer } = usePortal()
  const view = portalContainer?.ownerDocument.defaultView
  const shadowContainer =
    rootSelector === 'html' && view && portalContainer?.getRootNode() instanceof view.ShadowRoot
      ? portalContainer
      : undefined
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    const initial = theme ?? readThemeFromRoot(getThemeRoot(rootSelector, shadowContainer)) ?? DEFAULT_THEME
    return { defaultTheme: initial, themes: getMonacoThemes(initial, shadowContainer) }
  })

  useEffect(() => {
    const apply = (next: string) =>
      setThemeConfig({ defaultTheme: next, themes: getMonacoThemes(next, shadowContainer) })

    if (theme && !shadowContainer) {
      apply(theme)
      return
    }

    const root = getThemeRoot(rootSelector, shadowContainer)
    if (!root) return

    apply(theme || readThemeFromRoot(root) || DEFAULT_THEME)

    const observer = new MutationObserver(() => {
      const next = theme || readThemeFromRoot(getThemeRoot(rootSelector, shadowContainer))
      if (next || shadowContainer) apply(next ?? DEFAULT_THEME)
    })
    observer.observe(root, { attributes: true, attributeFilter: shadowContainer ? ['class', 'style'] : ['class'] })
    return () => observer.disconnect()
  }, [rootSelector, shadowContainer, theme])

  return themeConfig
}
