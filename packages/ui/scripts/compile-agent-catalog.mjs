import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import ts from 'typescript'

export const agentCatalogFormatVersion = 1
export const agentCatalogExampleLineCap = 40
export const agentCatalogExampleCount = 3

const agentCatalogRelativePaths = {
  components: 'catalog/generated/agent/components.json',
  icons: 'catalog/generated/agent/icons.json',
  foundations: 'catalog/generated/agent/foundations.json'
}

const inventoryRelativePath = 'catalog/component-inventory.json'
const aliasesRelativePath = 'catalog/agent-aliases.json'
const synonymsRelativePath = 'catalog/icon-synonyms.json'
const iconNameMapRelativePath = 'src/components/icon-v2/icon-name-map.ts'
const iconV2PortalRelativePath = '../../apps/portal/src/content/docs/components/visual/icon.mdx'
const installationRelativePath = '../../apps/portal/src/content/docs/getting-started/installation.mdx'
const skillRelativeRoot = '../../skills/harness-design-system'
const componentContractsRelativePath = 'dist/component-contracts.json'

const defaultIconImport = 'import { IconV2 } from "@harnessio/ui/components"'
const noiseExportPattern = /(Enum|Context|Map(?:V\d+)?|Props|Type)$/
const stableLifecycles = new Set(['stable', 'piloting'])
const reactHooks = new Set([
  'useState',
  'useEffect',
  'useLayoutEffect',
  'useRef',
  'useMemo',
  'useCallback',
  'useReducer',
  'useContext',
  'useId'
])

function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`
}

function toPosix(filePath) {
  return filePath.split('\\').join('/')
}

function unique(values) {
  const seen = new Set()
  const result = []
  for (const value of values) {
    if (!value || seen.has(value)) continue
    seen.add(value)
    result.push(value)
  }
  return result
}

function defaultImport(exportName) {
  return `import { ${exportName} } from "@harnessio/ui/components"`
}

function rewriteIconV2(code) {
  return code.replace(/IconV2(\s+)icon=/g, 'IconV2$1name=')
}

function readText(path) {
  return readFileSync(path, 'utf8')
}

function recordInput(inputs, packageRoot, absolutePath) {
  if (!existsSync(absolutePath)) return undefined
  const contents = readText(absolutePath)
  inputs.set(toPosix(relative(packageRoot, absolutePath)), contents)
  return contents
}

function parseFrontmatter(mdx) {
  const match = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return {}

  const fields = {}
  for (const line of match[1].split('\n')) {
    const separator = line.indexOf(':')
    if (separator === -1) continue
    const key = line.slice(0, separator).trim()
    let value = line.slice(separator + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    fields[key] = value
  }
  return fields
}

function cleanExample(code) {
  return code
    .split('\n')
    .filter(line => !line.includes('@/components'))
    .join('\n')
    .trim()
}

function extractComponentExamples(mdx) {
  const examples = []
  const pattern = /<DocsPage\.ComponentExample\b[\s\S]*?\bcode=\{`([\s\S]*?)`\}/g
  let match
  let index = 0
  while ((match = pattern.exec(mdx))) {
    index += 1
    const code = rewriteIconV2(cleanExample(match[1]))
    if (!code) continue
    examples.push({
      id: `portal-example-${index}`,
      name: index === 1 ? 'Portal example' : `Portal example ${index}`,
      purpose: 'Harvested from a Portal ComponentExample.',
      code
    })
  }
  return examples
}

function extractFencedBlocks(mdx) {
  const examples = []
  const pattern = /^```(?:typescript jsx|tsx|typescript)\s*\n([\s\S]*?)^```/gm
  let match
  let index = 0
  while ((match = pattern.exec(mdx))) {
    index += 1
    const code = rewriteIconV2(cleanExample(match[1]))
    if (!code) continue
    examples.push({
      id: `portal-fence-${index}`,
      name: `Usage ${index}`,
      purpose: 'Harvested from a Portal fenced example.',
      code
    })
  }
  return examples
}

function extractPortalExamples(mdx) {
  return [...extractComponentExamples(mdx), ...extractFencedBlocks(mdx)]
}

function findClosing(text, openIndex) {
  const open = text[openIndex]
  const close = open === '[' ? ']' : open === '{' ? '}' : ')'
  let depth = 0
  let quote
  for (let index = openIndex; index < text.length; index += 1) {
    const char = text[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = undefined
      continue
    }
    if (char === '"' || char === "'" || char === '`') quote = char
    else if (char === open) depth += 1
    else if (char === close) {
      depth -= 1
      if (depth === 0) return index
    }
  }
  return -1
}

