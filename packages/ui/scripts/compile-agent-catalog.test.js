import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterEach, expect, test } from 'vitest'

import { compileAgentCatalog } from './compile-agent-catalog.mjs'

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const tempRoots = []

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true })
  }
})

function writeFixture(root, relativePath, contents) {
  const filePath = join(root, relativePath)
  mkdirSync(dirname(filePath), { recursive: true })
  writeFileSync(filePath, typeof contents === 'string' ? contents : `${JSON.stringify(contents, null, 2)}\n`)
  return filePath
}

function parseCatalog(result) {
  return {
    components: JSON.parse(result.files['catalog/generated/agent/components.json']),
    icons: JSON.parse(result.files['catalog/generated/agent/icons.json']),
    foundations: JSON.parse(result.files['catalog/generated/agent/foundations.json'])
  }
}

function findRecord(records, id) {
  return records.find(record => record.id === id)
}

function createFixturePackage() {
  const root = mkdtempSync(join(tmpdir(), 'canary-agent-catalog-'))
  tempRoots.push(root)

  writeFixture(root, 'catalog/agent-aliases.json', {
    Dialog: ['modal', 'dialog overlay'],
    Drawer: ['drawer', 'slide-over', 'side panel']
  })
  writeFixture(root, 'catalog/icon-synonyms.json', {
    trash: ['delete', 'remove']
  })
  writeFixture(
    root,
    'src/components/icon-v2/icon-name-map.ts',
    ['export const IconNameMapV2 = {', '  trash: Trash,', '  xmark: Xmark', '}', ''].join('\n')
  )
  writeFixture(root, 'src/components/button.tsx', 'export const Button = () => null\n')
  writeFixture(
    root,
    'src/components/dialog.tsx',
    ['export const Dialog = {', '  Root,', '  Trigger,', '  Content,', '  Close', '}', ''].join('\n')
  )
  writeFixture(
    root,
    'src/components/drawer/index.ts',
    ['export const Drawer = {', '  Root: DrawerRoot,', '  Trigger: DrawerTrigger', '}', ''].join('\n')
  )
  writeFixture(root, 'src/components/mystery.ts', 'export const MysteryExport = () => null\n')
  writeFixture(root, 'catalog/contracts/button.contract.json', {
    contractVersion: '0.0.1',
    identity: {
      id: 'canary.button',
      name: 'Button',
      summary: 'Triggers an immediate user action.',
      aliases: ['Action Button']
    },
    lifecycle: { status: 'stable' },
    semantics: {
      useWhen: ['The user needs to trigger an action.'],
      avoidWhen: ['The interaction navigates to a destination.']
    },
    surfaces: {
      react: {
        import: 'import { Button } from "@harnessio/ui/components"'
      }
    },
    properties: [
      {
        id: 'size',
        name: 'size',
        type: 'enum',
        values: ['md', 'sm'],
        default: 'md',
        description: 'Sets the component dimensions.',
        bindings: { react: { kind: 'prop', name: 'size' } }
      }
    ],
    usage: {
      do: [{ statement: 'Use primary for the highest-priority action.' }],
      dont: [{ statement: 'Use Button for ordinary navigation.' }],
      relatedComponents: ['Link']
    },
    examples: [
      {
        id: 'icon-only-action',
        name: 'Icon-only action',
        purpose: 'Shows a compact icon action.',
        status: 'recommended',
        references: {
          code: "<Button iconOnly aria-label='Add'><IconV2 icon='plus' /></Button>"
        }
      }
    ],
    constraints: {
      exhaustive: true,
      dimensions: ['size'],
      combinations: []
    },
    migrations: [{ id: 'rounded-text-to-standard', instructions: 'Replace rounded text Buttons.' }]
  })
  writeFixture(
    root,
    'portal/dialog.mdx',
    [
      '---',
      'title: Dialog',
      'description: A dialog overlay that appears above the page content',
      '---',
      '',
      'import { DocsPage } from "@/components/docs-page";',
      '',
      '<DocsPage.ComponentExample',
      '  client:only',
      '  code={`<Dialog.Root>',
      '      <Dialog.Trigger>',
      '        <Button>Open Dialog</Button>',
      '      </Dialog.Trigger>',
      '    </Dialog.Root>`}',
      '/>',
      '',
      '## Usage',
      '',
      '```typescript jsx',
      'import { DocsPage } from "@/components/docs-page";',
      'import { Dialog } from "@harnessio/ui/components";',
      '',
      'return (',
      '  <Dialog.Root />',
      ')',
      '```',
      ''
    ].join('\n')
  )
  writeFixture(
    root,
    'portal/drawer.mdx',
    [
      '---',
      'title: Drawer',
      'description: Drawer component with stacking',
      '---',
      '',
      '<DocsPage.ComponentExample',
      '  client:only',
      '  code={`<Drawer.Root>',
      '      <Drawer.Trigger>',
      '        <Button>Open Drawer</Button>',
      '      </Drawer.Trigger>',
      '    </Drawer.Root>`}',
      '/>',
      ''
    ].join('\n')
  )
  writeFixture(
    root,
    'portal/button.mdx',
    ['---', 'title: Button', 'description: Original button portal copy', '---', '', 'Button docs.', ''].join('\n')
  )
  writeFixture(root, 'catalog/component-inventory.json', {
    schemaVersion: 1,
    components: [
      {
        id: 'canary.button',
        exportName: 'Button',
        sourcePath: 'src/components/button.tsx',
        family: 'button',
        disposition: 'contract',
        portalDoc: 'portal/button.mdx',
        contractPath: 'catalog/contracts/button.contract.json',
        status: 'mapped'
      },
      {
        id: 'canary.dialog',
        exportName: 'Dialog',
        sourcePath: 'src/components/dialog.tsx',
        family: 'dialog',
        disposition: 'unreviewed',
        portalDoc: 'portal/dialog.mdx',
        status: 'unreviewed'
      },
      {
        id: 'canary.drawer',
        exportName: 'Drawer',
        sourcePath: 'src/components/drawer/index.ts',
        family: 'drawer',
        disposition: 'contract',
        portalDoc: 'portal/drawer.mdx',
        contractPath: 'catalog/contracts/drawer.contract.json',
        status: 'classified'
      },
      {
        id: 'canary.diff-mode-enum',
        exportName: 'DiffModeEnum',
        sourcePath: 'src/components/diff-viewer.tsx',
        family: 'diff-viewer',
        disposition: 'unreviewed',
        recommendedDisposition: 'part-of-family',
        status: 'unreviewed'
      },
      {
        id: 'canary.mystery-export',
        exportName: 'MysteryExport',
        sourcePath: 'src/components/mystery.ts',
        family: 'mystery',
        disposition: 'unreviewed',
        status: 'unreviewed'
      }
    ]
  })

  return root
}

