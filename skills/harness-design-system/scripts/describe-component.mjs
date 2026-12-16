#!/usr/bin/env node
// Prints a component's props, values and JSDoc guidance for the INSTALLED @harnessio/ui.
// Reads the package's prebuilt `component-contracts.json` when it ships one (no dependencies), otherwise
// resolves the package types with the project's `typescript`.
// usage: node describe-component.mjs <ExportName | --audit> [--cwd <consumer dir>] [--all] [--json] [--ts]
//   --ts            skip component-contracts.json and read the types with TypeScript
//   --emit <file>   (package build) write every component's contract to <file>
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const valueOf = flag => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined)
const name = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--cwd' && args[args.indexOf(a) - 1] !== '--emit') // e.g. Button or Drawer.Content
const cwd = path.resolve(valueOf('--cwd') ?? process.cwd())
const all = args.includes('--all')
const asJson = args.includes('--json')
const audit = args.includes('--audit')
const forceTs = args.includes('--ts')
const emitFile = valueOf('--emit')
if (!name && !audit && !emitFile) { console.error('usage: describe-component <ExportName> [--cwd dir] [--all] [--json] [--ts]'); process.exit(2) }

const req = createRequire(path.join(cwd, 'noop.js'))

const print = (id, props, doc) => {
  if (asJson) { console.log(JSON.stringify({ id, ...(doc ? { doc } : {}), props }, null, 2)); return }
  console.log(`# ${id}`)
  if (doc?.description) console.log(doc.description)
  if (doc?.whenToUse) console.log(`USE: ${doc.whenToUse}`)
  if (doc?.whenToNotUse) console.log(`AVOID: ${doc.whenToNotUse}`)
  for (const p of props) {
    console.log(`\n${p.name}${p.required ? '' : '?'}: ${p.type}${p.description ? `\n  ${p.description}` : ''}`)
    for (const v of p.values ?? []) console.log(`  - ${v.name}${v.description ? `: ${v.description}` : ''}${v.whenToUse ? ` USE: ${v.whenToUse}` : ''}${v.whenToNotUse ? ` AVOID: ${v.whenToNotUse}` : ''}`)
  }
}

// 1. Prebuilt contracts shipped with the package: no TypeScript needed.
let prebuilt
if (name && !audit && !emitFile && !forceTs && !all) {
  try { prebuilt = JSON.parse(fs.readFileSync(req.resolve('@harnessio/ui/component-contracts.json'), 'utf8')) } catch { /* older package or not installed: use the types */ }
  const hit = prebuilt?.components?.[name]
  if (hit) { print(name, hit, prebuilt.docs?.[name]); process.exit(0) }
  const parts = Object.keys(prebuilt?.components ?? {}).filter(k => k.startsWith(name + '.'))
  if (parts.length) { console.error(`${name} has no props of its own; it is made of parts. Describe each part you use: ${parts.join(', ')}`); process.exit(1) }
  const parent = name.includes('.') ? name.slice(0, name.lastIndexOf('.')) : ''
  const siblings = parent ? Object.keys(prebuilt?.components ?? {}).filter(k => k.startsWith(parent + '.')) : []
  if (siblings.length) { console.error(`${name}: ${parent} has no such part. Its parts are: ${siblings.join(', ')}`); process.exit(1) }
  if (prebuilt?.unresolved?.includes(name)) { console.error(`${name}: the package's types don't resolve its props (they are any), so there is no contract to print. Read the component's source or .d.ts directly.`); process.exit(1) }
}

// 2. Read the types with the project's TypeScript.
let ts
try { ts = req('typescript') } catch {
  console.error(
    forceTs || all || audit || emitFile
      ? `This mode reads the package's types with TypeScript, which isn't installed here. Run \`npm i -D typescript\` and retry.`
      : prebuilt
        ? `${name}: not in the package's component-contracts.json. Check the export name; it may also be a component that takes no props, or a *Props type. Props types need \`typescript\` (\`npm i -D typescript\`), which isn't installed here.`
        : `This @harnessio/ui version has no component-contracts.json, so the script reads its types with TypeScript, which isn't installed here. Run \`npm i -D typescript\` (or upgrade @harnessio/ui) and retry.`
  )
  process.exit(1)
}

