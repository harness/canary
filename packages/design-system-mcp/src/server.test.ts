import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { describe, expect, it } from 'vitest'

import { componentDocFromRecord, guidelineDocFromRecord, type CatalogComponentRecord } from './catalog'
import type { DesignSystemContent } from './content'
import { parseContent } from './index'
import { createServer } from './server'

const baseRecord: CatalogComponentRecord = {
  exportName: 'Dialog',
  import: 'import { Dialog } from "@harnessio/ui/components"',
  aliases: ['modal'],
  members: ['Root', 'Content'],
  summary: 'A window overlaid on the page.',
  confidence: 'fallback',
  useWhen: [],
  avoidWhen: [],
  related: [],
  props: [
    { name: 'open', member: 'Root', type: 'boolean', required: false, default: 'false', description: 'Open state.' },
    { name: 'size', member: 'Content', type: "'sm' | 'md'", required: true }
  ],
  do: [],
  dont: [],
  examples: [{ id: 'portal-fence-1', code: '<Dialog.Root />' }],
  sourcePath: 'src/components/dialog/index.ts',
  portalPath: '../../apps/portal/src/content/docs/components/feedback/dialog.mdx'
}

const content: DesignSystemContent = {
  package: '@harnessio/ui',
  version: '1.0.0',
  components: {
    Dialog: componentDocFromRecord(baseRecord),
    Spacer: componentDocFromRecord({
      ...baseRecord,
      exportName: 'Spacer',
      aliases: [],
      members: [],
      summary: 'Spacer in the layout family.',
      confidence: 'unreviewed',
      props: [],
      examples: [],
      portalPath: undefined
    }),
    Button: componentDocFromRecord({
      ...baseRecord,
      exportName: 'Button',
      aliases: [],
      members: [],
      summary: 'The only guaranteed-actionable control.',
      confidence: 'guided',
      useWhen: ['A person activates something.'],
      avoidWhen: ['The target is a route → **Link**'],
      related: ['Link'],
      do: ['Label the action.'],
      dont: ['Do not navigate with a Button.'],
      props: [
        {
          name: 'variant',
          type: "'primary' | 'outline'",
          required: false,
          default: 'primary',
          values: [{ name: 'primary', whenToUse: 'The one action the view exists for.' }, { name: 'outline' }]
        },
        { name: 'tagline', type: 'node', required: false },
        { name: 'disabled', type: 'boolean', required: false, default: 'false' },
        {
          name: 'size',
          type: "'sm' | 'md'",
          required: false,
          values: [{ name: 'sm', description: 'Compact rows.' }, { name: 'md' }]
        }
      ],
      guidePath: '../../skills/harness-design-system/button',
      guide: '## Decision Framework\n\nVariant is emphasis.',
      portalPath: undefined
    })
  },
  guidelines: {
    rules: guidelineDocFromRecord({
      id: 'rules',
      kind: 'rules',
      title: 'Shared Rules',
      summary: 'Rules every page follows',
      body: 'No hex colours.'
    }),
    installation: guidelineDocFromRecord({
      id: 'installation',
      title: 'Installation',
      summary: 'Install the package',
      rules: ['Import styles.css once.']
    })
  }
}

async function connect(): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  await createServer(content).connect(serverTransport)
  const client = new Client({ name: 'test', version: '0.0.0' })
  await client.connect(clientTransport)
  return client
}

const textOf = (result: unknown): string => (result as { content: { text: string }[] }).content[0].text

describe('parseContent', () => {
  it('rejects malformed or incomplete bundled content', () => {
    expect(() => parseContent('{ not json')).toThrow(/Invalid content\/index.json/)
    expect(() => parseContent('{"package":"@harnessio/ui"}')).toThrow(/expected package, version, components/)
    expect(parseContent(JSON.stringify(content)).package).toBe('@harnessio/ui')
  })
})

describe('componentDocFromRecord', () => {
  it('builds props, examples, and no empty guidance section', () => {
    const doc = componentDocFromRecord(baseRecord)
    expect(doc.sections.map(section => section.id)).toEqual(['props', 'examples'])
    expect(doc.sections[0].body).toContain('### Dialog.Root')
    expect(doc.sections[0].body).toContain("- `size` (required): `'sm' | 'md'`")
    expect(doc.intro).toContain('Confidence: fallback')
    expect(doc.intro).toContain(
      'Compiled from Portal page: apps/portal/src/content/docs/components/feedback/dialog.mdx'
    )
  })
})

