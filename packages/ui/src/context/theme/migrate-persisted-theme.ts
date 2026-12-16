import { FullTheme } from './types'

/**
 * Rewrite persisted Dimmer (low contrast, `*-low`) themes, which no longer
 * exist, to standard contrast.
 */
export function migrateLowContrastTheme(theme?: FullTheme | string): FullTheme | undefined {
  if (theme?.endsWith('-low')) {
    return theme.replace(/-low$/, '-std') as FullTheme
  }

  return theme as FullTheme | undefined
}
