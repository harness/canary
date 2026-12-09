/**
 * Shared asset-processing helpers for the publish-ds-icon-logo skill.
 *
 * ──────────────────────────────────────────────────────────────────────────────
 * SINGLE SOURCE OF TRUTH
 *
 * The SVGO pipelines, name rules, name-map template and sort order are NOT
 * defined here. They live in packages/ui/scripts/shared/ and are imported by both
 * this skill and the backup Figma download scripts (packages/ui/scripts/icons.js
 * and logos.js), so the two workflows cannot drift apart. Change them there.
 *
 * What stays here is skill-only: PATHS, stripComponentFill (the official Figma
 * MCP export quirk) and a few utilities.
 *
 * parity-check.mjs still guards the output: it re-derives an already-committed
 * asset from a fresh Figma export (SVG half) and re-renders each committed name
 * map from its own filename list (map half), asserting byte-identity.
 * ──────────────────────────────────────────────────────────────────────────────
 */

import { promises as fs } from 'fs'
import path from 'path'

/**
 * The shared modules import svgo and liquidjs, which live in packages/ui/node_modules.
 * If they are missing (a fresh git worktree has no node_modules), say so plainly
 * instead of letting a raw ERR_MODULE_NOT_FOUND stack trace through.
 */
async function importShared(name) {
  try {
    return await import(new URL(`../../../../packages/ui/scripts/shared/${name}`, import.meta.url).href)
  } catch (err) {
    if (err.code !== 'ERR_MODULE_NOT_FOUND') throw err
    console.error(
      `\n❌ Could not load packages/ui/scripts/shared/${name}\n\n` +
        `  ${err.message}\n\n` +
        `  The shared pipeline needs packages/ui's dependencies installed:\n\n` +
        `      cd packages/ui && pnpm install\n\n` +
        `  A fresh git worktree has no node_modules at all — that is the usual cause.\n`
    )
    process.exit(1)
  }
}

export const { processIcon, processLogo, processSymbol } = await importShared('svg-pipeline.mjs')
export const { renderMap, parseMapFilenames } = await importShared('name-map.mjs')

// Name helpers (dependency-free) are re-exported so existing importers keep working.
export {
  sanitizeFilename,
  toComponentName,
  toAssetKey,
  sortFilenames
} from '../../../../packages/ui/scripts/shared/names.mjs'
export { VALID_NAME, parseArgs } from './names.mjs'

/** Paths are relative to packages/ui/ — every script here must run from there. */
export const PATHS = {
  icon: {
    svgDir: 'src/components/icon-v2/icons',
    map: 'src/components/icon-v2/icon-name-map.ts'
  },
  logo: {
    svgDir: 'src/components/logo-v2/logos',
    map: 'src/components/logo-v2/logo-name-map.ts'
  },
  symbol: {
    svgDir: 'src/components/logo-v2/symbols',
    map: 'src/components/logo-v2/symbol-name-map.ts'
  }
}

/**
 * The official Figma MCP's SVG export (download_assets) includes the component's own
 * frame fill as a full-size <rect> that is the first child of the root <svg> — the orange
 * swatch that makes components visible on the export page. The REST API / exportAsync
 * output the pipelines were built against does not include it. Remove it, and only it:
 * a rect that is the FIRST element after <svg>, equal in size to the root, with no
 * rounded corners. Verified byte-identical to committed output for an icon and a logo.
 */
export function stripComponentFill(svgContent) {
  const root = svgContent.match(/<svg\b[^>]*>/)
  if (!root) return svgContent
  const w = root[0].match(/\bwidth="([^"]+)"/)
  const h = root[0].match(/\bheight="([^"]+)"/)
  if (!w || !h) return svgContent
  const after = svgContent.slice(root.index + root[0].length)
  const rect = after.match(/^\s*<rect\b[^>]*\/>/)
  if (!rect) return svgContent
  const tag = rect[0]
  const same = (attr, v) => new RegExp(`\\b${attr}="${v}"`).test(tag)
  if (!same('width', w[1]) || !same('height', h[1]) || /\brx=/.test(tag)) return svgContent
  return svgContent.slice(0, root.index + root[0].length) + after.slice(rect[0].length)
}

// ─── Small utilities ────────────────────────────────────────────────────────

export async function readIfExists(p) {
  try {
    return await fs.readFile(p, 'utf8')
  } catch (err) {
    if (err.code === 'ENOENT') return null
    throw err
  }
}

/** Fail loudly and early if a script was launched from the wrong directory. */
export async function assertRunFromPackagesUi() {
  const pkg = await readIfExists(path.resolve('package.json'))
  if (!pkg || !JSON.parse(pkg).name?.includes('@harnessio/ui')) {
    throw new Error(
      'This script must be run from packages/ui (it resolves svgo, liquidjs and ' +
        'the src/components paths relative to it).\n' +
        `  cwd is: ${process.cwd()}`
    )
  }
}