function literalValue(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  return undefined
}

function parseLiteralObjects(arraySource) {
  const file = ts.createSourceFile('props.ts', `const props = ${arraySource}`, ts.ScriptTarget.Latest)
  const declaration = file.statements[0]?.declarationList?.declarations?.[0]
  const array = declaration?.initializer
  if (!array || !ts.isArrayLiteralExpression(array)) return []

  return array.elements.filter(ts.isObjectLiteralExpression).map(object => {
    const fields = {}
    for (const property of object.properties) {
      if (!ts.isPropertyAssignment(property)) continue
      const key = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : undefined
      const value = literalValue(property.initializer)
      if (key && value !== undefined) fields[key] = value
    }
    return fields
  })
}

function headingBefore(mdx, index) {
  const headings = [...mdx.slice(0, index).matchAll(/^#{2,4}\s+(.+?)\s*$/gm)]
  return headings.at(-1)?.[1].replace(/`/g, '').trim()
}

function membersForHeading(heading, exportName, members) {
  if (!heading) return []
  const names = heading
    .split(/\s*(?:&|,|\band\b)\s*/)
    .map(part => (part.startsWith(`${exportName}.`) ? part.slice(exportName.length + 1) : part))
  return names.every(name => members.includes(name)) ? names : []
}

function extractPortalProps(mdx, exportName, members) {
  const props = []
  const pattern = /<DocsPage\.PropsTable\b/g
  let match
  while ((match = pattern.exec(mdx))) {
    const propsAttribute = mdx.indexOf('props={', match.index)
    const arrayStart = propsAttribute === -1 ? -1 : mdx.indexOf('[', propsAttribute)
    const tagEnd = mdx.indexOf('/>', match.index)
    if (arrayStart === -1 || (tagEnd !== -1 && arrayStart > tagEnd)) continue
    const arrayEnd = findClosing(mdx, arrayStart)
    if (arrayEnd === -1) continue

    const tableMembers = membersForHeading(headingBefore(mdx, match.index), exportName, members)
    for (const fields of parseLiteralObjects(mdx.slice(arrayStart, arrayEnd + 1))) {
      if (typeof fields.name !== 'string') continue
      for (const member of tableMembers.length ? tableMembers : [undefined]) {
        props.push({
          name: fields.name,
          ...(member ? { member } : {}),
          ...(typeof fields.value === 'string' ? { type: fields.value } : {}),
          required: fields.required === true,
          ...(fields.defaultValue !== undefined ? { default: String(fields.defaultValue) } : {}),
          ...(typeof fields.description === 'string' ? { description: fields.description.trim() } : {})
        })
      }
    }
    pattern.lastIndex = arrayEnd
  }
  return props
}

function usesDemoOnlyHooks(code) {
  return [...code.matchAll(/\b(use[A-Z][A-Za-z0-9]*)\s*\(/g)].some(([, hook]) => !reactHooks.has(hook))
}

function selectStarterExamples(examples, exportName) {
  const seen = new Set()
  let candidates = examples.filter(example => {
    const code = example.code ?? ''
    if (!code || seen.has(code) || usesDemoOnlyHooks(code)) return false
    seen.add(code)
    return true
  })
  const lineCount = example => example.code.split('\n').length
  const fitting = candidates.filter(example => lineCount(example) <= agentCatalogExampleLineCap)
  if (fitting.length === 0) {
    const shortest = candidates.reduce(
      (best, example) => (!best || lineCount(example) < lineCount(best) ? example : best),
      undefined
    )
    return shortest ? [shortest] : []
  }
  candidates = fitting
  const starter = candidates
    .filter(example => example.code.includes(`<${exportName}`))
    .reduce(
      (shortest, example) => (!shortest || lineCount(example) < lineCount(shortest) ? example : shortest),
      undefined
    )
  const ordered = starter ? [starter, ...candidates.filter(example => example !== starter)] : candidates
  return ordered.slice(0, agentCatalogExampleCount)
}

function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
}

function bulletItems(block) {
  const items = []
  for (const line of block.split('\n')) {
    if (/^\s*(---|#)/.test(line)) break
    const bullet = line.match(/^\s*[-*]\s+(.*)$/)
    if (bullet) items.push(bullet[1].trim())
    else if (items.length && line.trim()) items[items.length - 1] += ` ${line.trim()}`
  }
  return items
}

function headingSections(markdown) {
  const matches = [...markdown.matchAll(/^(#{2,3})\s+(.+?)\s*$/gm)]
  return matches.map((match, index) => {
    const level = match[1].length
    const next = matches.slice(index + 1).find(candidate => candidate[1].length <= level)
    return {
      level,
      title: match[2],
      start: match.index,
      bodyStart: match.index + match[0].length,
      end: next ? next.index : markdown.length
    }
  })
}

function sectionItems(markdown, titlePattern) {
  return headingSections(markdown)
    .filter(section => titlePattern.test(section.title))
    .flatMap(section => bulletItems(markdown.slice(section.bodyStart, section.end)))
}

function labelledList(markdown, label) {
  const start = markdown.indexOf(`**${label}:**`)
  if (start === -1) return []
  const rest = markdown.slice(start + label.length + 5)
  const end = rest.search(/\n\s*\n(?!\s*[-*]\s)|\n#{1,6}\s|\n---/)
  return bulletItems(end === -1 ? rest : rest.slice(0, end))
}

const skillDoPattern = /^(✅\s*)?Do$/
const skillDontPattern = /^(❌\s*)?(Don't|Do not)$/
const skillGuideDropPattern = /^(Contents|Do's and Don'ts|Do|Do not)$/

function guideBody(pattern) {
  const body = stripFrontmatter(pattern)
    .replace(/^#\s+.+\n/, '')
    .replace(/^>.*\n(>.*\n)*/m, '')
  const dropped = headingSections(body).filter(
    section => section.level === 2 && skillGuideDropPattern.test(section.title)
  )
  let result = body
  for (const section of [...dropped].reverse()) {
    result = result.slice(0, section.start) + result.slice(section.end)
  }
  return result
    .replace(/^---\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function enumType(values) {
  return values.map(value => `'${value.name}'`).join(' | ')
}

function formatDefault(value) {
  return typeof value === 'string' ? value : JSON.stringify(value)
}

function normalizeValues(values) {
  return (values ?? []).map(value => (typeof value === 'string' ? { name: value } : value))
}

function projectValue(value) {
  return {
    name: value.name,
    ...(value.description ? { description: value.description } : {}),
    ...(value.whenToUse ? { whenToUse: value.whenToUse } : {}),
    ...(value.whenToNotUse ? { whenToNotUse: value.whenToNotUse } : {})
  }
}

function projectContractProp(prop, member) {
  const values = normalizeValues(prop.values)
  return {
    name: prop.name,
    ...(member ? { member } : {}),
    type: values.length && (prop.type === 'enum' || /^[A-Z]\w*$/.test(prop.type ?? '')) ? enumType(values) : prop.type,
    required: prop.required === true,
    ...(prop.default !== undefined ? { default: formatDefault(prop.default) } : {}),
    ...(prop.description ? { description: prop.description } : {}),
    ...(values.some(value => value.description || value.whenToUse || value.whenToNotUse)
      ? { values: values.map(projectValue) }
      : {})
  }
}

function readComponentContracts(contractsPath, packageRoot, inputs) {
  const contents = recordInput(inputs, packageRoot, contractsPath)
  if (contents === undefined) return undefined
  try {
    return JSON.parse(contents).components ?? {}
  } catch (error) {
    throw new Error(`Invalid component contracts ${toPosix(relative(packageRoot, contractsPath))}: ${error.message}`)
  }
}

function contractProps(componentContracts, exportName) {
  const props = []
  for (const [id, entries] of Object.entries(componentContracts ?? {})) {
    if (id !== exportName && !id.startsWith(`${exportName}.`)) continue
    const member = id === exportName ? undefined : id.slice(exportName.length + 1)
    for (const prop of entries) props.push(projectContractProp(prop, member))
  }
  return props
}

function isScaffold(source) {
  return source.includes('TODO(designer)')
}

function folderKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function mergeGuideProps(portalProps, guideProps) {
  const propKey = prop => `${prop.member ?? ''}.${prop.name}`
  const guideFor = prop =>
    guideProps.find(guide => propKey(guide) === propKey(prop)) ??
    guideProps.find(guide => !guide.member && guide.name === prop.name)
  const matched = new Set()
  const merged = portalProps.map(prop => {
    const guide = guideFor(prop)
    if (!guide) return prop
    matched.add(guide)
    return {
      ...prop,
      type: guide.type ?? prop.type,
      required: prop.required || guide.required,
      ...(prop.default === undefined && guide.default !== undefined ? { default: guide.default } : {}),
      ...(guide.description ? { description: guide.description } : {}),
      ...(guide.values ? { values: guide.values } : {})
    }
  })
  return [...merged, ...guideProps.filter(prop => !matched.has(prop))]
}

function relatedFrom(texts, exportNames, self) {
  const names = texts.flatMap(text => [...text.matchAll(/\*\*([A-Z][A-Za-z0-9]*)\*\*/g)].map(match => match[1]))
  return unique(names.filter(name => name !== self && exportNames.has(name)))
}

function readSkillGuides(skillRoot, packageRoot, inputs, exportNames, componentContracts) {
  const guides = new Map()
  if (!existsSync(skillRoot)) return guides
  const exportByKey = new Map([...exportNames].map(name => [folderKey(name), name]))
  for (const entry of readdirSync(skillRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const exportName = exportByKey.get(folderKey(entry.name))
    if (!exportName) continue
    const folder = join(skillRoot, entry.name)
    const skillSource = recordInput(inputs, packageRoot, join(folder, 'SKILL.md'))
    if (skillSource === undefined) continue
    const pattern = recordInput(inputs, packageRoot, join(folder, 'references/pattern.md')) ?? ''
    if (isScaffold(skillSource) || isScaffold(pattern)) continue
    const frontmatter = parseFrontmatter(skillSource)
    const useWhen = labelledList(pattern, 'Use when')
    guides.set(exportName, {
      guidePath: toPosix(relative(packageRoot, folder)),
      summary: frontmatter.description,
      useWhen: useWhen.length ? useWhen : frontmatter['use-when'] ? [frontmatter['use-when']] : [],
      avoidWhen: labelledList(pattern, 'Do not use when'),
      do: sectionItems(pattern, skillDoPattern),
      dont: sectionItems(pattern, skillDontPattern),
      props: contractProps(componentContracts, exportName),
      guide: pattern ? guideBody(pattern) : undefined
    })
  }
  return guides
}

function markdownFiles(folder) {
  return readdirSync(folder, { recursive: true })
    .map(toPosix)
    .filter(name => name.endsWith('.md'))
    .sort()
}

function readSkillDocs(skillRoot, packageRoot, inputs) {
  const docs = []
  const add = (absolutePath, id, kind) => {
    const source = recordInput(inputs, packageRoot, absolutePath)
    if (source === undefined) return
    const frontmatter = parseFrontmatter(source)
    const body = stripFrontmatter(source).trim()
    const heading = body.match(/^#\s+(.+)$/m)?.[1]
    docs.push({
      id,
      kind,
      title: frontmatter.title || heading || id,
      summary: frontmatter.description || '',
      body,
      sourcePath: toPosix(relative(packageRoot, absolutePath))
    })
  }
  add(join(skillRoot, 'rules.md'), 'rules', 'rules')
  for (const kind of ['foundations', 'patterns']) {
    const folder = join(skillRoot, kind)
    if (!existsSync(folder)) continue
    for (const file of markdownFiles(folder)) {
      add(join(folder, file), basename(file, '.md'), kind === 'foundations' ? 'foundation' : 'pattern')
    }
  }
  return docs
}

function categoryFromPortal(portalPath) {
  const match = (portalPath || '').match(/components\/([^/]+)\//)
  return match?.[1]
}

function isSearchableComponent(component) {
  if (noiseExportPattern.test(component.exportName)) return false
  if (component.recommendedDisposition === 'part-of-family' && !component.portalDoc) return false
  return true
}

function resolvePortalPath(packageRoot, component) {
  if (component.exportName === 'IconV2') return join(packageRoot, iconV2PortalRelativePath)
  if (!component.portalDoc) return undefined
  return join(packageRoot, component.portalDoc)
}

function harvestMembersFromSource(source, exportName) {
  const marker = `export const ${exportName} = {`
  const start = source.indexOf(marker)
  if (start === -1) return []

  let depth = 1
  let index = start + marker.length
  while (index < source.length && depth > 0) {
    const char = source[index]
    if (char === '{') depth += 1
    else if (char === '}') depth -= 1
    index += 1
  }

  const body = source.slice(start + marker.length, index - 1)
  return unique([...body.matchAll(/^\s*([A-Z][A-Za-z0-9]*)\s*(?::|,|$)/gm)].map(match => match[1]))
}

function harvestMembersFromExamples(examples, exportName) {
  const pattern = new RegExp(`${exportName}\\.([A-Z][A-Za-z0-9]*)`, 'g')
  const members = []
  for (const example of examples) {
    const code = example.code ?? ''
    for (const match of code.matchAll(pattern)) members.push(match[1])
  }
  return unique(members)
}

function readContract(packageRoot, component, inputs) {
  if (!component.contractPath) return undefined
  const contractPath = join(packageRoot, component.contractPath)
  const contents = recordInput(inputs, packageRoot, contractPath)
  if (contents === undefined) return undefined
  try {
    return JSON.parse(contents)
  } catch (error) {
    throw new Error(`Invalid contract ${component.contractPath}: ${error.message}`)
  }
}

function aliasesFor(component, contract, aliasMap) {
  return unique([...(contract?.identity?.aliases ?? []), ...(aliasMap[component.exportName] ?? [])])
}

function projectProps(contract) {
  const fromProperties = (contract.properties ?? [])
    .filter(property => property.bindings?.react?.kind === 'prop')
    .map(property => ({
      name: property.bindings.react.name ?? property.name,
      type:
        property.type === 'enum' && property.values?.length
          ? enumType(normalizeValues(property.values))
          : property.type,
      ...(property.values ? { values: normalizeValues(property.values).map(projectValue) } : {}),
      ...(property.default !== undefined ? { default: formatDefault(property.default) } : {}),
      ...(property.description ? { description: property.description } : {})
    }))

  const fromExtensions = (contract.surfaces?.react?.extensions ?? [])
    .filter(extension => extension.binding?.kind === 'prop')
    .map(extension => ({
      name: extension.binding.name ?? extension.name,
      type: extension.type,
      ...(extension.default !== undefined ? { default: formatDefault(extension.default) } : {}),
      ...(extension.description ? { description: extension.description } : {})
    }))

  const seen = new Set()
  const props = []
  for (const prop of [...fromProperties, ...fromExtensions]) {
    if (seen.has(prop.name)) continue
    seen.add(prop.name)
    props.push(prop)
  }
  return props
}

function projectExamples(contract) {
  return (contract.examples ?? []).map(example => ({
    id: example.id,
    name: example.name,
    purpose: example.purpose,
    ...(example.status === 'recommended' ? { recommended: true } : {}),
    ...(example.references?.code ? { code: rewriteIconV2(example.references.code) } : {})
  }))
}

function usageStatements(items) {
  return (items ?? []).map(item => (typeof item === 'string' ? item : item.statement)).filter(Boolean)
}

function withSharedFields(component, aliases, extra, rest) {
  return {
    id: component.id,
    exportName: component.exportName,
    import: rest.import,
    package: '@harnessio/ui',
    family: component.family,
    ...(extra.category ? { category: extra.category } : {}),
    aliases,
    ...(extra.members?.length ? { members: extra.members } : {}),
    summary: rest.summary,
    confidence: rest.confidence,
    useWhen: rest.useWhen ?? [],
    avoidWhen: rest.avoidWhen ?? [],
    related: rest.related ?? [],
    props: rest.props ?? [],
    do: rest.do ?? [],
    dont: rest.dont ?? [],
    examples: rest.examples ?? [],
    ...(rest.constraints ? { constraints: rest.constraints } : {}),
    ...(rest.migrations?.length ? { migrations: rest.migrations } : {}),
    sourcePath: component.sourcePath,
    ...(extra.portalPath ? { portalPath: extra.portalPath } : {}),
    ...(rest.guidePath ? { guidePath: rest.guidePath } : {}),
    ...(rest.guide ? { guide: rest.guide } : {}),
    ...(rest.contractVersion ? { contractVersion: rest.contractVersion } : {})
  }
}

function projectStable(component, contract, aliases, extra) {
  return withSharedFields(component, aliases, extra, {
    import: contract.surfaces?.react?.import ?? defaultImport(component.exportName),
    summary: contract.identity?.summary ?? `${component.exportName} in the ${component.family} family.`,
    confidence: 'stable',
    useWhen: contract.semantics?.useWhen ?? [],
    avoidWhen: contract.semantics?.avoidWhen ?? [],
    related: contract.usage?.relatedComponents ?? [],
    props: projectProps(contract),
    do: usageStatements(contract.usage?.do),
    dont: usageStatements(contract.usage?.dont),
    examples: projectExamples(contract),
    ...(contract.constraints
      ? {
          constraints: {
            exhaustive: Boolean(contract.constraints.exhaustive),
            dimensions: contract.constraints.dimensions ?? [],
            combinations: contract.constraints.combinations ?? []
          }
        }
      : {}),
    migrations: (contract.migrations ?? []).map(item => ({
      id: item.id,
      instructions: item.instructions
    })),
    contractVersion: contract.contractVersion
  })
}

function projectFallback(component, aliases, extra) {
  return withSharedFields(component, aliases, extra, {
    import: defaultImport(component.exportName),
    summary: extra.summary || `${component.exportName} in the ${component.family} family.`,
    confidence: 'fallback',
    props: extra.props ?? [],
    examples: selectStarterExamples(extra.examples ?? [], component.exportName)
  })
}

function projectGuided(component, aliases, extra, guide, related) {
  return withSharedFields(component, aliases, extra, {
    import: defaultImport(component.exportName),
    summary: guide.summary || extra.summary || `${component.exportName} in the ${component.family} family.`,
    confidence: 'guided',
    useWhen: guide.useWhen,
    avoidWhen: guide.avoidWhen,
    related,
    props: mergeGuideProps(extra.props ?? [], guide.props),
    do: guide.do,
    dont: guide.dont,
    examples: selectStarterExamples(extra.examples ?? [], component.exportName),
    guidePath: guide.guidePath,
    guide: guide.guide
  })
}

function projectUnreviewed(component, aliases, extra) {
  return withSharedFields(component, aliases, extra, {
    import: defaultImport(component.exportName),
    summary: `${component.exportName} in the ${component.family} family.`,
    confidence: 'unreviewed',
    props: extra.props ?? []
  })
}

function parseIconNames(source) {
  const start = source.indexOf('export const IconNameMapV2')
  const body = start === -1 ? source : source.slice(start)
  return unique([...body.matchAll(/^\s+'?([a-z0-9-]+)'?\s*:/gm)].map(match => match[1]))
}

function hashInputs(inputs) {
  const hash = createHash('sha256')
  for (const [relativePath, contents] of [...inputs.entries()].sort(([left], [right]) => left.localeCompare(right))) {
    hash.update(relativePath)
    hash.update('\n')
    hash.update(contents)
    hash.update('\n')
  }
  return hash.digest('hex')
}

function envelope(records, sourceInventoryCount, sourceSha256) {
  return {
    formatVersion: agentCatalogFormatVersion,
    sourceInventoryCount,
    sourceSha256,
    records
  }
}

function compileFoundations(installationMdx, skillDocs) {
  const frontmatter = installationMdx ? parseFrontmatter(installationMdx) : {}
  return [
    {
      id: 'installation',
      title: frontmatter.title || 'Installation',
      summary: frontmatter.description || 'Install @harnessio/ui and import the Canary stylesheet.',
      rules: [
        'Install with `pnpm add @harnessio/ui`.',
        'Peer dependency: React 17 or later (`react >= 17`).',
        'Import `@harnessio/ui/styles.css` once in the app entry.'
      ]
    },
    ...skillDocs
  ]
}

export function compileAgentCatalog({
  packageRoot,
  skillRoot = join(packageRoot, skillRelativeRoot),
  contractsPath = join(packageRoot, componentContractsRelativePath),
  requireContracts = false,
  write = false
}) {
  const inputs = new Map()
  const inventoryContents = recordInput(inputs, packageRoot, join(packageRoot, inventoryRelativePath))
  if (inventoryContents === undefined) {
    throw new Error(`Missing component inventory at ${inventoryRelativePath}`)
  }

  const inventory = JSON.parse(inventoryContents)
  const aliasMap = JSON.parse(recordInput(inputs, packageRoot, join(packageRoot, aliasesRelativePath)) ?? '{}')
  const synonymMap = JSON.parse(recordInput(inputs, packageRoot, join(packageRoot, synonymsRelativePath)) ?? '{}')
  const iconNameMapSource = recordInput(inputs, packageRoot, join(packageRoot, iconNameMapRelativePath)) ?? ''
  const installationMdx = recordInput(inputs, packageRoot, join(packageRoot, installationRelativePath))
  const componentContracts = readComponentContracts(contractsPath, packageRoot, inputs)
  if (componentContracts === undefined && requireContracts) {
    throw new Error(
      `Missing ${toPosix(relative(packageRoot, contractsPath))}. Build @harnessio/ui first: it emits the props the skill guides use.`
    )
  }
  const exportNames = new Set((inventory.components ?? []).map(component => component.exportName))
  const skillGuides = readSkillGuides(skillRoot, packageRoot, inputs, exportNames, componentContracts)
  const skillDocs = readSkillDocs(skillRoot, packageRoot, inputs)

  const componentRecords = []
  for (const component of inventory.components ?? []) {
    if (!isSearchableComponent(component)) continue

    const contract = readContract(packageRoot, component, inputs)
    const portalAbsolutePath = resolvePortalPath(packageRoot, component)
    const portalMdx = portalAbsolutePath ? recordInput(inputs, packageRoot, portalAbsolutePath) : undefined
    const sourceContents = recordInput(inputs, packageRoot, join(packageRoot, component.sourcePath))
    const aliases = aliasesFor(component, contract, aliasMap)
    const portalPath = portalMdx
      ? component.exportName === 'IconV2'
        ? iconV2PortalRelativePath
        : toPosix(component.portalDoc)
      : undefined
    const examples = portalMdx ? extractPortalExamples(portalMdx) : []
    const members = unique([
      ...(sourceContents ? harvestMembersFromSource(sourceContents, component.exportName) : []),
      ...harvestMembersFromExamples(examples, component.exportName)
    ])
    const portalProps = portalMdx ? extractPortalProps(portalMdx, component.exportName, members) : []
    const typeProps = contractProps(componentContracts, component.exportName)
    const extra = {
      category: categoryFromPortal(portalPath),
      members: unique([...members, ...typeProps.map(prop => prop.member).filter(Boolean)]),
      props: mergeGuideProps(portalProps, typeProps),
      portalPath,
      examples,
      summary: portalMdx ? parseFrontmatter(portalMdx).description : undefined
    }

    const lifecycle = contract?.lifecycle?.status
    if (contract && stableLifecycles.has(lifecycle)) {
      componentRecords.push(projectStable(component, contract, aliases, extra))
      continue
    }

    const guide = skillGuides.get(component.exportName)
    if (guide) {
      const related = relatedFrom(guide.avoidWhen, exportNames, component.exportName)
      componentRecords.push(projectGuided(component, aliases, extra, guide, related))
      continue
    }

    if (portalMdx !== undefined) {
      componentRecords.push(projectFallback(component, aliases, extra))
      continue
    }

    componentRecords.push(projectUnreviewed(component, aliases, extra))
  }

  const iconRecords = parseIconNames(iconNameMapSource).map(name => ({
    name,
    import: defaultIconImport,
    usage: `<IconV2 name="${name}" />`,
    synonyms: synonymMap[name] ?? []
  }))

  const foundationRecords = compileFoundations(installationMdx, skillDocs)
  const sourceInventoryCount = (inventory.components ?? []).length
  const sourceSha256 = hashInputs(inputs)
  const files = {
    [agentCatalogRelativePaths.components]: json(envelope(componentRecords, sourceInventoryCount, sourceSha256)),
    [agentCatalogRelativePaths.icons]: json(envelope(iconRecords, sourceInventoryCount, sourceSha256)),
    [agentCatalogRelativePaths.foundations]: json(envelope(foundationRecords, sourceInventoryCount, sourceSha256))
  }

  if (write) {
    for (const [relativePath, contents] of Object.entries(files)) {
      const outputPath = join(packageRoot, relativePath)
      mkdirSync(dirname(outputPath), { recursive: true })
      writeFileSync(outputPath, contents)
    }
  }

  return {
    files,
    catalog: {
      components: componentRecords,
      icons: iconRecords,
      foundations: foundationRecords
    },
    sourceSha256
  }
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isCli) {
  const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
  const write = process.argv.includes('--write')
  const requireContracts = process.argv.includes('--require-contracts')
  const result = compileAgentCatalog({ packageRoot, write, requireContracts })
  console.log(
    `${write ? 'Generated' : 'Compiled'} agent catalog: ${result.catalog.components.length} components, ${result.catalog.icons.length} icons`
  )
}
