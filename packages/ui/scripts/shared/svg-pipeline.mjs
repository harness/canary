/**
 * SVG processing pipelines: the single definition of how a raw Figma SVG export
 * becomes a committed icon, logo or symbol.
 *
 * Used by BOTH publishing workflows:
 *   - the Figma download scripts (scripts/icons.js, scripts/logos.js), the backup path
 *   - the publish-ds-icon-logo skill (.claude/skills/publish-ds-icon-logo/scripts/)
 *
 * Do not fork this logic into another file: change it here and both workflows
 * move together. The skill's parity-check.mjs proves the output still matches
 * the committed assets.
 */

import { optimize } from 'svgo'

// ─── Shared SVGO preamble ────────────────────────────────────────────────────

const BASE_PLUGINS = [
  {
    name: 'preset-default',
    params: {
      overrides: {
        removeViewBox: false,
        removeUnknownsAndDefaults: {
          keepRoleAttr: true,
          keepAriaAttrs: true
        }
      }
    }
  },
  {
    name: 'removeAttrs',
    params: {
      attrs: ['width', 'height']
    }
  }
]

/** Replaces every fill/stroke (except `none`) with currentColor, incl. inside style="". */
const themifyPlugin = {
  name: 'themify',
  type: 'visitor',
  fn: () => ({
    element: {
      enter: node => {
        if (node.attributes.style) {
          node.attributes.style = node.attributes.style.replace(/(fill|stroke)\s*:\s*([^;]+)/g, (match, prop, value) =>
            value.trim() === 'none' ? match : `${prop}:currentColor`
          )
        }
        if (node.attributes.fill && node.attributes.fill !== 'none') {
          node.attributes.fill = 'currentColor'
        }
        if (node.attributes.stroke && node.attributes.stroke !== 'none') {
          node.attributes.stroke = 'currentColor'
        }
      }
    }
  })
}

export function processIcon(svgContent) {
  return optimize(svgContent, { plugins: [...BASE_PLUGINS, themifyPlugin] }).data
}

/**
 * Wraps the mark in a 0.7-scale centering group, then sandwiches it between a
 * brand-hex background rect and a theme-aware inset stroke overlay.
 */
function makeBackgroundPlugin(fillColor) {
  return {
    name: 'addBackgroundAndCenterLogo',
    type: 'perItem',
    fn: item => {
      if (item.type === 'root' && item.children?.[0]?.name === 'svg') {
        const svgElement = item.children[0]

        svgElement.attributes = {
          ...svgElement.attributes,
          'shape-rendering': 'geometricPrecision'
        }

        if (svgElement.children && svgElement.children.length > 0) {
          const existingChildren = [...svgElement.children]

          const viewBox = svgElement.attributes?.viewBox || '0 0 22 22'
          let [minX, minY, width, height] = viewBox.split(' ').map(Number)

          if (isNaN(width) || isNaN(height)) {
            width = height = 22
            minX = minY = 0
          }

          const centerX = minX + width / 2
          const centerY = minY + height / 2
          const scale = 0.7

          const centeringGroup = {
            type: 'element',
            name: 'g',
            attributes: {
              transform: `translate(${centerX}, ${centerY}) scale(${scale}) translate(${-centerX}, ${-centerY})`
            },
            children: existingChildren
          }

          if (fillColor) {
            const bgRectElement = {
              type: 'element',
              name: 'rect',
              attributes: {
                width: String(width),
                height: String(height),
                rx: '3',
                ry: '3',
                fill: fillColor
              },
              children: []
            }

            const strokeWidth = 0.6
            const strokeRectElement = {
              type: 'element',
              name: 'rect',
              attributes: {
                x: String(minX + strokeWidth / 2),
                y: String(minY + strokeWidth / 2),
                width: String(width - strokeWidth),
                height: String(height - strokeWidth),
                rx: '3',
                ry: '3',
                fill: 'none',
                stroke: 'var(--cn-comp-avatar-shadow)',
                'stroke-width': String(strokeWidth)
              },
              children: []
            }

            svgElement.children = [bgRectElement, centeringGroup, strokeRectElement]
          } else {
            svgElement.children = [centeringGroup]
          }
        }
      }
    }
  }
}

/**
 * @param {string} svgContent raw SVG as exported from Figma
 * @param {string} fillColor brand hex from the Figma component's description field.
 *   Empty string is legal upstream and yields no background and no border — which
 *   renders as a broken-looking LogoV2. Callers should treat empty as an error.
 */
export function processLogo(svgContent, fillColor) {
  return optimize(svgContent, {
    plugins: [...BASE_PLUGINS, makeBackgroundPlugin(fillColor)]
  }).data
}

/** Note: unlike `themify`, this does NOT touch style="" — matching upstream. */
const replaceWithCurrentColorPlugin = {
  name: 'replaceWithCurrentColor',
  fn: () => ({
    element: {
      enter: node => {
        if (node.attributes?.fill && node.attributes.fill !== 'none') {
          node.attributes.fill = 'currentColor'
        }
        if (node.attributes?.stroke && node.attributes.stroke !== 'none') {
          node.attributes.stroke = 'currentColor'
        }
      }
    }
  })
}

export function processSymbol(svgContent) {
  return optimize(svgContent, {
    plugins: [...BASE_PLUGINS, replaceWithCurrentColorPlugin]
  }).data
}
