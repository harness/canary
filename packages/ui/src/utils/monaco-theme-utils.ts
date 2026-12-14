import { editor } from 'monaco-editor'

import { ThemeDefinition } from '@harnessio/yaml-editor'

import { lchToHex, rgbToHex } from './color-utils'

/** cache for monaco themes, we crate theme only once */
const monacoThemeCache: ThemeDefinition[] = []

/**
 * IMPORTANT:
 * it is important to call function with current theme
 * as the variables names are same for all themes,
 * only the values are different depend on the theme
 */
export function getMonacoThemes(currentTheme: string, shadowContainer?: Element): ThemeDefinition[] {
  const base = currentTheme.indexOf('light') > -1 ? 'vs' : 'vs-dark'
  if (shadowContainer) {
    const theme = resolveShadowTheme(shadowContainer)
    return [
      {
        themeName: currentTheme,
        themeData: theme ? { ...theme, base } : { base, inherit: true, colors: {}, rules: [] }
      }
    ]
  }

  const exist = monacoThemeCache.some(theme => {
    return theme.themeName === currentTheme
  })

  if (!exist) {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const themeData = replaceVarsWithHex(themeWithVariables, varName => cssVarToHex(varName, el))
    document.body.removeChild(el)

    themeData.base = base

    monacoThemeCache.push({
      themeName: currentTheme,
      themeData
    })
  }

  return monacoThemeCache
}

function resolveShadowTheme(container: Element): typeof themeWithVariables | undefined {
  const view = container.ownerDocument.defaultView
  if (!view) return undefined

  const styles = view.getComputedStyle(container)
  const el = container.appendChild(container.ownerDocument.createElement('div'))
  try {
    const theme = replaceVarsWithHex(themeWithVariables, varName => {
      el.style.color = ''
      el.style.color = styles.getPropertyValue(varName.slice(4, -1)).trim()
      return el.style.color
        ? (cssColorToHex(el.style.color) ?? cssColorToHex(view.getComputedStyle(el).color))
        : undefined
    })
    const { 'editor.background': background, 'editor.foreground': foreground } = theme.colors
    // Monaco requires distinct default token colors even when Harness tokens are unavailable.
    return background && foreground && background !== foreground ? theme : undefined
  } finally {
    el.remove()
  }
}

function replaceVarsWithHex<T>(obj: T, resolveColor: (variable: string) => string | undefined): T {
  if (Array.isArray(obj)) {
    return obj.map(item => replaceVarsWithHex(item, resolveColor)) as unknown as T
  } else if (obj && typeof obj === 'object') {
    const result: Partial<T> = {}
    for (const key in obj) {
      const value = replaceVarsWithHex(obj[key], resolveColor)
      // Drop keys whose CSS variable failed to resolve to a valid color. Passing
      // `undefined` into monaco's theme `colors`/`rules` crashes its contrast logic
      // (`Cannot read properties of undefined (reading 'getRelativeLuminance')`).
      // Omitting the key lets monaco fall back to its base (vs/vs-dark) default.
      if (value !== undefined) {
        result[key] = value
      }
    }
    return result as T
  } else if (typeof obj === 'string' && obj.trim().startsWith('var(')) {
    return resolveColor(obj) as unknown as T
  } else {
    return obj
  }
}

function cssVarToHex(varName: string, el: HTMLElement) {
  el.style.color = `${varName}`
  const colorRgbOrLch = getComputedStyle(el).color

  const rgb = lchToHex(colorRgbOrLch)
  if (rgb) {
    return rgb
  }

  return rgbToHex(colorRgbOrLch)
}