const compiled = compileAgentCatalog({ packageRoot, write: false })
const catalog = parseCatalog(compiled)
const hasBuiltContracts = existsSync(join(packageRoot, 'dist/component-contracts.json'))

test.skipIf(!hasBuiltContracts)('takes guided props from the built component contracts', () => {
  const button = findRecord(catalog.components.records, 'canary.button')
  const variant = button.props.find(prop => prop.name === 'variant')
  expect(variant.type).toContain("'ai'")
  expect(variant.values.find(value => value.name === 'primary').whenToUse).toBeTruthy()

  const drawer = findRecord(catalog.components.records, 'canary.drawer')
  expect(drawer.props).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'scrollable', member: 'Body' }),
      expect.objectContaining({ name: 'tagline', member: 'Header' }),
      expect.objectContaining({ name: 'staticStackWidth', member: 'Content' })
    ])
  )
})

test('projects Button as guided from its skill guide when no contract exists', () => {
  const button = findRecord(catalog.components.records, 'canary.button')

  expect(button.confidence).toBe('guided')
  expect(button.guidePath).toBe('../../skills/harness-design-system/button')
  expect(button.import).toBe('import { Button } from "@harnessio/ui/components"')
  expect(button.do.length).toBeGreaterThan(0)
  expect(button.dont.length).toBeGreaterThan(0)
  expect(button.dont.every(item => !item.includes('---'))).toBe(true)
  expect(button.related).toContain('Link')
  expect(button.guide).toContain('## Decision Framework')
  expect(button.guide).not.toContain('## Contents')
  expect(button.guide).not.toContain("## Do's and Don'ts")
  expect(button).not.toHaveProperty('contractVersion')
})

