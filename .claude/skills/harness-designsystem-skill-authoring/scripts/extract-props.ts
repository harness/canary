/**
 * Derive a props.json skeleton from canary component source using the TypeScript compiler API.
 * Usage: tsx extract-props.ts <ExportName> <path/to/component.tsx> [canaryRoot]
 * Compound components: pass dotted parts, comma separated (Table.Root,Table.Row). Props are merged by name; each
 * prop carries `parts` (where it is set) so descriptions and the lint can name the part.
 * --include-from pkg,pkg: keep props declared in those packages (thin wrappers like Command over cmdk). Default excludes all node_modules props.
 * Writes JSON to stdout. Judgment fields are emitted as "TODO(designer): ..." and fail the lint until filled.
 */
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

// --include-from pkg1,pkg2 (opt-in): also treat props declared in these node_modules packages as the component's own.
const rawArgs = process.argv.slice(2)
const incIdx = rawArgs.indexOf('--include-from')
const includeFrom = incIdx >= 0 ? (rawArgs[incIdx + 1] ?? '').split(',').filter(Boolean) : []
if (incIdx >= 0) rawArgs.splice(incIdx, 2)
const [exportName, componentFile, canaryRootArg] = rawArgs
if (!exportName || !componentFile) {
  console.error('usage: extract-props <ExportName> <component.tsx> [canaryRoot]')
  process.exit(1)
}
const canaryRoot = path.resolve(canaryRootArg ?? process.env.CANARY_ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..'))
const uiRoot = path.join(canaryRoot, 'packages/ui')
const ts: typeof import('typescript') = createRequire(path.join(canaryRoot, 'package.json'))('typescript')

const cfgPath = path.join(uiRoot, 'tsconfig.json')
const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile)
const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, uiRoot)
const file = path.resolve(componentFile)
if (!ts.sys.fileExists(file)) throw new Error(`source file not found: ${file} (is it a folder? pass the .tsx that exports ${exportName})`)
const program = ts.createProgram({ rootNames: [file], options: { ...parsed.options, noEmit: true, types: [] } })
const checker = program.getTypeChecker()
const sf = program.getSourceFile(file)!
const modSym = checker.getSymbolAtLocation(sf)!
const extractOne = (spec: string): any[] => {
  // Dotted names (Table.Row) address a part of a compound export; the part's component is declared as <Parent><Part> in the file.
  const [parentName, partName] = spec.split('.')
  const exp = checker.getExportsOfModule(modSym).find(s => s.name === parentName)
  if (!exp) throw new Error(`export ${parentName} not found in ${file}`)
  let expType = checker.getTypeOfSymbolAtLocation(exp, sf)
  if (partName) {
    const part = expType.getProperty(partName)
    if (!part) throw new Error(`part ${partName} not found on ${parentName}`)
    expType = checker.getTypeOfSymbolAtLocation(part, sf)
  }
  const declName = partName ? `${parentName}${partName}` : spec

  // Props type = first parameter of the first call signature.
  const sig = expType.getCallSignatures()[0]
  if (!sig) throw new Error('no call signature: this is a compound component. Pass dotted parts, e.g. --parts Root,Item (scaffold) or --export Name.Part')
  const paramSym = sig.getParameters()[0]
  let propsType = checker.getTypeOfSymbolAtLocation(paramSym, sf)
  propsType = checker.getApparentType(checker.getBaseConstraintOfType(propsType) ?? propsType)

  // Defaults: cva defaultVariants + destructuring defaults in the component body.
  const defaults: Record<string, string> = {}
  const walk = (n: import('typescript').Node) => {
    if (ts.isPropertyAssignment(n) && n.name.getText() === 'defaultVariants' && ts.isObjectLiteralExpression(n.initializer))
      for (const p of n.initializer.properties)
        if (ts.isPropertyAssignment(p)) defaults[p.name.getText()] = p.initializer.getText().replace(/^['"]|['"]$/g, '')
    ts.forEachChild(n, walk)
  }
  // Defaults live where the component is declared, which may differ from the file that exports it (index.ts re-exports).
  const declSf = sig.declaration?.getSourceFile()
  const dsf = declSf && !/node_modules|typescript\/lib\//.test(declSf.fileName) ? declSf : sf
  walk(dsf)
  // Destructuring defaults: only inside the exported component's own declaration (not sibling components in the file).
  const walkBindings = (n: import('typescript').Node) => {
    if (ts.isBindingElement(n) && n.initializer && ts.isIdentifier(n.name))
      defaults[n.name.text] = n.initializer.getText().replace(/^['"]|['"]$/g, '')
    ts.forEachChild(n, walkBindings)
  }
  dsf.forEachChild(function find(n) {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && [declName, `${declName}WithRef`, `${declName}Component`].includes(n.name.text)) walkBindings(n)
    else ts.forEachChild(n, find)
  })

  // JSDoc harvest (tsx-as-source experiment). Reads /** ... @whenToUse ... @whenToNotUse ... */ blocks written
  // on cva `variants: { <prop>: { <value>: '...' } }` keys, and on members of inline string-literal unions in
  // interface/type properties. Prop key doc = prop description; value key/member doc = per-value guidance.
  type Doc = { description?: string; whenToUse?: string; whenToNotUse?: string }
  const docFor = (n: import('typescript').Node, from: number = n.getFullStart()): Doc | undefined => {
    const full = n.getSourceFile().getFullText()
    const block = (ts.getLeadingCommentRanges(full, from) ?? []).filter(r => full.startsWith('/**', r.pos)).pop()
    if (!block) return undefined
    const body = full.slice(block.pos + 3, block.end - 2).split('\n').map(l => l.replace(/^\s*\*? ?/, '')).join('\n')
    const out: Doc = {}
    for (const part of body.split(/^(?=@)/m)) {
      const m = part.match(/^@(whenToUse|whenToNotUse)\s+([\s\S]*)$/)
      const text = (m ? m[2] : part).replace(/\s+/g, ' ').trim()
      if (!text) continue
      if (m) out[m[1] as 'whenToUse' | 'whenToNotUse'] = text
      else if (!part.startsWith('@')) out.description = text
    }
    return out
  }
  const propDocs = new Map<string, Doc>()
  const valueDocs = new Map<string, Map<string, Doc>>()
  const keyName = (n: import('typescript').PropertyName) => (ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : n.getText())
  // Docs are keyed by prop name for the whole file. First wins; warn when a same-named prop elsewhere documents the value differently.
  const setVal = (prop: string, vals: Map<string, Doc>, value: string, vd: Doc) => {
    const prev = vals.get(value)
    if (!prev) vals.set(value, vd)
    else if (prev.whenToUse !== vd.whenToUse || prev.whenToNotUse !== vd.whenToNotUse) console.warn(`warn: "${prop}" value "${value}" is documented differently on another declaration; keeping the first`)
  }
  // Collect per-value docs from a prop's type node: inline unions, and exported aliases (e.g. `theme?: StatusBadgeTheme`) resolved to their declaration.
  const walkValues = (pn: string, vals: Map<string, Doc>, t: import('typescript').TypeNode, from: number): void => {
    if (ts.isUnionTypeNode(t)) return t.types.forEach((m, i) => walkValues(pn, vals, m, i ? t.types[i - 1].end : t.getFullStart()))
    if (ts.isParenthesizedTypeNode(t)) return walkValues(pn, vals, t.type, from)
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) {
      const vd = docFor(t, from)
      if (vd) setVal(pn, vals, t.literal.text, vd)
    } else if (ts.isTypeReferenceNode(t)) {
      const sym = checker.getSymbolAtLocation(t.typeName)
      const real = sym && (sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym)
      const alias = real?.declarations?.find(ts.isTypeAliasDeclaration)
      if (alias) walkValues(pn, vals, alias.type, alias.type.getFullStart())
    }
  }
  const harvest = (n: import('typescript').Node) => {
    if (ts.isPropertyAssignment(n) && keyName(n.name) === 'variants' && ts.isObjectLiteralExpression(n.initializer)) {
      for (const p of n.initializer.properties) {
        if (!ts.isPropertyAssignment(p) || !ts.isObjectLiteralExpression(p.initializer)) continue
        const pn = keyName(p.name)
        const pd = docFor(p)
        if (pd?.description && !propDocs.has(pn)) propDocs.set(pn, pd)
        const vals = valueDocs.get(pn) ?? new Map<string, Doc>()
        for (const v of p.initializer.properties) {
          const vd = ts.isPropertyAssignment(v) ? docFor(v) : undefined
          if (vd) setVal(pn, vals, keyName(v.name!), vd)
        }
        valueDocs.set(pn, vals)
      }
    }
    if (ts.isPropertySignature(n) && n.type) {
      const pn = keyName(n.name)
      const vals = valueDocs.get(pn) ?? new Map<string, Doc>()
      walkValues(pn, vals, n.type, n.type.getFullStart())
      valueDocs.set(pn, vals)
    }
    ts.forEachChild(n, harvest)
  }
  harvest(dsf)

  const isOwn = (s: import('typescript').Symbol) =>
    (s.declarations ?? []).some(d => {
      const f = d.getSourceFile().fileName
      if (includeFrom.some(pkg => f.includes(`/node_modules/${pkg}/`))) return true
      return !f.includes('node_modules') && !/typescript\/lib\//.test(f)
    })

  const props: any[] = []
  for (const s of checker.getPropertiesOfType(propsType)) {
    if (!isOwn(s) || s.name === 'ref' || s.name === 'children') continue
    const declared = checker.typeToString(checker.getTypeOfSymbolAtLocation(s, sf))
    const t = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(s, sf))
    const optional = !!(s.flags & ts.SymbolFlags.Optional)
    const doc = ts.displayPartsToString(s.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim()
    const prop: any = { name: s.name, type: 'string', description: doc || propDocs.get(s.name)?.description || 'TODO(designer): describe what this prop is for and how to choose its value.' }
    const members = t.isUnion() ? t.types : [t]
    const lits = members.filter(m => m.isStringLiteral() || m.isNumberLiteral()) as any[]
    const bool = members.some(m => m.flags & ts.TypeFlags.BooleanLiteral)
    // `'asc' | 'desc' | false`: false means "none", described in the guide, not an enum value.
    const nonFalse = members.filter(m => !(m.flags & ts.TypeFlags.Undefined) && !((m.flags & ts.TypeFlags.BooleanLiteral) && checker.typeToString(m) === 'false'))
    if (lits.length > 40) prop.type = 'string' // huge unions (icon names) stay free-form; see notes in the guide
    else if (/\bReact(Node|Element)\b/.test(declared)) prop.type = 'node'
    else if (lits.length && lits.length === nonFalse.length) {
      prop.type = 'enum'
      prop.values = lits.map(l => {
        const vd = valueDocs.get(s.name)?.get(String(l.value))
        // With JSDoc present the author owns the guidance: emit only the tags they wrote (no TODO for omitted ones).
        if (vd && (vd.whenToUse || vd.whenToNotUse)) return { name: String(l.value), ...(vd.whenToUse && { whenToUse: vd.whenToUse }), ...(vd.whenToNotUse && { whenToNotUse: vd.whenToNotUse }) }
        // Siblings are documented but this one is not: the author left it bare on purpose (e.g. a plain default).
        const authored = [...(valueDocs.get(s.name)?.values() ?? [])].some(d => d.whenToUse || d.whenToNotUse)
        if (authored) return { name: String(l.value) }
        return { name: String(l.value), whenToUse: 'TODO(designer): when to pick this value.' }
      })
    } else if (bool && nonFalse.every(m => m.flags & ts.TypeFlags.BooleanLiteral)) prop.type = 'boolean'
    else if (t.getCallSignatures().length) prop.type = 'function'
    else if (t.flags & ts.TypeFlags.Number) prop.type = 'number'
    else if (t.flags & ts.TypeFlags.String) prop.type = 'string'
    else if (t.flags & ts.TypeFlags.Object) prop.type = 'object'
    else if (members.some(m => m.flags & (ts.TypeFlags.String | ts.TypeFlags.StringLiteral))) prop.type = 'string'
    else if (/Ref\b|Props\b/.test(declared) || t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Union)) prop.type = 'object'
    if (defaults[s.name] !== undefined) prop.default = defaults[s.name]
    if (!optional) prop.required = true
    props.push(prop)
  }
  return props
}

const specs = exportName.split(',')
const byName = new Map<string, any[]>()
for (const spec of specs)
  for (const prop of extractOne(spec)) {
    const list = byName.get(prop.name) ?? []
    // Same name on two parts is one prop only if it is the same prop. Otherwise each distinct prop keeps its own entry, tagged with its parts.
    // A default set on only one side is not a conflict: a wrapper that spreads props into a part declares none, and the part's applies.
    const sig = (x: any) => JSON.stringify([x.type, !!x.required, (x.values ?? []).map((v: any) => v.name)])
    const same = list.find(prev => sig(prev) === sig(prop) && !(prev.default != null && prop.default != null && prev.default !== prop.default))
    if (same) {
      same.default ??= prop.default
      same.parts.push(spec)
    } else list.push({ ...prop, ...(specs.length > 1 || spec.includes('.') ? { parts: [spec] } : {}) })
    byName.set(prop.name, list)
  }
const props = [...byName.values()].flat()
const rootName = exportName.split(',')[0].split('.')[0]
// A single part (DataTable.ColumnFilter) is its own guide: it keeps its full name and id, and imports from the root.
const fullName = specs.length === 1 ? exportName : rootName

const out = {
  id: `canary.${fullName.replace(/\./g, '-').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`,
  code: {
    package: '@harnessio/ui',
    export: fullName,
    import: `import { ${rootName} } from '@harnessio/ui/components'`
  },
  props
}
console.log(JSON.stringify(out, null, 2))