const compilerOptions = {
  moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020,
  jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true, strict: true, types: [], noEmit: true
}

// A program over a virtual entry file, resolved from `cwd` exactly as the consumer's TS would.
const programFor = (entryName, src) => {
  const host = ts.createCompilerHost({}), entry = path.join(cwd, entryName)
  const orig = host.getSourceFile.bind(host)
  host.getSourceFile = (f, l, ...r) => (f === entry ? ts.createSourceFile(f, src, l) : orig(f, l, ...r))
  host.fileExists = (f => g => g === entry || f(g))(host.fileExists.bind(host))
  const program = ts.createProgram([entry], compilerOptions, host)
  return { program, checker: program.getTypeChecker(), sf: program.getSourceFile(entry) }
}

// Every component export (and sub-part such as Drawer.Content) whose first parameter is a props object.
const REACT_STATICS = new Set(['render', 'displayName', 'defaultProps', 'propTypes', '$$typeof', 'contextTypes', 'prototype', 'name', 'length'])
const enumerate = () => {
  const { checker: ac, sf: asf } = programFor('__audit__.ts', `import * as DS from '@harnessio/ui/components'\nexport { DS }\n`)
  const ds = ac.getExportsOfModule(ac.getSymbolAtLocation(asf)).find(e => e.name === 'DS')
  const mod = ac.getAliasedSymbol(ds)
  const found = []
  const consider = (label, sym) => {
    const t = ac.getTypeOfSymbolAtLocation(sym, asf)
    const sig = t.getCallSignatures()[0] ?? t.getConstructSignatures()[0]
    if (sig && sig.parameters[0] && /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/.test(label)) found.push({ label, sig }) // hyphenated keys are icon/logo name-map entries, not components
  }
  for (const e of ac.getExportsOfModule(mod)) {
    if (!(e.flags & ts.SymbolFlags.Value)) continue
    consider(e.name, e)
    if (/NameMap(V2)?$/.test(e.name)) continue // icon/logo/illustration lookup tables
    const t = ac.getTypeOfSymbolAtLocation(e, asf)
    // Parts hang off the export as statics (Drawer.Content, DataTable.ColumnFilter via Object.assign), callable or not.
    for (const m of t.getProperties()) if (!REACT_STATICS.has(m.name)) consider(`${e.name}.${m.name}`, m)
  }
  return { ac, asf, found }
}