test('never emits stale IconV2 icon= example source', () => {
  const allCode = catalog.components.records.flatMap(record => record.examples.map(example => example.code ?? ''))

  expect(allCode.some(code => /<IconV2[^>]*\sicon=/.test(code))).toBe(false)
})

test('projects Dialog as fallback from Portal ComponentExample members', () => {
  const dialog = findRecord(catalog.components.records, 'canary.dialog')
  const exampleCode = dialog.examples.map(example => example.code).join('\n')

  expect(dialog.confidence).toBe('fallback')
  expect(dialog.import).toBe('import { Dialog } from "@harnessio/ui/components"')
  expect(dialog.props).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'open', member: 'Root', type: 'boolean', required: false })
    ])
  )
  expect(dialog.sourcePath).toBeTruthy()
  expect(exampleCode).toContain('Dialog.Root')
  expect(dialog.examples[0].id).toMatch(/^portal-(example|fence)-/)
  expect(dialog.members).toEqual(expect.arrayContaining(['Root', 'Trigger', 'Content', 'Header', 'Title']))
  expect(dialog.aliases).toContain('modal')
})

test('projects Drawer as guided, placing every guide prop under its part', () => {
  const drawer = findRecord(catalog.components.records, 'canary.drawer')
  const exampleCode = drawer.examples.map(example => example.code).join('\n')

  expect(drawer.confidence).toBe('guided')
  expect(drawer.props).toEqual(expect.arrayContaining([expect.objectContaining({ name: 'size', member: 'Content' })]))
  expect(drawer.props.filter(prop => prop.member === 'Header' && prop.name === 'hideClose')).toHaveLength(1)
  expect(drawer.sourcePath).toBeTruthy()
  expect(exampleCode).toContain('Drawer.Root')
  expect(drawer.members).toEqual(expect.arrayContaining(['Root', 'Trigger']))
  expect(drawer.useWhen.length).toBe(1)
  expect(drawer.do.length).toBeGreaterThan(0)
})

test('keeps at most three starter examples and drops demo-only hooks', () => {
  const fallback = catalog.components.records.filter(record => record.confidence === 'fallback')
  const allCode = fallback.flatMap(record => record.examples.map(example => example.code))

  expect(fallback.every(record => record.examples.length <= 3)).toBe(true)
  expect(allCode.some(code => code.includes('useCustomDialogTrigger('))).toBe(false)
})

test('excludes type, enum, map, and context noise from the searchable set', () => {
  const ids = catalog.components.records.map(record => record.id)

  expect(ids).not.toContain('canary.diff-mode-enum')
  expect(ids).not.toContain('canary.form-wrapper-context')
  expect(ids).not.toContain('canary.icon-name-map-v2')
  expect(ids).not.toContain('canary.logo-name-map-v2')
})

test('keeps unreviewed exports without invented do/don’t', () => {
  const accent = findRecord(catalog.components.records, 'canary.accent-color')

  expect(accent.confidence).toBe('unreviewed')
  expect(accent.do).toEqual([])
  expect(accent.dont).toEqual([])
})

test('maps IconV2 to the visual icon Portal page and lists trash with delete synonym', () => {
  const iconV2 = findRecord(catalog.components.records, 'canary.icon-v2')
  const trash = catalog.icons.records.find(icon => icon.name === 'trash')

  expect(iconV2.confidence).toBe('fallback')
  expect(iconV2.portalPath).toContain('components/visual/icon.mdx')
  expect(iconV2.examples.some(example => example.code?.includes('<IconV2 name="check"'))).toBe(true)
  expect(trash.usage).toBe('<IconV2 name="trash" />')
  expect(trash.synonyms).toEqual(expect.arrayContaining(['delete', 'remove']))
})

test('emits installation plus skill rules, foundations and patterns without generatedAt', () => {
  const records = catalog.foundations.records
  expect(records[0].id).toBe('installation')
  expect(records[0].rules.some(rule => rule.includes('@harnessio/ui/styles.css'))).toBe(true)
  expect(records.map(record => record.id)).toEqual(
    expect.arrayContaining([
      'rules',
      'color-system',
      'spacing',
      'app-setup',
      'standard-page-pattern',
      'edit-drawer-pattern'
    ])
  )
  expect(records.find(record => record.id === 'spacing')).toMatchObject({ kind: 'foundation', title: 'Spacing Rules' })
  expect(records.find(record => record.id === 'standard-page-pattern')).toMatchObject({
    kind: 'pattern',
    title: 'Standard page'
  })
  expect(records.find(record => record.id === 'spacing').body).not.toMatch(/^---/)
  expect(catalog.components).not.toHaveProperty('generatedAt')
  expect(catalog.icons).not.toHaveProperty('generatedAt')
  expect(catalog.foundations).not.toHaveProperty('generatedAt')
})