describe('guided components', () => {
  it('puts guidance first, adds value guidance, and serves the usage guide', () => {
    const doc = content.components.Button
    expect(doc.sections.map(section => section.id)).toEqual(['guidance', 'props', 'examples', 'guide'])
    const props = doc.sections.find(section => section.id === 'props')?.body ?? ''
    expect(props).toContain('  - `primary`: The one action the view exists for.')
    expect(props).not.toContain('`outline`:')
    expect(props).toContain('- `disabled`: `boolean`, default `false`')
    expect(props).toContain('  - `sm`: Compact rows.')
    expect(props).not.toContain('`md`:')
    expect(doc.intro).toContain('Confidence: guided')
    expect(doc.intro).toContain(
      'Compiled from guide: skills/harness-design-system/button (canary repo, not served here)'
    )
  })
})

describe('get_guideline', () => {
  it('lists guidelines grouped by kind', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_guideline', arguments: {} })
    expect(textOf(result)).toContain('Rules\n- rules: Rules every page follows')
    expect(textOf(result)).toContain('Foundations\n- installation: Install the package')
  })

  it('returns one guideline body, including rule lists', async () => {
    const client = await connect()
    expect(textOf(await client.callTool({ name: 'get_guideline', arguments: { id: 'rules' } }))).toBe(
      '# Shared Rules\n\nNo hex colours.'
    )
    expect(textOf(await client.callTool({ name: 'get_guideline', arguments: { id: 'installation' } }))).toContain(
      '- Import styles.css once.'
    )
  })

  it('does not resolve inherited object keys as guidelines', async () => {
    const client = await connect()
    for (const id of ['constructor', '__proto__', 'toString']) {
      const result = await client.callTool({ name: 'get_guideline', arguments: { id } })
      expect(result.isError).toBe(true)
      expect(textOf(result)).toContain(`No guideline "${id}"`)
    }
  })

  it('reports unknown ids with the available list', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_guideline', arguments: { id: 'motion' } })
    expect(result.isError).toBe(true)
    expect(textOf(result)).toContain('Available: rules, installation')
  })
})

describe('list_components', () => {
  it('filters by alias and shows confidence', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'list_components', arguments: { query: 'modal' } })
    expect(textOf(result)).toContain('- Dialog (fallback): A window overlaid on the page.')
    expect(textOf(result)).not.toContain('Spacer')
  })
})

describe('get_component', () => {
  it('resolves aliases and returns an overview with section ids', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'modal' } })
    expect(textOf(result)).toContain('# Dialog')
    expect(textOf(result)).toContain('- props: Props')
  })

  it('matches section ids regardless of case and spacing', async () => {
    const client = await connect()
    const result = await client.callTool({
      name: 'get_component',
      arguments: { name: 'Dialog', sections: [' Props '] }
    })
    expect(result.isError).toBeUndefined()
    expect(textOf(result)).toContain('`open`')
    expect(textOf(result)).not.toContain('Unknown sections')
  })

  it('prefers an exact component name over another component alias', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'button' } })
    expect(textOf(result)).toContain('# Button')
  })

  it('returns only the requested sections', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Dialog', sections: ['props'] } })
    expect(textOf(result)).toContain('`open`')
    expect(textOf(result)).not.toContain('<Dialog.Root />')
  })

  it('tells agents to check type declarations for unreviewed components', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Spacer' } })
    expect(textOf(result)).toContain('inspect the installed type declarations')
    expect(textOf(result)).not.toContain('Sections')
  })

  it('says where props come from for an unreviewed component that has them', () => {
    const doc = componentDocFromRecord({
      ...baseRecord,
      exportName: 'Spacer',
      confidence: 'unreviewed',
      props: [{ name: 'size', type: "'sm' | 'md'", required: false }],
      examples: [],
      portalPath: undefined
    })
    expect(doc.intro).toContain('Props come from the component types')
    expect(doc.intro).not.toContain('inspect the installed type declarations')
  })

  it('returns the overview when "all" is requested for a component with no sections', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Spacer', sections: ['all'] } })
    expect(result.isError).toBeUndefined()
    expect(textOf(result)).toContain('inspect the installed type declarations')
  })

  it('reports unknown components as an error with close matches', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Dia' } })
    expect(result.isError).toBe(true)
    expect(textOf(result)).toContain('Closest matches: Dialog')
  })
})
