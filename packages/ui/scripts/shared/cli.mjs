/**
 * Command-line flags for the backup Figma download scripts (icons.js, logos.js).
 *
 *   --only <name>[,<name>...]   Download just these components (repeatable). Names are matched the
 *                               way files are named: sanitised and lower-cased, ".svg" optional.
 *   --dry-run                   Report what a run would add or prune; write nothing.
 *
 * Dependency-free so it is cheap to import and easy to test.
 */

import { sanitizeFilename, toAssetKey } from './names.mjs'

export const USAGE = [
  'Options:',
  '  --only <name>[,<name>]   Download only these components (repeatable). Skips the orphan prune',
  '                           and only adds to the existing name map, so the diff stays small.',
  '  --dry-run                List what would be added or pruned. Writes nothing.'
].join('\n')

/** Normalise a component or CLI name to the key used for matching ("Arrow Down.svg" -> "arrow_down"). */
export function toMatchKey(name) {
  return toAssetKey(sanitizeFilename(name))
}

/**
 * @param {string[]} argv arguments after the script name
 * @returns {{ only: string[], dryRun: boolean }} `only` holds the raw names as typed
 * @throws {Error} on an unknown flag or a missing value, with the usage text attached
 */
export function parseCliArgs(argv = process.argv.slice(2)) {
  const only = []
  let dryRun = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dry-run') {
      dryRun = true
    } else if (arg === '--only' || arg.startsWith('--only=')) {
      const value = arg === '--only' ? argv[++i] : arg.slice('--only='.length)
      if (!value || value.startsWith('--')) throw new Error(`--only needs a name.\n${USAGE}`)
      only.push(
        ...value
          .split(',')
          .map(v => v.trim())
          .filter(Boolean)
      )
    } else {
      throw new Error(`Unknown argument: ${arg}\n${USAGE}`)
    }
  }

  return { only, dryRun }
}

/**
 * Pick the components named by `only`.
 * @param {{name: string}[]} items components found on the Figma page
 * @param {string[]} only names as typed on the command line
 * @returns {{ selected: object[], missing: string[] }}
 */
export function selectByName(items, only) {
  const wanted = new Map(only.map(name => [toMatchKey(name), name]))
  const selected = items.filter(item => wanted.has(toMatchKey(item.name)))
  const found = new Set(selected.map(item => toMatchKey(item.name)))
  const missing = [...wanted].filter(([key]) => !found.has(key)).map(([, name]) => name)
  return { selected, missing }
}