test('matches a fixture skill guide by folder name and takes its props from the component contracts', () => {
  const root = createFixturePackage()
  const skillRoot = join(root, 'skills')
  writeFixture(
    skillRoot,
    'drawer/SKILL.md',
    [
      '---',
      'name: drawer',
      'description: Side panel for one entity',
      'metadata:',
      "  use-when: 'Edit one entity without leaving the list.'",
      '---',
      ''
    ].join('\n')
  )
  const contractsPath = writeFixture(root, 'dist/component-contracts.json', {
    components: {
      Drawer: [{ name: 'scrollable', type: 'boolean', description: 'Scrolls the body.' }],
      'Drawer.Content': [
        {
          name: 'size',
          type: "'sm' | 'md'",
          default: 'sm',
          values: [
            { name: 'sm', whenToUse: 'Forms.' },
            { name: 'md', description: 'Wider.' }
          ]
        },
        { name: 'staticStackWidth', type: 'boolean', default: false, description: 'Keeps its width.' }
      ],
      DrawerTrigger: [{ name: 'asChild', type: 'boolean' }]
    }
  })
  writeFixture(
    skillRoot,
    'drawer/references/pattern.md',
    [
      '# Drawer',
      '',
      '## Contents',
      '',
      '- [Overview](#overview)',
      '',
      '## Overview',
      '',
      '**Do not use when:**',
      '',
      '- One decision needs confirming → **Dialog**',
      '',
      '## Do',
      '',
      '- **Set width with `size`.**',
      '  Pick the smallest.',
      '',
      '## Do not',
      '',
      '- Do not add a second close button.',
      '',
      '---',
      '',
      '## Known gaps',
      '',
      'None yet.',
      ''
    ].join('\n')
  )
  writeFixture(
    skillRoot,
    'foundations/spacing.md',
    '---\ntitle: Spacing Rules\ndescription: The scale\n---\n\nUse gap.\n'
  )

  writeFixture(skillRoot, 'patterns/page-layouts/standard-page-pattern.md', '# Standard page\n\nOne column.\n')

  const fixture = parseCatalog(compileAgentCatalog({ packageRoot: root, skillRoot, contractsPath, write: false }))
  const drawer = findRecord(fixture.components.records, 'canary.drawer')

  expect(drawer.confidence).toBe('guided')
  expect(drawer.summary).toBe('Side panel for one entity')
  expect(drawer.useWhen).toEqual(['Edit one entity without leaving the list.'])
  expect(drawer.avoidWhen).toEqual(['One decision needs confirming → **Dialog**'])
  expect(drawer.related).toEqual(['Dialog'])
  expect(drawer.do).toEqual(['**Set width with `size`.** Pick the smallest.'])
  expect(drawer.dont).toEqual(['Do not add a second close button.'])
  const scrollable = drawer.props.find(prop => prop.name === 'scrollable')
  expect(scrollable).toMatchObject({ type: 'boolean', description: 'Scrolls the body.' })
  expect(scrollable.member).toBeUndefined()
  expect(drawer.props.find(prop => prop.name === 'staticStackWidth')).toMatchObject({
    member: 'Content',
    default: 'false',
    description: 'Keeps its width.'
  })
  expect(drawer.props.find(prop => prop.name === 'size')).toMatchObject({
    member: 'Content',
    type: "'sm' | 'md'",
    default: 'sm',
    values: [
      { name: 'sm', whenToUse: 'Forms.' },
      { name: 'md', description: 'Wider.' }
    ]
  })
  expect(drawer.props.find(prop => prop.name === 'asChild')).toBeUndefined()
  expect(drawer.guide).toContain('## Known gaps')
  expect(drawer.guide).not.toContain('## Contents')
  expect(drawer.guide).not.toContain('## Do')
  expect(fixture.foundations.records.find(record => record.id === 'spacing')).toMatchObject({
    kind: 'foundation',
    body: 'Use gap.'
  })
  expect(fixture.foundations.records.find(record => record.id === 'standard-page-pattern')).toMatchObject({
    kind: 'pattern'
  })
})

