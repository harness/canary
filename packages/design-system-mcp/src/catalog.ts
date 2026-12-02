import type { ComponentDoc, ComponentSection, Confidence, GuidelineDoc, GuidelineKind } from './content'

export interface CatalogProp {
  name: string
  member?: string
  type?: string
  required?: boolean
  default?: string
  description?: string
  values?: CatalogPropValue[]
  source?: 'guide'
}

export interface CatalogPropValue {
  name: string
  whenToUse?: string
  whenToNotUse?: string
}

export interface CatalogExample {
  id: string
  name?: string
  code?: string
}

export interface CatalogComponentRecord {
  exportName: string
  import: string
  aliases: string[]
  members?: string[]
  summary: string
  confidence: Confidence
  useWhen: string[]
  avoidWhen: string[]
  related: string[]
  props: CatalogProp[]
  do: string[]
  dont: string[]
  examples: CatalogExample[]
  sourcePath: string
  portalPath?: string
  guidePath?: string
  guide?: string
}

export interface CatalogGuidelineRecord {
  id: string
  kind?: GuidelineKind
  title: string
  summary: string
  body?: string
  rules?: string[]
}

const CONFIDENCE_NOTES: Record<Confidence, string> = {
  stable: 'Reviewed contract. Props and guidance are authoritative.',
  guided:
    'Reviewed usage guide from the design system team. Guidance is authoritative; props combine the guide with the Portal docs table.',
  fallback: 'Harvested from the Portal docs page. Check the installed type declarations before relying on a prop.',
  unreviewed: 'No Portal docs page. Only the import is known; inspect the installed type declarations for props.'
}

function formatProp(prop: CatalogProp): string {
  const required = prop.required ? ' (required)' : ''
  const type = prop.type ? `: \`${prop.type}\`` : ''
  const fallback = prop.default ? `, default \`${prop.default}\`` : ''
  const description = prop.description ? `. ${prop.description}` : ''
  const values = (prop.values ?? [])
    .filter(value => value.whenToUse || value.whenToNotUse)
    .map(value => {
      const use = value.whenToUse ? ` ${value.whenToUse}` : ''
      const avoid = value.whenToNotUse ? ` Not for: ${value.whenToNotUse}` : ''
      return `\n  - \`${value.name}\`:${use}${avoid}`
    })
    .join('')
  return `- \`${prop.name}\`${required}${type}${fallback}${description}${values}`
}

const GUIDE_ONLY_GROUP = 'guide'

function propsSection(record: CatalogComponentRecord): ComponentSection | undefined {
  if (record.props.length === 0) return undefined
  const groups = new Map<string, CatalogProp[]>()
  for (const prop of record.props) {
    const key = prop.source === 'guide' ? GUIDE_ONLY_GROUP : (prop.member ?? '')
    groups.set(key, [...(groups.get(key) ?? []), prop])
  }
  const body = [...groups.entries()]
    .map(([member, props]) => {
      const lines = props.map(formatProp).join('\n')
      if (member === GUIDE_ONLY_GROUP) {
        return `### Listed in the usage guide only\n\nNot in the Portal props table. Confirm which part takes each one against the installed type declarations.\n\n${lines}`
      }
      return member ? `### ${record.exportName}.${member}\n\n${lines}` : lines
    })
    .join('\n\n')
  return { id: 'props', title: 'Props', body }
}

function examplesSection(record: CatalogComponentRecord): ComponentSection | undefined {
  const examples = record.examples.filter(example => example.code)
  if (examples.length === 0) return undefined
  const body = examples.map(example => `\`\`\`tsx\n${example.code}\n\`\`\``).join('\n\n')
  return { id: 'examples', title: 'Examples', body }
}

function guidanceSection(record: CatalogComponentRecord): ComponentSection | undefined {
  const groups: [string, string[]][] = [
    ['Use when', record.useWhen],
    ['Avoid when', record.avoidWhen],
    ['Do', record.do],
    ["Don't", record.dont],
    ['Related', record.related]
  ]
  const body = groups
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => `**${label}**\n\n${items.map(item => `- ${item}`).join('\n')}`)
    .join('\n\n')
  if (!body) return undefined
  return { id: 'guidance', title: 'Guidance', body }
}

function guideSection(record: CatalogComponentRecord): ComponentSection | undefined {
  if (!record.guide) return undefined
  return { id: 'guide', title: 'Usage guide', body: record.guide }
}

const repoPath = (path: string): string => path.replace(/^(\.\.\/)+/, '')

export function componentDocFromRecord(record: CatalogComponentRecord): ComponentDoc {
  const details = [
    record.members?.length ? `Members: ${record.members.join(', ')}` : '',
    record.aliases.length ? `Also known as: ${record.aliases.join(', ')}` : '',
    record.guidePath ? `Guide: ${repoPath(record.guidePath)}` : '',
    record.portalPath ? `Source: ${repoPath(record.portalPath)}` : ''
  ].filter(Boolean)

  const intro = [
    `# ${record.exportName}`,
    record.summary,
    `\`\`\`tsx\n${record.import}\n\`\`\``,
    `Confidence: ${record.confidence}. ${CONFIDENCE_NOTES[record.confidence]}`,
    details.join('\n')
  ]
    .filter(Boolean)
    .join('\n\n')

  const sections = [guidanceSection(record), propsSection(record), examplesSection(record), guideSection(record)].filter(
    (section): section is ComponentSection => Boolean(section)
  )

  return {
    name: record.exportName,
    summary: record.summary,
    confidence: record.confidence,
    aliases: record.aliases,
    intro,
    sections
  }
}

export function guidelineDocFromRecord(record: CatalogGuidelineRecord): GuidelineDoc {
  const body = record.body ?? (record.rules ?? []).map(rule => `- ${rule}`).join('\n')
  return {
    id: record.id,
    kind: record.kind ?? 'foundation',
    title: record.title,
    summary: record.summary,
    body: `# ${record.title}\n\n${body.replace(/^#\s+.+\n+/, '')}`
  }
}