function cssColorToHex(color: string): string | undefined {
  return lchToHex(color) ?? (/^rgba?\(/.test(color) ? rgbToHex(color) : undefined)
}

export const themeWithVariables = {
  base: 'vs' as editor.BuiltinTheme,
  inherit: false,
  rules: [
    { token: '', foreground: 'var(--cn-comp-monaco-foreground)', background: 'var(--cn-comp-monaco-background)' },

    { token: 'invalid', foreground: 'var(--cn-comp-monaco-invalid-text)' },
    { token: 'emphasis', fontStyle: 'italic' },
    { token: 'strong', fontStyle: 'bold' },

    { token: 'variable', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'variable.predefined', foreground: 'var(--cn-comp-monaco-constant)' },
    { token: 'constant', foreground: 'var(--cn-comp-monaco-constant)' },

    { token: 'comment', foreground: 'var(--cn-comp-monaco-comment)' },

    { token: 'number', foreground: 'var(--cn-comp-monaco-number)' },
    { token: 'number.hex', foreground: 'var(--cn-comp-monaco-number)' },

    { token: 'regexp', foreground: 'var(--cn-comp-monaco-constant)' },
    { token: 'annotation', foreground: 'var(--cn-comp-monaco-constant)' },
    { token: 'type', foreground: 'var(--cn-comp-monaco-tag)' },

    { token: 'delimiter', foreground: 'var(--cn-comp-monaco-delimiter)' },
    { token: 'delimiter.html', foreground: 'var(--cn-comp-monaco-delimiter)' },
    { token: 'delimiter.xml', foreground: 'var(--cn-comp-monaco-delimiter)' },

    { token: 'tag', foreground: 'var(--cn-comp-monaco-anchor)' },
    { token: 'tag.id.pug', foreground: 'var(--cn-comp-monaco-tag)' },
    { token: 'tag.class.pug', foreground: 'var(--cn-comp-monaco-tag)' },
    { token: 'meta.scss', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'metatag', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'metatag.content.html', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'metatag.html', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'metatag.xml', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'metatag.php', fontStyle: 'bold' },

    { token: 'key', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'string.key.json', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'string.value.json', foreground: 'var(--cn-comp-monaco-string)' },

    { token: 'attribute.name', foreground: 'var(--cn-comp-monaco-key)' },
    { token: 'attribute.value', foreground: 'var(--cn-comp-monaco-string)' },
    { token: 'attribute.value.number', foreground: 'var(--cn-comp-monaco-number)' },
    { token: 'attribute.value.unit', foreground: 'var(--cn-comp-monaco-number)' },
    { token: 'attribute.value.html', foreground: 'var(--cn-comp-monaco-string)' },
    { token: 'attribute.value.xml', foreground: 'var(--cn-comp-monaco-string)' },

    { token: 'string', foreground: 'var(--cn-comp-monaco-string)' },
    { token: 'string.html', foreground: 'var(--cn-comp-monaco-string)' },
    { token: 'string.sql', foreground: 'var(--cn-comp-monaco-string)' },
    { token: 'string.yaml', foreground: 'var(--cn-comp-monaco-string)' },

    { token: 'keyword', foreground: 'var(--cn-comp-monaco-boolean)' },
    { token: 'keyword.json', foreground: 'var(--cn-comp-monaco-boolean)' },
    { token: 'keyword.flow', foreground: 'var(--cn-comp-monaco-boolean)' },
    { token: 'keyword.flow.scss', foreground: 'var(--cn-comp-monaco-boolean)' },

    { token: 'operator.scss', foreground: 'var(--cn-comp-monaco-delimiter)' },
    { token: 'operator.sql', foreground: 'var(--cn-comp-monaco-delimiter)' },
    { token: 'operator.swift', foreground: 'var(--cn-comp-monaco-delimiter)' },
    { token: 'predefined.sql', foreground: 'var(--cn-comp-monaco-constant)' }
  ],

  colors: {
    'editor.background': 'var(--cn-comp-monaco-background)',
    'editor.foreground': 'var(--cn-comp-monaco-foreground)',
    'editor.selectionBackground': 'var(--cn-comp-monaco-selection)',
    'editor.lineHighlightBackground': 'var(--cn-comp-monaco-line-highlight)',
    'editorCursor.foreground': 'var(--cn-comp-monaco-cursor)',
    'editorWhitespace.foreground': 'var(--cn-comp-monaco-whitespace)',
    'editorLineNumber.foreground': 'var(--cn-comp-monaco-line-number)',
    'editorLineNumber.activeForeground': 'var(--cn-comp-monaco-foreground)',
    'editorIndentGuide.background': 'var(--cn-comp-monaco-indent-guide)',
    'editorIndentGuide.activeBackground': 'var(--cn-comp-monaco-indent-guide-active)',
    'editorError.background': 'var(--cn-comp-monaco-invalid-bg)',
    'editorError.foreground': 'var(--cn-comp-monaco-invalid-text)'
  }
}
