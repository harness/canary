import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { describe, expect, it } from 'vitest'

import { parseComponentDoc, type DesignSystemContent } from './content'
import { createServer } from './server'

const markdown = [
  '# Button',
  '',
  'Package: @harnessio/ui@1.0.0.',
  '',
  '## Usage',
  '',
  '```tsx',
  '## not a heading',
  '<Button>Save</Button>',
  '```',
  '',
  '## Props',
  '',
  'variant: primary | secondary'
].join('\n')

const content: DesignSystemContent = {
  package: '@harnessio/ui',
  version: '1.0.0',
  components: { Button: parseComponentDoc('Button', markdown) }
}

async function connect(): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  await createServer(content).connect(serverTransport)
  const client = new Client({ name: 'test', version: '0.0.0' })
  await client.connect(clientTransport)
  return client
}

const textOf = (result: unknown): string => (result as { content: { text: string }[] }).content[0].text

describe('parseComponentDoc', () => {
  it('splits on level-2 headings and ignores headings inside code fences', () => {
    const doc = parseComponentDoc('Button', markdown)
    expect(doc.sections.map(section => section.id)).toEqual(['usage', 'props'])
    expect(doc.sections[0].body).toContain('## not a heading')
  })
})

describe('get_component', () => {
  it('returns an overview with section ids when no sections are requested', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'button' } })
    expect(textOf(result)).toContain('- props: Props')
  })

  it('returns only the requested sections', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Button', sections: ['props'] } })
    expect(textOf(result)).toContain('variant: primary')
    expect(textOf(result)).not.toContain('<Button>Save</Button>')
  })

  it('reports undocumented components as an error and lists what exists', async () => {
    const client = await connect()
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Table' } })
    expect(result.isError).toBe(true)
    expect(textOf(result)).toContain('Documented components: Button')
  })
})
