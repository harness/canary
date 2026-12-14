export default {
  '.cn-drawer': {
    '&-content': {
      userSelect: 'auto !important',
      backgroundColor: 'var(--cn-bg-1)',
      borderColor: 'var(--cn-border-3)',
      borderRadius: 'var(--cn-drawer-radius)',
      boxShadow: 'var(--cn-shadow-5)',
      overflow: 'hidden',
      outline: 'none',
      // Cap content at the viewport so a drawer never overflows the screen, regardless
      // of `size` or layout. Originally added to keep dual-pane drawers usable on small
      // viewports (the dual pane behaves like `size="full"` once the chosen size exceeds
      // 100vw / 100vh), but applies to all drawers because a drawer larger than the
      // viewport is broken UX in any context.
      maxWidth: '100vw',
      maxHeight: '100vh',
      '@apply fixed flex flex-col z-50 border': '',

      '&:where(.cn-drawer-content-right), &:where(.cn-drawer-content-left)': {
        '@apply inset-y-0 !h-auto': '',

        '&:where(.cn-drawer-content-2xs)': {
          width: 'var(--cn-drawer-2xs)'
        },
        '&:where(.cn-drawer-content-xs)': {
          width: 'var(--cn-drawer-xs)'
        },
        '&:where(.cn-drawer-content-sm)': {
          width: 'var(--cn-drawer-sm)'
        },
        '&:where(.cn-drawer-content-md)': {
          width: 'var(--cn-drawer-md)'
        },
        '&:where(.cn-drawer-content-lg)': {
          width: 'var(--cn-drawer-lg)'
        },
        '&:where(.cn-drawer-content-xl)': {
          width: 'var(--cn-drawer-xl)'
        },
        '&:where(.cn-drawer-content-full)': {
          width: 'var(--cn-drawer-full)'
        }
      },

      '&:where(.cn-drawer-content-top), &:where(.cn-drawer-content-bottom)': {
        '@apply inset-x-0 !w-auto': '',

        '&:where(.cn-drawer-content-2xs)': {
          height: 'var(--cn-drawer-2xs)'
        },
        '&:where(.cn-drawer-content-xs)': {
          height: 'var(--cn-drawer-xs)'
        },
        '&:where(.cn-drawer-content-sm)': {
          height: 'var(--cn-drawer-sm)'
        },
        '&:where(.cn-drawer-content-md)': {
          height: 'var(--cn-drawer-md)'
        },
        '&:where(.cn-drawer-content-lg)': {
          height: 'var(--cn-drawer-lg)'
        },
        '&:where(.cn-drawer-content-xl)': {
          height: 'var(--cn-drawer-xl)'
        },
        '&:where(.cn-drawer-content-full)': {
          height: 'var(--cn-drawer-full)'
        }
      },

      '&:where(.cn-drawer-content-right)': {
        '@apply border-r-0 rounded-r-cn-none right-0': ''
      },

      '&:where(.cn-drawer-content-left)': {
        '@apply border-l-0 rounded-l-cn-none left-0': ''
      },

      '&:where(.cn-drawer-content-top)': {
        '@apply border-t-0 rounded-t-cn-none top-0': ''
      },

      '&:where(.cn-drawer-content-bottom)': {
        '@apply border-b-0 rounded-b-cn-none bottom-0': ''
      },

      '&[data-vaul-drawer]:not([data-vaul-custom-container=true])::after': {
        display: 'none'
      }
    },

    '&-close-button': {
      '&-icon': {
        flexShrink: '0',
        width: `var(--cn-icon-size-sm)`,
        height: `var(--cn-icon-size-sm)`
      }
    },

    '&-backdrop': {
      backgroundColor: 'var(--cn-comp-dialog-backdrop)',
      '@apply fixed inset-0 z-50': '',

      '&-nested': {
        backgroundColor: 'var(--cn-comp-dialog-backdrop-nested)'
      }
    },

    '&-header': {
      borderBottomWidth: 'var(--cn-border-width-1)',
      borderBottomColor: 'var(--cn-border-3)',
      gap: 'var(--cn-drawer-gap)',
      padding: 'var(--cn-drawer-container)',
      '@apply flex flex-col border-b': '',

      '&-icon': {
        flexShrink: '0'
      },

      '&-top': {
        gap: 'var(--cn-spacing-2-half)',
        '@apply flex items-center': '',

        // Tagline line (20px) sits above the 24px title: center the 22px icon/logo on the title line.
        '&-tagline > .cn-drawer-header-icon': {
          marginTop: 'calc(var(--cn-line-height-20) + (var(--cn-line-height-24) - 22px) / 2)'
        }
      },

      '&-title': {
        '@apply flex flex-col': ''
      },

      // Description directly under the title row: 4px below it (cancels the header's flex gap),
      // matching HeaderV2. Other children (tabs, search, ...) keep the regular gap.
      '& > .cn-drawer-header-top + .cn-drawer-description': {
        marginTop: 'calc(var(--cn-spacing-1) - var(--cn-drawer-gap))'
      }
    },

    '&-title': {
      font: 'var(--cn-comp-dialog-title)',
      color: 'var(--cn-text-1)',
      wordBreak: 'break-word'
    },

    '&-tagline': {
      font: 'var(--cn-caption-normal)',
      color: 'var(--cn-text-2)'
    },

    '&-description': {
      font: 'var(--cn-body-normal)',
      color: 'var(--cn-text-2)'
    },

    '&-body': {
      '@apply size-full': '',

      '&-content': {
        padding: 'var(--cn-drawer-container)',
        overflowX: 'clip'
      }
    },

    '&-body-wrap': {
      '@apply flex-1 overflow-hidden relative before:absolute before:inset-x-0 before:top-0 before:z-10 after:z-10 after:absolute after:inset-x-0 after:bottom-0':
        '',

      '&:before': {
        height: 'var(--cn-drawer-fade-height)',
        background: 'var(--cn-comp-dialog-fade-start)',
        pointerEvents: 'none'
      },

      '&:after': {
        height: 'var(--cn-drawer-fade-height)',
        background: 'var(--cn-comp-dialog-fade-end)',
        pointerEvents: 'none'
      },

      '&:where(.cn-drawer-body-wrap-top)': {
        '@apply before:hidden': ''
      },

      '&:where(.cn-drawer-body-wrap-bottom)': {
        '@apply after:hidden': ''
      }
    },

    '&-footer': {
      borderTopWidth: 'var(--cn-border-width-1)',
      borderTopColor: 'var(--cn-border-3)',
      gap: 'var(--cn-drawer-gap)',
      padding: 'var(--cn-drawer-container)',
      '@apply flex flex-col border-t': '',

      // Structured footer: one action bar row — an optional tertiary button pinned to the far
      // left (2px from the actions), with secondary + primary actions right-aligned. The
      // layout and spacing stay fixed; only which buttons appear varies (Figma footer spec).
      '&-action-bar': {
        gap: 'var(--cn-spacing-half)',
        '@apply flex w-full items-start': ''
      },

      // Secondary + primary cluster: fills the row and right-aligns, 12px between buttons.
      '&-actions': {
        gap: 'var(--cn-spacing-3)',
        '@apply flex min-w-0 flex-1 items-center justify-end': ''
      }
    },

    '&-dual-pane': {
      '--cn-drawer-dual-pane-rail-width': '19.125rem',
      '--cn-drawer-dual-pane-main-min-width': 'var(--cn-drawer-xs)',
      width: '100%',
      minWidth: '0',
      '@apply flex min-h-0 w-full min-w-0 flex-1 flex-row overflow-x-auto overflow-y-hidden': ''
    },

    '&-dual-pane-rail': {
      width: 'var(--cn-drawer-dual-pane-rail-width)',
      minWidth: 'var(--cn-drawer-dual-pane-rail-width)',
      maxWidth: 'var(--cn-drawer-dual-pane-rail-width)',
      flexShrink: '0',
      backgroundColor: 'var(--cn-bg-2)',
      borderRightWidth: 'var(--cn-border-width-1)',
      borderRightColor: 'var(--cn-border-3)',
      '@apply flex min-h-0 flex-col overflow-hidden border-r': ''
    },

    '&-dual-pane-rail-header': {
      borderBottomWidth: 'var(--cn-border-width-1)',
      borderBottomColor: 'var(--cn-border-3)',
      padding: 'var(--cn-drawer-container) var(--cn-drawer-container) var(--cn-drawer-container) var(--cn-spacing-8)',
      flexShrink: '0',
      '@apply flex flex-col border-b': '',

      '&:where(.cn-drawer-dual-pane-rail-header-at-top)': {
        borderBottomColor: 'transparent'
      }
    },

    '&-dual-pane-rail-header-title': {
      font: 'var(--cn-heading-base)',
      letterSpacing: 'var(--cn-tracking-tight)',
      color: 'var(--cn-text-1)',
      margin: '0',
      wordBreak: 'break-word'
    },

    '&-dual-pane-rail-body': {
      '@apply flex-1 min-h-0': ''
    },

    '&-dual-pane-rail-content': {
      padding: '0 var(--cn-drawer-container) var(--cn-drawer-container)'
    },

    '&-dual-pane-steps-list': {
      gap: 'var(--cn-spacing-1)',
      listStyle: 'none',
      margin: '0',
      padding: '0',
      '@apply flex flex-col': ''
    },

    '&-dual-pane-step-item': {
      margin: '0',
      padding: '0'
    },

    '&-dual-pane-step': {
      gap: 'var(--cn-spacing-3)',
      padding: 'var(--cn-spacing-2) var(--cn-spacing-3)',
      borderRadius: 'var(--cn-rounded-3)',
      textAlign: 'left',
      width: '100%',
      backgroundColor: 'transparent',
      border: 'none',
      '@apply flex flex-row items-start': '',

      '&:where(button)': {
        '@apply cursor-pointer': ''
      },

      '&:hover': {
        backgroundColor: 'var(--cn-state-hover)'
      },

      '&:where(button):focus-visible': {
        outline: '2px solid var(--cn-focus)',
        outlineOffset: '2px'
      }
    },

    '&-dual-pane-step-content': {
      gap: 'var(--cn-spacing-half)',
      minWidth: '0',
      '@apply flex flex-col flex-1': ''
    },

    '&-dual-pane-step-indicator': {
      width: '1.25rem',
      height: '1.25rem',
      borderRadius: '9999px',
      flexShrink: '0',
      borderWidth: 'var(--cn-border-width-1)',
      borderStyle: 'solid',
      borderColor: 'var(--cn-border-2)',
      backgroundColor: 'transparent',
      color: 'var(--cn-text-3)',
      fontSize: '0.75rem',
      fontWeight: 'var(--cn-font-weight-default-normal-500)',
      lineHeight: '1',
      marginTop: '0.0625rem',
      '@apply inline-flex items-center justify-center': ''
    },

    '&-dual-pane-step-indicator-number': {
      '@apply leading-none': ''
    },

    '&-dual-pane-step-indicator-icon': {
      width: '0.875rem',
      height: '0.875rem'
    },

    '&-dual-pane-step-title': {
      font: 'var(--cn-body-strong)',
      fontWeight: 'var(--cn-font-weight-default-normal-500)',
      color: 'var(--cn-text-1)'
    },

    '&-dual-pane-step-description': {
      font: 'var(--cn-body-normal)',
      color: 'var(--cn-text-4)'
    },

    '&-dual-pane-step-active': {
      backgroundColor: 'var(--cn-bg-2)',

      '& .cn-drawer-dual-pane-step-title': {
        color: 'var(--cn-text-1)'
      },

      '& .cn-drawer-dual-pane-step-indicator': {
        backgroundColor: 'var(--cn-text-1)',
        borderColor: 'var(--cn-text-1)',
        color: 'var(--cn-bg-1)'
      }
    },

    '&-dual-pane-step-completed': {
      '& .cn-drawer-dual-pane-step-title': {
        color: 'var(--cn-text-1)'
      },

      '& .cn-drawer-dual-pane-step-indicator': {
        backgroundColor: 'var(--cn-text-1)',
        borderColor: 'var(--cn-text-1)',
        color: 'var(--cn-bg-1)'
      }
    },

    '&-dual-pane-step-upcoming': {
      '& .cn-drawer-dual-pane-step-title': {
        color: 'var(--cn-text-2)'
      }
    },

    '&-dual-pane-substeps-list': {
      gap: 'var(--cn-spacing-1)',
      listStyle: 'none',
      // Indent substeps so their indicator column sits roughly under the parent title.
      // Parent indicator (1.25rem) + parent gap (var(--cn-spacing-3)) + parent step left padding (var(--cn-spacing-3)).
      paddingInlineStart: 'calc(1.25rem + var(--cn-spacing-3) + var(--cn-spacing-3))',
      paddingInlineEnd: '0',
      paddingBlock: 'var(--cn-spacing-1) 0',
      margin: '0',
      '@apply flex flex-col': '',

      '&[data-state="collapsed"]': {
        display: 'none'
      }
    },

    '&-dual-pane-substep-item': {
      margin: '0',
      padding: '0'
    },

    '&-dual-pane-substep': {
      gap: 'var(--cn-spacing-3)',
      padding: 'var(--cn-spacing-2) var(--cn-spacing-3)',
      borderRadius: 'var(--cn-rounded-3)',
      textAlign: 'left',
      width: '100%',
      backgroundColor: 'transparent',
      border: 'none',
      '@apply flex flex-row items-center': '',

      '&:where(button)': {
        '@apply cursor-pointer': ''
      },

      '&:hover': {
        backgroundColor: 'var(--cn-state-hover)'
      },

      '&:where(button):focus-visible': {
        outline: '2px solid var(--cn-focus)',
        outlineOffset: '2px'
      }
    },

    '&-dual-pane-substep-indicator': {
      width: '1.25rem',
      height: '1.25rem',
      flexShrink: '0',
      color: 'var(--cn-text-2)',
      '@apply inline-flex items-center justify-center': ''
    },

    '&-dual-pane-substep-indicator-icon': {
      width: '0.875rem',
      height: '0.875rem'
    },

    '&-dual-pane-substep-indicator-dot': {
      width: '0.375rem',
      height: '0.375rem',
      borderRadius: '9999px',
      backgroundColor: 'currentColor'
    },

    '&-dual-pane-substep-title': {
      font: 'var(--cn-body-normal)',
      color: 'var(--cn-text-2)',
      minWidth: '0',
      '@apply flex-1': ''
    },

    '&-dual-pane-substep-active': {
      backgroundColor: 'var(--cn-bg-2)',

      '& .cn-drawer-dual-pane-substep-indicator': {
        color: 'var(--cn-text-1)'
      },

      '& .cn-drawer-dual-pane-substep-title': {
        color: 'var(--cn-text-1)'
      }
    },

    '&-dual-pane-substep-completed': {
      '& .cn-drawer-dual-pane-substep-indicator': {
        color: 'var(--cn-text-1)'
      },

      '& .cn-drawer-dual-pane-substep-title': {
        color: 'var(--cn-text-1)'
      }
    },

    '&-dual-pane-substep-upcoming': {
      '& .cn-drawer-dual-pane-substep-indicator': {
        color: 'var(--cn-text-3)'
      }
    },

    '&-dual-pane-main': {
      minWidth: 'var(--cn-drawer-dual-pane-main-min-width)',
      '@apply flex min-h-0 flex-1 flex-col overflow-hidden': ''
    },

    '&-header-v2': {
      borderBottomWidth: 'var(--cn-border-width-1)',
      borderBottomColor: 'var(--cn-border-3)',
      padding: 'var(--cn-drawer-container)',
      '@apply flex flex-col border-b': '',
      gap: 'var(--cn-spacing-3)',

      // Space between the tagline and the title: 4px, or 2px when actions are shown.
      '--cn-drawer-tagline-gap': 'var(--cn-spacing-1)',

      '&-tagline-tight': {
        '--cn-drawer-tagline-gap': 'var(--cn-spacing-half)'
      },

      // Tagline above the title row: pull it up to the tagline gap above the row (cancels the header's flex gap).
      '&-tagline': {
        marginBottom: 'calc(var(--cn-drawer-tagline-gap) - var(--cn-spacing-3))',
        // The raised actions and close button sit on this row: keep the tagline clear of them.
        paddingRight: 'var(--cn-drawer-tagline-reserve, 0px)',
        '@apply truncate': ''
      },

      // Space reserved on the tagline row: 36px close button + gap, plus an allowance for raised actions.
      '&-tagline-reserve-close': {
        '--cn-drawer-tagline-reserve': 'calc(2.25rem + var(--cn-spacing-2))'
      },
      '&-tagline-reserve-actions': {
        '--cn-drawer-tagline-reserve': '8rem'
      },
      '&-tagline-reserve-close&-tagline-reserve-actions': {
        '--cn-drawer-tagline-reserve': 'calc(8rem + 2.25rem + var(--cn-spacing-2))'
      },

      '&-title-row': {
        '@apply flex items-start': '',
        gap: 'var(--cn-spacing-2)',

        // Height of the title line: 20px of text, or a 32px button when actions are shown.
        '--cn-drawer-title-line': 'var(--cn-line-height-20)',

        '&-actions': {
          '--cn-drawer-title-line': '2rem'
        },

        // Top-aligned rows: center the 22px icon/logo on the title line.
        '& > .cn-drawer-header-v2-icon': {
          marginTop: 'calc((var(--cn-drawer-title-line) - 22px) / 2)'
        },

        // The 36px close button must not stretch the row past the title line (it would push the
        // description away from the title): let it overhang the bottom instead.
        '& > .cn-drawer-close-button': {
          marginBottom: 'calc(var(--cn-drawer-title-line) - 2.25rem)'
        },

        // Tagline above the row: lift the close button level with the tagline line.
        '&-tagline > .cn-drawer-close-button': {
          '@apply relative': '',
          top: 'calc(-1 * (var(--cn-line-height-20) + var(--cn-drawer-tagline-gap)))'
        },

        // Single title line: items-center already centers the icon/logo.
        '&-centered': {
          '@apply items-center': '',
          '& > .cn-drawer-header-v2-icon': { marginTop: '0' },
          // No overhang needed: the row is a single title line, so the button sets the row height.
          '& > .cn-drawer-close-button': { marginBottom: '0' }
        }
      },

      // Tagline above the row: lift the actions to the top of the header, level with the close button.
      '&-actions-raised': {
        '@apply relative': '',
        top: 'calc(-1 * (var(--cn-line-height-20) + var(--cn-drawer-tagline-gap)))'
      },

      '&-icon': {
        '@apply shrink-0': ''
      },

      // Flush-left under the title row: pull it up to 4px below the row (cancels the header's flex gap).
      '&-description': {
        marginTop: 'calc(var(--cn-spacing-1) - var(--cn-spacing-3))',
        '@apply line-clamp-2': ''
      },

      '&-metadata': {
        paddingTop: 'var(--cn-spacing-1)'
      },

      '&-tabs': {
        marginTop: 'calc(-1 * var(--cn-spacing-3))',
        marginBottom: 'calc(-1 * var(--cn-drawer-container))'
      }
    }
  }
}
