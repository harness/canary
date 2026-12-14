import { getMonacoThemes } from '../monaco-theme-utils'

/**
 * When a `--cn-comp-monaco-*` CSS variable fails to resolve to a parseable color,
 * the converter returns `undefined`. Feeding that `undefined` into a monaco theme
 * crashes monaco's contrast logic:
 *   "Cannot read properties of undefined (reading 'getRelativeLuminance')".
 * The generated theme must therefore never expose `undefined` color values.
 */
describe('getMonacoThemes', () => {
  const findTheme = (name: string, scope?: Element) =>
    getMonacoThemes(name, scope).find(theme => theme.themeName === name)

  it('inherits the corresponding base theme when shadow editor colors are unavailable', () => {
    const host = document.body.appendChild(document.createElement('div'))
    const container = host.attachShadow({ mode: 'open' }).appendChild(document.createElement('div'))
    try {
      expect(findTheme('light-std-std', container)?.themeData).toEqual({
        base: 'vs',
        inherit: true,
        colors: {},
        rules: []
      })
      expect(findTheme('dark-std-std', container)?.themeData).toEqual({
        base: 'vs-dark',
        inherit: true,
        colors: {},
        rules: []
      })
    } finally {
      host.remove()
    }
  })

  it('resolves the colors for each scope even when the theme names match', () => {
    const host = document.createElement('div')
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const first = shadowRoot.appendChild(document.createElement('div'))
    const second = shadowRoot.appendChild(document.createElement('div'))
    document.body.appendChild(host)

    try {
      const documentThemes = getMonacoThemes('light-std-std')
      const documentTheme = documentThemes.find(theme => theme.themeName === 'light-std-std')

      first.style.setProperty('--cn-comp-monaco-background', 'rgb(240, 240, 240)')
      first.style.setProperty('--cn-comp-monaco-foreground', 'rgb(10, 20, 30)')
      second.style.setProperty('--cn-comp-monaco-background', 'rgb(250, 250, 250)')
      second.style.setProperty('--cn-comp-monaco-foreground', 'rgb(20, 30, 40)')

      const firstTheme = findTheme('light-std-std', first)
      const secondTheme = findTheme('light-std-std', second)

      expect(firstTheme?.themeData.colors).toEqual({
        'editor.background': '#f0f0f0',
        'editor.foreground': '#0a141e',
        'editorLineNumber.activeForeground': '#0a141e'
      })
      expect(secondTheme?.themeData.colors['editor.background']).toBe('#fafafa')
      expect(getMonacoThemes('light-std-std')).toBe(documentThemes)
      expect(findTheme('light-std-std')).toBe(documentTheme)
      expect(first.childElementCount).toBe(0)
      expect(second.childElementCount).toBe(0)
    } finally {
      host.remove()
    }
  })

  it('falls back when the editor colors are invalid or indistinguishable', () => {
    const scope = document.body.appendChild(document.createElement('div'))
    try {
      scope.style.setProperty('--cn-comp-monaco-background', '#101010')
      scope.style.setProperty('--cn-comp-monaco-foreground', 'not-a-color')
      expect(findTheme('dark-std-std', scope)?.themeData.inherit).toBe(true)

      scope.style.setProperty('--cn-comp-monaco-foreground', '#101010')
      expect(findTheme('dark-std-std', scope)?.themeData.inherit).toBe(true)
    } finally {
      scope.remove()
    }
  })

  it('never emits undefined color values in the colors map', () => {
    const theme = findTheme('dark-undefined-colors-std')

    expect(theme).toBeDefined()
    Object.values(theme!.themeData.colors).forEach(value => {
      expect(value).not.toBeUndefined()
    })
  })

  it('never emits undefined foreground/background on token rules', () => {
    const theme = findTheme('light-undefined-rules-std')

    expect(theme).toBeDefined()
    theme!.themeData.rules.forEach(rule => {
      expect(rule).not.toHaveProperty('foreground', undefined)
      expect(rule).not.toHaveProperty('background', undefined)
    })
  })

  it('sets the base derived from the theme name', () => {
    expect(findTheme('light-base-std')?.themeData.base).toBe('vs')
    expect(findTheme('dark-base-std')?.themeData.base).toBe('vs-dark')
  })
})