if (audit) {
  // List every component export whose props (or any single prop) resolve to `any`: a sign of an unresolved import in the package types.
  const { ac, asf, found } = enumerate()
  const bad = []
  for (const { label, sig } of found) {
    const pt = ac.getTypeOfSymbolAtLocation(sig.parameters[0], asf)
    if (pt.flags & ts.TypeFlags.Any) { bad.push(`${label}: props are any`); continue }
    for (const m of pt.isUnion() ? pt.types : [pt])
      for (const pr of m.getProperties()) if ((ac.getTypeOfSymbolAtLocation(pr, asf).flags & ts.TypeFlags.Any) && (pr.declarations ?? []).some(d => /@harnessio\/ui\//.test(d.getSourceFile().fileName))) bad.push(`${label}.${pr.name}: any`)
  }
  console.log(`checked ${found.length} components; ${bad.length} with any`)
  for (const b of [...new Set(bad)]) console.log('  ' + b)
  process.exit(bad.length ? 1 : 0)
}

// JSDoc from leading /** */ blocks
const docOf = (n, from = n.getFullStart()) => {
  const full = n.getSourceFile().getFullText()
  const b = (ts.getLeadingCommentRanges(full, from) ?? []).filter(r => full.startsWith('/**', r.pos)).pop()
  if (!b) return undefined
  const body = full.slice(b.pos + 3, b.end - 2).split('\n').map(l => l.replace(/^\s*\*? ?/, '')).join('\n')
  const o = {}
  for (const part of body.split(/^(?=@)/m)) {
    const m = part.match(/^@(whenToUse|whenToNotUse)\s+([\s\S]*)$/)
    const t = (m ? m[2] : part).replace(/\s+/g, ' ').trim()
    if (!t) continue
    if (m) o[m[1]] = t; else if (!part.startsWith('@')) o.description = t
  }
  return o
}
// not authored in @harnessio/ui: React/DOM types, TypeScript lib, and third-party libs (Radix, vaul)
const isIntrinsic = d => { const f = d.getSourceFile().fileName; return !/@harnessio\/ui\//.test(f) && (/node_modules\//.test(f) || /typescript\/lib\//.test(f)) }
// HTML attributes worth keeping even though they are inherited. to and href route a link; target, rel and replace are kept only beside them.
const KEEP = new Set(['children', 'className', 'disabled', 'type', 'aria-label', 'open', 'onOpenChange', 'modal', 'to', 'href'])
const LINK_EXTRAS = new Set(['target', 'rel', 'replace']) // kept only on components that take a to or href
const typeNodeOf = d => d && (ts.isPropertySignature(d) || ts.isPropertyDeclaration(d)) ? d.type : undefined

// JSDoc on the component itself (the comment above its declaration), for a `const x = DS.<label>` declaration.
const componentDocOf = (checker, decl) => {
  const init = decl.initializer
  if (!init || !ts.isPropertyAccessExpression(init)) return undefined
  let sym = checker.getSymbolAtLocation(init.name)
  if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym)
  const d = sym?.valueDeclaration ?? sym?.declarations?.[0]
  if (!d || isIntrinsic(d)) return undefined // the TypeScript lib's own docs (String.charAt and the like) are not the component's
  const node = ts.isVariableDeclaration(d) && ts.isVariableDeclarationList(d.parent) && ts.isVariableStatement(d.parent.parent) ? d.parent.parent : d
  const doc = docOf(node)
  if (doc?.description && /^TODO\b/i.test(doc.description)) delete doc.description // a note to the maintainers, not guidance
  return doc && Object.keys(doc).length ? doc : undefined
}

// Props (with JSDoc and value guidance) for a props type, as the checker sees it from `decl`.
const propsOf = (checker, propsType, decl) => {
  // Resolve a prop's type node to its alias declaration (for alias-level description) and union members (for value docs)
  const aliasOf = t => {
    if (t && ts.isUnionTypeNode(t)) t = t.types.find(ts.isTypeReferenceNode)
    if (!t || !ts.isTypeReferenceNode(t)) return undefined
    const s = checker.getSymbolAtLocation(t.typeName)
    const a = s && (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s)
    return a?.declarations?.find(ts.isTypeAliasDeclaration)
  }
  const valueDocs = d => {
    const out = []
    const walk = (t, from) => {
      if (!t) return
      if (ts.isUnionTypeNode(t)) return t.types.forEach((m, i) => walk(m, i ? t.types[i - 1].end : t.getFullStart()))
      if (ts.isParenthesizedTypeNode(t)) return walk(t.type)
      if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) { out.push({ name: t.literal.text, ...docOf(t, from) }); return }
      if (ts.isTypeReferenceNode(t)) { const al = aliasOf(t); if (al) walk(al.type) }
    }
    walk(typeNodeOf(d))
    return out
  }

  // flatten union-of-props (ButtonProps is a union) and merge by name; union the types across branches
  const members = propsType.isUnion() ? propsType.types : [propsType]
  const merged = new Map()
  for (const mt of members)
    for (const p of mt.getProperties()) {
      const decls = p.declarations ?? []
      const isLink = mt.getProperties().some(q => q.name === 'to' || q.name === 'href')
      if (!all && !KEEP.has(p.name) && !(isLink && LINK_EXTRAS.has(p.name)) && decls.length && decls.every(isIntrinsic)) continue
      const tstr0 = checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(p, decl)), undefined, ts.TypeFormatFlags.NoTruncation)
      const tstr = tstr0.replace(/((?:"[^"]+" \| ){6})(?:"[^"]+"(?: \| )?){8,}/g, (_, h) => h + '… (long list; check the type)').replace(/boolean \| ReactChild \| ReactFragment \| ReactPortal/g, 'ReactNode')
      const required = !(p.flags & ts.SymbolFlags.Optional)
      const prev = merged.get(p.name)
      if (prev) {
        prev.variants++; prev.req &&= required; prev.types.add(tstr)
        // a prop split across union branches (a discriminated union) is declared once per branch: keep every branch's values
        for (const v of valueDocs(decls.find(d => !isIntrinsic(d)))) if (!prev.values.some(x => x.name === v.name)) prev.values.push(v)
        continue
      }
      // a prop declared in several places (an intersection) keeps the last declaration that carries a description (the most specific one)
      const authored = decls.filter(d => !isIntrinsic(d))
      const own = authored.filter(d => docOf(d)?.description).pop() ?? authored[0] ?? decls[0]
      const doc = own && docOf(own)
      const al = aliasOf(typeNodeOf(own))
      merged.set(p.name, {
        name: p.name, types: new Set([tstr]), req: required, variants: 1,
        description: doc?.description ?? (al && docOf(al)?.description) ?? (ts.displayPartsToString(p.getDocumentationComment(checker)) || undefined),
        values: valueDocs(own)
      })
    }
  return [...merged.values()].map(p => {
    const o = { name: p.name, type: [...p.types].join(' | ') }
    if (p.req && p.variants === members.length) o.required = true
    if (p.description) o.description = p.description
    if (p.values.length) o.values = p.values
    return o
  })
}

