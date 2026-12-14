/**
 * Name-map rendering: the single definition of the generated icon, logo and
 * symbol name maps (template, sort and the parser that reads them back).
 *
 * Used by BOTH publishing workflows:
 *   - the Figma download scripts (scripts/icons.js, scripts/logos.js), the backup path
 *   - the publish-ds-icon-logo skill (.claude/skills/publish-ds-icon-logo/scripts/)
 *
 * Rendered through liquidjs so the output is byte-identical across workflows.
 */

import { Liquid } from 'liquidjs'

import { sortFilenames, toAssetKey, toComponentName } from './names.mjs'

const engine = new Liquid()

export const MAP_TEMPLATES = {
  icon: {
    label: 'icon',
    exportName: 'IconNameMapV2',
    importDir: './icons/'
  },
  logo: {
    label: 'logo',
    exportName: 'LogoNameMapV2',
    importDir: './logos/'
  },
  symbol: {
    label: 'symbol',
    exportName: 'SymbolNameMap',
    importDir: './symbols/'
  }
}

/**
 * Rendered through liquidjs with the same template string as upstream, so the
 * output is byte-identical rather than merely similar.
 */
function buildTemplate(kind) {
  const { label, exportName, importDir } = MAP_TEMPLATES[kind]
  return `/**
 * Harness Design System
 * Generated ${label} map - DO NOT EDIT DIRECTLY
 */
{% for asset in assets %}
import {{ asset.componentName }} from '${importDir}{{ asset.filename }}'
{%- endfor %}

export const ${exportName} = {
{%- for asset in assets %}
  {% if asset.assetKey contains '-' %}'{{ asset.assetKey }}'{% else %}{{ asset.assetKey }}{% endif %}: {{ asset.componentName }}{%- unless forloop.last %},
{%- endunless %}
{%- endfor %}
}
`
}

/**
 * Pull the ordered filename list back out of an existing generated map.
 *
 * LOAD-BEARING: the asset list is derived from the COMMITTED MAP, never from a
 * readdir of the svg directory. Those two disagree — the repo carries SVGs on
 * disk that are absent from the maps (orphans from assets removed from the
 * Figma export page whose files were never deleted). Scanning the directory
 * would silently fold every orphan into the map and turn a two-line change into
 * a hundred-line one.
 */
export function parseMapFilenames(mapContent, kind) {
  const { importDir } = MAP_TEMPLATES[kind]
  const escaped = importDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`from '${escaped}(.+?)'`, 'g')
  return [...mapContent.matchAll(re)].map(m => m[1])
}

export async function renderMap(filenames, kind) {
  const assets = sortFilenames(filenames).map(filename => ({
    filename,
    componentName: toComponentName(filename),
    assetKey: toAssetKey(filename)
  }))
  return engine.parseAndRender(buildTemplate(kind), { assets })
}