test('fails on unreadable contracts instead of dropping to a lower confidence', () => {
  const root = createFixturePackage()
  writeFixture(root, 'catalog/contracts/button.contract.json', '{ not json')
  expect(() => compileAgentCatalog({ packageRoot: root, write: false })).toThrow(
    /Invalid contract .*button\.contract\.json/
  )

  const contractsPath = writeFixture(root, 'dist/component-contracts.json', '{ not json')
  writeFixture(root, 'catalog/contracts/button.contract.json', '{}')
  expect(() => compileAgentCatalog({ packageRoot: root, contractsPath, write: false })).toThrow(
    /Invalid component contracts/
  )
})

test('gives fallback and unreviewed components their props from the component contracts', () => {
  const root = createFixturePackage()
  const contractsPath = writeFixture(root, 'dist/component-contracts.json', {
    components: {
      'Dialog.Content': [{ name: 'size', type: "'sm' | 'md'", required: true }],
      MysteryExport: [{ name: 'tone', type: 'string', description: 'From the types.' }]
    }
  })
  const parsed = parseCatalog(compileAgentCatalog({ packageRoot: root, contractsPath, write: false }))
  const dialog = findRecord(parsed.components.records, 'canary.dialog')
  const mystery = findRecord(parsed.components.records, 'canary.mystery-export')

  expect(dialog.confidence).toBe('fallback')
  expect(dialog.props).toEqual([expect.objectContaining({ name: 'size', member: 'Content', required: true })])
  expect(dialog.members).toContain('Content')
  expect(mystery.confidence).toBe('unreviewed')
  expect(mystery.props).toEqual([{ name: 'tone', type: 'string', required: false, description: 'From the types.' }])
  expect(mystery.do).toEqual([])
})

test('skips scaffold skill guides that still have designer placeholders', () => {
  const root = createFixturePackage()
  const skillRoot = join(root, 'skills')
  writeFixture(
    skillRoot,
    'dialog/SKILL.md',
    '---\nname: dialog\ndescription: TODO(designer): one-line summary of Dialog\n---\n'
  )
  const parsed = parseCatalog(compileAgentCatalog({ packageRoot: root, skillRoot, write: false }))
  expect(findRecord(parsed.components.records, 'canary.dialog').confidence).toBe('fallback')
})

test('requires the component contracts when asked to', () => {
  const root = createFixturePackage()
  expect(() => compileAgentCatalog({ packageRoot: root, requireContracts: true, write: false })).toThrow(
    /Build @harnessio\/ui first/
  )
})

test('two compiles of the same tree are byte-identical', () => {
  const second = compileAgentCatalog({ packageRoot, write: false })

  expect(second.files['catalog/generated/agent/components.json']).toBe(
    compiled.files['catalog/generated/agent/components.json']
  )
  expect(second.files['catalog/generated/agent/icons.json']).toBe(compiled.files['catalog/generated/agent/icons.json'])
  expect(second.files['catalog/generated/agent/foundations.json']).toBe(
    compiled.files['catalog/generated/agent/foundations.json']
  )
  expect(compiled.sourceSha256).toMatch(/^[a-f0-9]{64}$/)
})

test('missing contract files and ComponentExample extraction work on a fixture package', () => {
  const fixtureRoot = createFixturePackage()
  const result = compileAgentCatalog({ packageRoot: fixtureRoot, write: false })
  const parsed = parseCatalog(result)
  const button = findRecord(parsed.components.records, 'canary.button')
  const dialog = findRecord(parsed.components.records, 'canary.dialog')
  const drawer = findRecord(parsed.components.records, 'canary.drawer')
  const mystery = findRecord(parsed.components.records, 'canary.mystery-export')
  const ids = parsed.components.records.map(record => record.id)

  expect(button.confidence).toBe('stable')
  expect(button.props.find(prop => prop.name === 'size')).toMatchObject({
    type: "'md' | 'sm'",
    default: 'md',
    values: [{ name: 'md' }, { name: 'sm' }]
  })
  expect(button.examples[0].code).toContain("IconV2 name='plus'")
  expect(dialog.confidence).toBe('fallback')
  expect(dialog.props).toEqual([])
  expect(dialog.examples[0].code).toContain('Dialog.Root')
  expect(dialog.examples.some(example => example.code?.includes('@/components'))).toBe(false)
  expect(dialog.members).toEqual(expect.arrayContaining(['Root', 'Trigger', 'Content']))
  expect(drawer.confidence).toBe('fallback')
  expect(drawer.props).toEqual([])
  expect(drawer.examples[0].code).toContain('Drawer.Root')
  expect(mystery.confidence).toBe('unreviewed')
  expect(mystery.props).toEqual([])
  expect(ids).not.toContain('canary.diff-mode-enum')
})