const propsTypeOfValue = (checker, decl) => {
  const compType = checker.getTypeAtLocation(decl.name)
  const sig = compType.getCallSignatures()[0] ?? compType.getConstructSignatures()[0]
  return sig?.parameters[0] ? checker.getTypeOfSymbolAtLocation(sig.parameters[0], decl) : undefined
}

if (emitFile) {
  // Build-time: one program, every component, written as { components: { [ExportName | Drawer.Part]: props[] }, docs?: { [same keys]: component JSDoc } }.
  const { found } = enumerate()
  const labels = found.map(f => f.label)
  const { checker, sf } = programFor('__emit__.ts', `import * as DS from '@harnessio/ui/components'\n${labels.map((l, i) => `export const c${i} = DS.${l}`).join('\n')}\n`)
  const components = {}, docs = {}, skipped = []
  sf.statements.filter(ts.isVariableStatement).forEach(s => {
    const decl = s.declarationList.declarations[0]
    const i = Number(decl.name.text.slice(1)) // c<i> -> labels[i]
    const pt = propsTypeOfValue(checker, decl)
    if (!pt || (pt.flags & ts.TypeFlags.Any)) { skipped.push(labels[i]); return }
    components[labels[i]] = propsOf(checker, pt, decl)
    const cdoc = componentDocOf(checker, decl)
    if (cdoc) docs[labels[i]] = cdoc
  })
  fs.mkdirSync(path.dirname(path.resolve(emitFile)), { recursive: true })
  fs.writeFileSync(emitFile, JSON.stringify({ components, ...(Object.keys(docs).length ? { docs } : {}), unresolved: skipped }) + '\n')
  console.log(`wrote ${Object.keys(components).length} component contracts to ${emitFile}${skipped.length ? `; skipped (props are any): ${skipped.join(', ')}` : ''}`)
  process.exit(0)
}

const isType = /Props$/.test(name) && !enumerate().found.some(f => f.label === name) // e.g. DrawerContentProps: describe an exported props type directly
const src = isType ? `import type * as DS from '@harnessio/ui/components'\nexport type __c = DS.${name}\n` : `import * as DS from '@harnessio/ui/components'\nexport const __c = DS.${name}\n`
const { program, checker, sf } = programFor('__describe__.ts', src)
let decl, propsType
if (isType) {
  decl = sf.statements.find(ts.isTypeAliasDeclaration)
  propsType = checker.getTypeAtLocation(decl.name)
} else {
  decl = sf.statements.find(s => ts.isVariableStatement(s)).declarationList.declarations[0]
  propsType = propsTypeOfValue(checker, decl)
  if (!propsType) {
    const parts = enumerate().found.map(f => f.label).filter(l => l.startsWith(name + '.'))
    console.error(parts.length ? `${name} has no props of its own; it is made of parts. Describe each part you use: ${parts.join(', ')}` : `${name}: no props parameter (not a component, or a component that takes no props)`)
    process.exit(1)
  }
}
if (propsType.flags & ts.TypeFlags.Any) { console.error(`${name}: props resolved to any (an unresolved import in the package types); read the .d.ts directly`); process.exit(1) }
print(name, propsOf(checker, propsType, decl), isType ? undefined : componentDocOf(checker, decl))
