/**
 * Name helpers shared by every script in this skill.
 *
 * The naming rules themselves (sanitizeFilename, toComponentName, toAssetKey,
 * sortFilenames) are defined once in packages/ui/scripts/shared/names.mjs and
 * shared with the backup Figma download scripts. They are re-exported here.
 *
 * Deliberately dependency-free (no svgo, no liquidjs) so the linter can run from
 * any directory. Only skill-only helpers are defined in this file.
 */

export {
  sanitizeFilename,
  toComponentName,
  toAssetKey,
  sortFilenames
} from '../../../../packages/ui/scripts/shared/names.mjs'

/**
 * The naming rule that actually breaks the build: a dot in the name (node.js)
 * or a leading digit (1password) produces an invalid TypeScript import
 * identifier and typecheck fails.
 */
export const VALID_NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

/** Minimal argv parser: --key value, and --flag for booleans. */
export function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue
    const key = argv[i].slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) {
      out[key] = true
    } else {
      out[key] = next
      i++
    }
  }
  return out
}
