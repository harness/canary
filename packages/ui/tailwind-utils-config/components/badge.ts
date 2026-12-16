import { CSSRuleObject } from 'tailwindcss/types/config'

/** Variants */
const variants = ['primary', 'secondary', 'outline', 'status', 'ghost'] as const

const themes = ['success', 'info', 'warning', 'danger', 'muted', 'merged', 'risk'] as const

const themeStyleMapper: Record<Exclude<(typeof themes)[number], 'ai'>, string> = {
  success: 'success',
  info: 'blue',
  warning: 'warning',
  danger: 'danger',
  muted: 'gray',
  merged: 'purple',
  risk: 'orange'
}

function createBadgeVariantStyles() {
  const combinationStyles: CSSRuleObject = {}
  const statusCircleStyles: CSSRuleObject = {}

  variants.forEach(variant => {
    themes.forEach(theme => {
      const style: CSSRuleObject = {}

      const themeStyle = themeStyleMapper[theme as keyof typeof themeStyleMapper]

      if (variant === 'ghost') {
        /**
         * "ghost" variant has no background and border.
         * It displays text color as same as surface variant.
         */
        style[`color`] = `var(--cn-set-${themeStyle}-secondary-text)`
        combinationStyles[`&:where(.cn-badge-${variant}.cn-badge-${theme})`] = style
      } else if (variant !== 'status') {
        /**
         * Status variant don't need background, color and border
         */
        /**
         * The outline variant has no dedicated text token — it shares the secondary
         * text color (same as the ghost variant above).
         */
        const textToken =
          variant === 'outline'
            ? `--cn-set-${themeStyle}-secondary-text`
            : `--cn-set-${themeStyle}-${variant}-text`

        style[`backgroundColor`] = `var(--cn-set-${themeStyle}-${variant}-bg)`
        style[`color`] = `var(${textToken})`
        style[`borderColor`] =
          `var(--cn-set-${themeStyle}-${variant}-border, var(--cn-set-${themeStyle}-${variant}-bg))`

        combinationStyles[`&:where(.cn-badge-${variant}.cn-badge-${theme})`] = style
      } else {
        // Add status circle styles for each theme
        statusCircleStyles[`&.cn-badge-status.cn-badge-${theme} > .cn-badge-indicator`] = {
          backgroundColor: `var(--cn-set-${themeStyle}-primary-bg)`
        }
      }
    })
  })

  return { ...combinationStyles, ...statusCircleStyles }
}

export default {
  '.cn-badge': {
    paddingBlock: 'var(--cn-badge-md-py)',
    paddingInline: 'var(--cn-badge-md-px)',
    gap: 'var(--cn-badge-md-gap)',
    minWidth: 'fit-content',
    '@apply font-body-single-line-normal truncate': '',

    /** Size */
    '&:where(.cn-badge-sm)': {
      gap: 'var(--cn-badge-sm-gap)',
      paddingBlock: 'var(--cn-badge-sm-py)',
      paddingInline: 'var(--cn-badge-sm-px)',
      '@apply font-caption-single-line-normal': ''
    },

    '&:where(.cn-badge-ghost)': {
      padding: '0',
      border: 'none'
    },

    '&:where(:not(.cn-badge-status, .cn-badge-ghost))': {
      height: 'var(--cn-badge-size-md)',
      borderRadius: 'var(--cn-badge-radius)',
      border: 'var(--cn-badge-border) solid var(--cn-set-gray-outline-border)',

      '&:where(.cn-badge-sm)': {
        height: 'var(--cn-badge-size-sm)'
      }
    },

    '&:where(.cn-badge-status, .cn-badge-ghost)': {
      '@apply font-body-normal': '',

      '&:where(.cn-badge-sm)': {
        '@apply font-caption-normal': ''
      }
    },

    '&:where(.cn-badge-counter)': {
      color: 'var(--cn-set-gray-secondary-text)',
      borderRadius: 'var(--cn-badge-counter-radius)',
      borderColor: 'var(--cn-set-gray-outline-border)',
      backgroundColor: 'var(--cn-set-gray-outline-bg)',
      height: 'var(--cn-badge-counter-size-sm)',
      paddingBlock: 'var(--cn-badge-counter-py)',
      paddingInline: 'var(--cn-badge-counter-px)',
      '@apply font-caption-single-line-normal': ''
    },

    '&:where(.cn-badge-status)': {
      gap: 'var(--cn-badge-status-gap)',
      color: 'var(--cn-text-1)',
      padding: '0',

      '> .cn-badge-indicator': {
        width: 'var(--cn-badge-indicator-size-sm)',
        height: 'var(--cn-badge-indicator-size-sm)',
        backgroundColor: 'var(--cn-set-gray-primary-bg)'
      }
    },

    /** Variants */
    ...createBadgeVariantStyles()
  },

  /**
   * `.cn-badge` clips overflow (`truncate`), which would cut off the outer pulse rings.
   * The label is truncated by an inner span instead (see StatusBadge).
   */
  '.cn-badge.cn-badge-pulse-outer': {
    overflow: 'visible'
  },

  /**
   * "outer" pulse for the status indicator: two rings radiate out from the dot.
   * Rings reuse the dot's background colour (`inherit`) and scale from its own box,
   * so they follow every theme and size. They paint outside the dot, so an ancestor
   * with `overflow: hidden` clips them.
   */
  '.cn-badge-indicator-pulse-outer': {
    position: 'relative',

    '&::before, &::after': {
      content: '""',
      position: 'absolute',
      inset: '0',
      borderRadius: 'inherit',
      backgroundColor: 'inherit',
      pointerEvents: 'none',
      // `backwards` applies the 0% keyframe during the delay, so the delayed ring isn't visible at full opacity first
      animation: 'cnBadgeIndicatorRing 2s ease-out infinite backwards'
    },

    '&::after': {
      animationDelay: '1s'
    },

    '@media (prefers-reduced-motion: reduce)': {
      '&::before, &::after': {
        animation: 'none',
        opacity: '0.35',
        transform: 'scale(1.75)'
      },
      '&::after': {
        display: 'none'
      }
    }
  },

  '@keyframes cnBadgeIndicatorRing': {
    '0%': {
      opacity: '0.55',
      transform: 'scale(1)'
    },
    '70%, 100%': {
      opacity: '0',
      transform: 'scale(2.75)'
    }
  }
}