test('harvests static PropsTable literals and orders the shortest starter first', () => {
  const fixtureRoot = createFixturePackage()
  writeFixture(
    fixtureRoot,
    'portal/dialog.mdx',
    [
      '---',
      'title: Dialog',
      'description: Fixture dialog',
      '---',
      '',
      '<DocsPage.ComponentExample code={`const trigger = useCustomTrigger()',
      '<Dialog.Root>',
      '  <Dialog.Content />',
      '</Dialog.Root>`} />',
      '',
      '<DocsPage.ComponentExample code={`<div>',
      '  <Dialog.Root>',
      '    <Dialog.Trigger />',
      '  </Dialog.Root>',
      '</div>`} />',
      '',
      '<DocsPage.ComponentExample code={`<Dialog.Root />`} />',
      '',
      '### Root',
      '',
      '<DocsPage.PropsTable',
      '  props={[',
      '    { name: "open", description: "Open state, e.g. [a] or {b}", required: false, value: "boolean", defaultValue: "false" },',
      '    { name: "onOpenChange", required: true, value: "(open: boolean) => void" }',
      '  ]}',
      '/>',
      '',
      '<DocsPage.PropsTable props={dynamicProps} />',
      ''
    ].join('\n')
  )
  const parsed = parseCatalog(compileAgentCatalog({ packageRoot: fixtureRoot, write: false }))
  const dialog = findRecord(parsed.components.records, 'canary.dialog')

  expect(dialog.props).toEqual([
    {
      name: 'open',
      member: 'Root',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Open state, e.g. [a] or {b}'
    },
    { name: 'onOpenChange', member: 'Root', type: '(open: boolean) => void', required: true }
  ])
  expect(dialog.examples.map(example => example.code)).toEqual([
    '<Dialog.Root />',
    ['<div>', '  <Dialog.Root>', '    <Dialog.Trigger />', '  </Dialog.Root>', '</div>'].join('\n')
  ])
})

test('editing Portal copy changes sourceSha256 after regenerate', () => {
  const fixtureRoot = createFixturePackage()
  const first = compileAgentCatalog({ packageRoot: fixtureRoot, write: false })
  writeFixture(
    fixtureRoot,
    'portal/button.mdx',
    ['---', 'title: Button', 'description: Edited button portal copy', '---', '', 'Changed copy.', ''].join('\n')
  )
  const second = compileAgentCatalog({ packageRoot: fixtureRoot, write: false })

  expect(second.sourceSha256).not.toBe(first.sourceSha256)
  expect(second.files['catalog/generated/agent/components.json']).not.toBe(
    first.files['catalog/generated/agent/components.json']
  )
})

test('ignores the generated agent catalog directory', () => {
  const gitignore = readFileSync(join(packageRoot, '.gitignore'), 'utf8')
  const ignored = spawnSync('git', ['check-ignore', '-v', 'packages/ui/catalog/generated/agent/components.json'], {
    cwd: join(packageRoot, '../..'),
    encoding: 'utf8'
  })

  expect(gitignore).toMatch(/catalog\/generated\/agent\//)
  expect(ignored.status).toBe(0)
  expect(ignored.stdout).toMatch(/catalog\/generated\/agent\//)
})

test('catalog:validate passes on the package tree', () => {
  const validated = spawnSync('node', ['scripts/validate-agent-catalog.mjs'], { cwd: packageRoot, encoding: 'utf8' })

  expect(validated.status).toBe(0)
  expect(validated.stderr).toBe('')
  expect(validated.stdout).toMatch(/^Validated agent catalog: \d+ components, \d+ icons\n$/)
})
