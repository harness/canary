import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { findComponent, listComponentNames, type ComponentDoc, type DesignSystemContent } from './content'

export const SERVER_NAME = 'harness-design-system'

const INSTRUCTIONS = [
  'Serves documentation for the Harness design system (package @harnessio/ui).',
  'Call get_component with a component name to get its overview and section list, then call it again with `sections` to read only the sections you need.',
  'Coverage is partial. When a component is not documented, inspect the installed @harnessio/ui type declarations instead of guessing props.'
].join(' ')

interface ToolResult {
  [key: string]: unknown
  content: { type: 'text'; text: string }[]
  isError?: boolean
}

const text = (value: string, isError = false): ToolResult => ({
  content: [{ type: 'text', text: value }],
  ...(isError ? { isError: true } : {})
})

function renderOverview(doc: ComponentDoc): string {
  const index = doc.sections.map(section => `- ${section.id}: ${section.title}`).join('\n')
  return `${doc.intro}\n\nSections (request with \`sections\`, or pass "all"):\n${index}`
}

function renderSections(doc: ComponentDoc, requested: string[]): ToolResult {
  const wantAll = requested.includes('all')
  const picked = wantAll ? doc.sections : doc.sections.filter(section => requested.includes(section.id))
  const missing = wantAll ? [] : requested.filter(id => !doc.sections.some(section => section.id === id))

  if (picked.length === 0) {
    const available = doc.sections.map(section => section.id).join(', ')
    return text(`No matching sections for ${doc.name}. Available: ${available}`, true)
  }

  const body = picked.map(section => `## ${section.title}\n\n${section.body}`).join('\n\n')
  const note = missing.length ? `\n\nUnknown sections skipped: ${missing.join(', ')}` : ''
  return text(`# ${doc.name}\n\n${body}${note}`)
}

export function createServer(content: DesignSystemContent): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: content.version }, { instructions: INSTRUCTIONS })

  server.registerTool(
    'get_component',
    {
      title: 'Get component documentation',
      description: `Get Harness design system docs for a component. Without \`sections\` returns an overview and section ids. Documented: ${listComponentNames(content).join(', ')}.`,
      inputSchema: {
        name: z.string().describe('Component name, for example Button'),
        sections: z.array(z.string()).optional().describe('Section ids to return, or ["all"]')
      }
    },
    async ({ name, sections }) => {
      const doc = findComponent(content, name)
      if (!doc) {
        const known = listComponentNames(content).join(', ')
        return text(
          `"${name}" is not documented in ${content.package}@${content.version}. Documented components: ${known}. For others, inspect the installed type declarations.`,
          true
        )
      }
      if (!sections || sections.length === 0) return text(renderOverview(doc))
      return renderSections(doc, sections)
    }
  )

  return server
}
