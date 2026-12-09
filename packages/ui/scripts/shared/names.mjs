/**
 * Name helpers: the single definition of how a Figma component name becomes a
 * file name, a TypeScript identifier and a name-map key.
 *
 * Used by BOTH publishing workflows:
 *   - the Figma download scripts (scripts/icons.js, scripts/logos.js), the backup path
 *   - the publish-ds-icon-logo skill (.claude/skills/publish-ds-icon-logo/scripts/)
 *
 * Deliberately dependency-free (no svgo, no liquidjs) so the skill's linter can
 * import it from any directory. Do not fork these rules into another file: change
 * them here and both workflows move together.
 */

/** Figma component name (e.g. `.agent-dlc`) -> on-disk basename (`agent-dlc`). */
export function sanitizeFilename(name) {
  return name
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/[^\w\-_.]/g, '')
    .replace(/^\./, '') // Remove leading period/fullstop
    .toLowerCase()
}

/** `agent-dlc.svg` -> `AgentDlc` (the TS import identifier). */
export function toComponentName(filename) {
  return filename
    .replace(/\.svg$/, '')
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('')
}

/** `agent-dlc.svg` -> `agent-dlc` (the map key consumers use). */
export function toAssetKey(filename) {
  return filename.replace(/\.svg$/, '').toLowerCase()
}

/**
 * The map sort. Sorts on the FULL filename including `.svg`, which is why
 * `aws-ec2.svg` precedes `aws.svg`. Verified against all three committed maps.
 */
export function sortFilenames(filenames) {
  return [...filenames].sort((a, b) => a.localeCompare(b))
}
