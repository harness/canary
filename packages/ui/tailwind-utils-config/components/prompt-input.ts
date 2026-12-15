export default {
  '@property --cn-angle': {
    syntax: '"<angle>"',
    inherits: 'true',
    initialValue: '131deg'
  },

  '.cn-prompt-input': {
    borderRadius: 'var(--cn-input-ai-radius)',
    padding: 'var(--cn-input-ai-container)',
    backgroundColor: 'var(--cn-comp-input-bg)',
    // Default: solid border using background trick for consistent transitions
    border: 'var(--cn-input-ai-border) solid transparent',
    background:
      'linear-gradient(var(--cn-comp-input-bg), var(--cn-comp-input-bg)) padding-box, linear-gradient(var(--cn-border-2), var(--cn-border-2)) border-box',
    gap: 'var(--cn-input-ai-gap)',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'var(--cn-input-ai-min-height)',
    maxHeight: 'var(--cn-input-ai-max-height)',
    transition: 'box-shadow 0.2s ease-in-out',

    // Keep tags + toolbar visible; only the field grows/scrolls inside the cap.
    '.cn-control-group': {
      display: 'flex',
      flexDirection: 'column',
      flex: '1 1 auto',
      minHeight: '0',
      overflow: 'hidden'
    },

    '.cn-control-group-input': {
      flex: '1',
      minHeight: '0',
      overflow: 'hidden'
    },

    '.cn-textarea': {
      boxShadow: 'none',
      border: 'none',
      padding: 'var(--cn-spacing-none)',
      backgroundColor: 'transparent',
      minHeight: 'var(--cn-size-10)',
      // Cap the auto-resizing field so the toolbar stays pinned; overflow scrolls.
      maxHeight: 'var(--cn-size-64)',
      overflowY: 'auto',

      '&:focus-visible': {
        boxShadow: 'none',
        outline: 'none'
      },

      '&:hover': {
        boxShadow: 'none'
      }
    },

    // Hover: gradient border
    '&:hover': {
      background:
        'linear-gradient(var(--cn-comp-input-bg), var(--cn-comp-input-bg)) padding-box, conic-gradient(from 131deg, var(--cn-gradient-ai-stop-3), var(--cn-gradient-ai-stop-2), var(--cn-gradient-ai-stop-1), var(--cn-gradient-ai-stop-2), var(--cn-gradient-ai-stop-3)) border-box'
    },

    // Focus: animated gradient border + animated glow
    '&:has(.cn-textarea:focus-visible)': {
      background:
        'linear-gradient(var(--cn-comp-input-bg), var(--cn-comp-input-bg)) padding-box, conic-gradient(from var(--cn-angle), var(--cn-gradient-ai-stop-3), var(--cn-gradient-ai-stop-2), var(--cn-gradient-ai-stop-1), var(--cn-gradient-ai-stop-2), var(--cn-gradient-ai-stop-3)) border-box',
      animation: 'cn-spin 4s linear infinite, cn-glow-in 0.3s ease-out forwards, cn-glow 5s ease-in-out infinite 0.3s'
    }
  },

  // Compact variant (opt-in via `variant="compact"`): one row of [tools] [textarea] [actions].
  // Compound selector so it beats the base `.cn-prompt-input` rule without relying on source order.
  // Border, hover and focus-glow rules are inherited from the base rule untouched.
  '.cn-prompt-input.cn-prompt-input-compact': {
    borderRadius: 'var(--cn-rounded-5)',
    padding: 'var(--cn-spacing-2-half) var(--cn-spacing-3-half)',
    // The tall stacked min-height would defeat a one-line pill.
    minHeight: '0',
    display: 'grid',
    // minmax(0, 1fr) lets the textarea column shrink instead of overflowing on long words.
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    columnGap: 'var(--cn-input-ai-gap)',
    rowGap: 'var(--cn-input-ai-gap)',
    alignItems: 'end',
    // Textarea precedes the tools in the DOM but sits in a later column. Dense flow lets the tools
    // back-fill column 1 of the same row, and (unlike pinning grid-row: 2) leaves no empty first
    // row, so the row gap does not add stray space when there are no tags.
    gridAutoFlow: 'row dense',

    // Tags keep their own row above the single row.
    '> .cn-prompt-input-tags': {
      gridColumn: '1 / -1'
    },

    '> .cn-control-group': {
      gridColumn: '2'
    },

    // The Toolbar wrapper disappears so Tools and the actions group become grid items
    // either side of the textarea, with no change to consumer markup.
    '> .cn-prompt-input-toolbar': {
      display: 'contents'
    },

    // Side groups are at least one textarea line tall and centre their buttons, so they sit
    // centred at rest. align-items: end on the grid pins them to the bottom once the textarea wraps
    // and grows, like the send button in a chat composer.
    '> .cn-prompt-input-toolbar > *': {
      display: 'flex',
      alignItems: 'center',
      minHeight: 'var(--cn-size-10)'
    },

    '> .cn-prompt-input-toolbar > :first-child': {
      gridColumn: '1'
    },

    '> .cn-prompt-input-toolbar > :last-child': {
      gridColumn: '3'
    }
  },

  '@keyframes cn-spin': {
    from: { '--cn-angle': '131deg' },
    to: { '--cn-angle': '491deg' }
  },

  '@keyframes cn-glow-in': {
    from: {
      boxShadow: '0 0 0 0 transparent, 0 0 0 0 transparent, 0 0 0 0 transparent'
    },
    to: {
      boxShadow:
        '0 0 3px 0 color-mix(in srgb, var(--cn-gradient-ai-stop-1) 30%, transparent), 0 0 12px 2px color-mix(in srgb, var(--cn-gradient-ai-stop-1) 15%, transparent), 0 0 28px 6px color-mix(in srgb, var(--cn-gradient-ai-stop-1) 8%, transparent)'
    }
  },

  '@keyframes cn-glow': {
    '0%, 100%': {
      boxShadow:
        '0 0 3px 0 color-mix(in srgb, var(--cn-gradient-ai-stop-1) 30%, transparent), 0 0 12px 2px color-mix(in srgb, var(--cn-gradient-ai-stop-1) 15%, transparent), 0 0 28px 6px color-mix(in srgb, var(--cn-gradient-ai-stop-1) 8%, transparent)'
    },
    '33%': {
      boxShadow:
        '0 0 3px 0 color-mix(in srgb, var(--cn-gradient-ai-stop-2) 30%, transparent), 0 0 12px 2px color-mix(in srgb, var(--cn-gradient-ai-stop-2) 15%, transparent), 0 0 28px 6px color-mix(in srgb, var(--cn-gradient-ai-stop-2) 8%, transparent)'
    },
    '66%': {
      boxShadow:
        '0 0 3px 0 color-mix(in srgb, var(--cn-gradient-ai-stop-3) 30%, transparent), 0 0 12px 2px color-mix(in srgb, var(--cn-gradient-ai-stop-3) 15%, transparent), 0 0 28px 6px color-mix(in srgb, var(--cn-gradient-ai-stop-3) 8%, transparent)'
    }
  },

  '.cn-prompt-input-speech': {
    position: 'relative',
    overflow: 'visible',

    '&[data-listening="true"]': {
      color: 'var(--cn-set-red-solid-bg)',
      backgroundColor: 'color-mix(in srgb, var(--cn-set-red-solid-bg) 12%, transparent)'
    }
  },

  '.cn-prompt-input-speech-ring': {
    position: 'absolute',
    inset: '-3px',
    borderRadius: '9999px',
    border: '1px solid color-mix(in srgb, var(--cn-set-red-solid-bg) 55%, transparent)',
    pointerEvents: 'none',
    animation: 'cn-speech-pulse 1.6s ease-out infinite'
  },

  '.cn-prompt-input-speech-ring-delayed': {
    animationDelay: '0.55s'
  },

  '@keyframes cn-speech-pulse': {
    '0%': {
      transform: 'scale(1)',
      opacity: '0.7'
    },
    '100%': {
      transform: 'scale(1.55)',
      opacity: '0'
    }
  }
}
