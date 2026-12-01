#!/usr/bin/env node
// Prints a component's props, values and JSDoc guidance from the INSTALLED @harnessio/ui types. Needs `typescript` in the project.
// usage: node describe-component.mjs <ExportName | --audit> [--cwd <consumer dir>] [--all] [--json]
import { createRequire } from 'node:module'
import path from 'node:path'

const args = process.argv.slice(2)
const name = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--cwd') // e.g. Button or Drawer.Content
const cwd = path.resolve(args.includes('--cwd') ? args[args.indexOf('--cwd') + 1] : process.cwd())
const all = args.includes('--all')
const asJson = args.includes('--json')
const audit = args.includes('--audit')
if (!name && !audit) { console.error('usage: describe-component <ExportName> [--cwd dir] [--all] [--json]'); process.exit(2) }

const req = createRequire(path.join(cwd, 'noop.js'))
const ts = req('typescript')

if (audit) {
  // List every component export whose props (or any single prop) resolve to `any`: a sign of an unresolved import in the package types.
  const eh = ts.createCompilerHost({}), aentry = path.join(cwd, '__audit__.ts')
  const og = eh.getSourceFile.bind(eh)
  eh.getSourceFile = (f, l, ...r) => (f === aentry ? ts.createSourceFile(f, `import * as DS from '@harnessio/ui/components'\nexport { DS }\n`, l) : og(f, l, ...r))
  eh.fileExists = (f => g => g === aentry || f(g))(eh.fileExists.bind(eh))
  const ap = ts.createProgram([aentry], { moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true, strict: true, types: [], noEmit: true }, eh)
  const ac = ap.getTypeChecker(), asf = ap.getSourceFile(aentry)
  const ds = ac.getExportsOfModule(ac.getSymbolAtLocation(asf)).find(e => e.name === 'DS')
  const mod = ac.getAliasedSymbol(ds)
  let checked = 0; const bad = []
  const check = (label, sym) => {
    const t = ac.getTypeOfSymbolAtLocation(sym, asf)
    const sig = t.getCallSignatures()[0] ?? t.getConstructSignatures()[0]
    if (!sig || !sig.parameters[0]) return
    checked++
    const pt = ac.getTypeOfSymbolAtLocation(sig.parameters[0], asf)
    if (pt.flags & ts.TypeFlags.Any) { bad.push(`${label}: props are any`); return }
    for (const m of pt.isUnion() ? pt.types : [pt])
      for (const pr of m.getProperties()) if ((ac.getTypeOfSymbolAtLocation(pr, asf).flags & ts.TypeFlags.Any) && (pr.declarations ?? []).some(d => /@harnessio\/ui\//.test(d.getSourceFile().fileName))) bad.push(`${label}.${pr.name}: any`)
  }
  for (const e of ac.getExportsOfModule(mod)) {
    if (!(e.flags & ts.SymbolFlags.Value)) continue
    check(e.name, e)
    const t = ac.getTypeOfSymbolAtLocation(e, asf)
    if (!t.getCallSignatures().length && !t.getConstructSignatures().length || e.name === 'Drawer')
      for (const m of t.getProperties()) check(`${e.name}.${m.name}`, m)
  }
  console.log(`checked ${checked} components; ${bad.length} with any`)
  for (const b of [...new Set(bad)]) console.log('  ' + b)
  process.exit(bad.length ? 1 : 0)
}

// Resolve the package's types exactly as the consumer's TS would.
const host = ts.createCompilerHost({})
const entry = path.join(cwd, '__describe__.ts')
const isType = /Props$/.test(name) // e.g. DrawerContentProps: describe an exported props type directly
const src = isType ? `import type * as DS from '@harnessio/ui/components'\nexport type __c = DS.${name}\n` : `import * as DS from '@harnessio/ui/components'\nexport const __c = DS.${name}\n`
const orig = host.getSourceFile.bind(host)
host.getSourceFile = (f, l, ...r) => (f === entry ? ts.createSourceFile(f, src, l) : orig(f, l, ...r))
host.fileExists = (f => g => g === entry || f(g))(host.fileExists.bind(host))
const program = ts.createProgram([entry], {
  moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020,
  jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true, strict: true, types: [], noEmit: true
}, host)
const checker = program.getTypeChecker()
if (process.env.DBG) console.error(ts.getPreEmitDiagnostics(program, program.getSourceFile(entry)).map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')).slice(0, 5))
const sf = program.getSourceFile(entry)
let decl, propsType
if (isType) {
  decl = sf.statements.find(ts.isTypeAliasDeclaration)
  propsType = checker.getTypeAtLocation(decl.name)
} else {
  decl = sf.statements.find(s => ts.isVariableStatement(s)).declarationList.declarations[0]
  const compType = checker.getTypeAtLocation(decl.name)
  const sig = compType.getCallSignatures()[0] ?? compType.getConstructSignatures()[0]
  if (!sig) { console.error(`${name}: no call signature found (not a component?)`); process.exit(1) }
  propsType = checker.getTypeOfSymbolAtLocation(sig.parameters[0], decl)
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
// HTML attributes worth keeping even though they are inherited
const KEEP = new Set(['children', 'className', 'disabled', 'type', 'aria-label', 'open', 'onOpenChange', 'modal'])

// Resolve a prop's type node to its alias declaration (for alias-level description) and union members (for value docs)
const aliasOf = t => {
  if (t && ts.isUnionTypeNode(t)) t = t.types.find(ts.isTypeReferenceNode)
  if (!t || !ts.isTypeReferenceNode(t)) return undefined
  const s = checker.getSymbolAtLocation(t.typeName)
  const a = s && (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s)
  return a?.declarations?.find(ts.isTypeAliasDeclaration)
}
const typeNodeOf = d => d && (ts.isPropertySignature(d) || ts.isPropertyDeclaration(d)) ? d.type : undefined
const valueDocs = d => {
  const out = []
  const walk = (t, from) => {
    if (!t) return
    if (ts.isUnionTypeNode(t)) return t.types.forEach((m, i) => walk(m, i ? t.types[i - 1].end : m.getFullStart()))
    if (ts.isParenthesizedTypeNode(t)) return walk(t.type)
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) { out.push({ name: t.literal.text, ...docOf(t, from) }); return }
    if (ts.isTypeReferenceNode(t)) { const al = aliasOf(t); if (al) walk(al.type) }
  }
  walk(typeNodeOf(d))
  return out
}

// flatten union-of-props (ButtonProps is a union) and merge by name; union the types across branches
if (propsType.flags & ts.TypeFlags.Any) { console.error(`${name}: props resolved to any (an unresolved import in the package types); read the .d.ts directly`); process.exit(1) }
if (process.env.DBG) console.error('TYPE', checker.typeToString(propsType).slice(0,300), propsType.flags, propsType.getProperties().length)
const members = propsType.isUnion() ? propsType.types : [propsType]
const merged = new Map()
for (const mt of members)
  for (const p of mt.getProperties()) {
    const decls = p.declarations ?? []
    if (!all && !KEEP.has(p.name) && decls.length && decls.every(isIntrinsic)) continue
    const tstr0 = checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(p, decl)), undefined, ts.TypeFormatFlags.NoTruncation)
    const tstr = tstr0.replace(/((?:"[^"]+" \| ){6})(?:"[^"]+"(?: \| )?){8,}/g, (_, h) => h + '… (long list; check the type)').replace(/boolean \| ReactChild \| ReactFragment \| ReactPortal/g, 'ReactNode')
    const req = !(p.flags & ts.SymbolFlags.Optional)
    const prev = merged.get(p.name)
    if (prev) { prev.variants++; prev.req &&= req; prev.types.add(tstr); continue }
    const own = decls.find(d => !isIntrinsic(d)) ?? decls[0]
    const doc = own && docOf(own)
    const al = aliasOf(typeNodeOf(own))
    merged.set(p.name, {
      name: p.name, types: new Set([tstr]), req, variants: 1,
      description: doc?.description ?? (al && docOf(al)?.description) ?? (ts.displayPartsToString(p.getDocumentationComment(checker)) || undefined),
      values: valueDocs(own)
    })
  }
const props = [...merged.values()].map(p => {
  const o = { name: p.name, type: [...p.types].join(' | ') }
  if (p.req && p.variants === members.length) o.required = true
  if (p.description) o.description = p.description
  if (p.values.length) o.values = p.values
  return o
})
if (asJson) console.log(JSON.stringify({ id: name, props }, null, 2))
else {
  console.log(`# ${name}`)
  for (const p of props) {
    console.log(`\n${p.name}${p.required ? '' : '?'}: ${p.type}${p.description ? `\n  ${p.description}` : ''}`)
    for (const v of p.values ?? []) console.log(`  - ${v.name}${v.description ? `: ${v.description}` : ''}${v.whenToUse ? ` USE: ${v.whenToUse}` : ''}${v.whenToNotUse ? ` AVOID: ${v.whenToNotUse}` : ''}`)
  }
}
