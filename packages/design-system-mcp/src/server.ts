import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { findComponent, searchComponents, type ComponentDoc, type DesignSystemContent } from './content'

export const SERVER_NAME = 'harness-design-system'

const INSTRUCTIONS = [
  'Serves documentation for the Harness design system (package @harnessio/ui).',
  'Call list_components to find a component, then get_component for its overview and section ids, then get_component with `sections` to read only what you need.',
  'Each component has a confidence level. For fallback and unreviewed components, confirm props against the installed @harnessio/ui type declarations instead of guessing.'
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
  if (doc.sections.length === 0) return doc.intro
  const index = doc.sections.map(section => `- ${section.id}: ${section.title}`).join('\n')
  return `${doc.intro}\n\nSections (request with \`sections\`, or pass "all"):\n${index}`
}

function renderSections(doc: ComponentDoc, requested: string[]): ToolResult {
  const wantAll = requested.includes('all')
  const picked = wantAll ? doc.sections : doc.sections.filter(section => requested.includes(section.id))
  const missing = wantAll ? [] : requested.filter(id => !doc.sections.some(section => section.id === id))

  if (picked.length === 0) {
    const available = doc.sections.map(section => section.id).join(', ') || 'none'
    return text(`No matching sections for ${doc.name}. Available: ${available}`, true)
  }

  const body = picked.map(section => `## ${section.title}\n\n${section.body}`).join('\n\n')
  const note = missing.length ? `\n\nUnknown sections skipped: ${missing.join(', ')}` : ''
  return text(`# ${doc.name}\n\n${body}${note}`)
}

function renderList(docs: ComponentDoc[]): string {
  return docs.map(doc => `- ${doc.name} (${doc.confidence}): ${doc.summary}`).join('\n')
}

export function createServer(content: DesignSystemContent): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: content.version }, { instructions: INSTRUCTIONS })

  server.registerTool(
    'list_components',
    {
      title: 'List components',
      description:
        'List Harness design system components with confidence level and one-line summary. Pass `query` to filter by name, alias, or summary.',
      inputSchema: {
        query: z.string().optional().describe('Filter text, for example "modal" or "table"')
      }
    },
    async ({ query }) => {
      const docs = searchComponents(content, query)
      if (docs.length === 0) return text(`No components match "${query}". Call list_components without a query.`)
      return text(`${content.package}@${content.version}\n\n${renderList(docs)}`)
    }
  )

  server.registerTool(
    'get_component',
    {
      title: 'Get component documentation',
      description:
        'Get Harness design system docs for a component by name or alias. Without `sections` returns an overview and section ids.',
      inputSchema: {
        name: z.string().describe('Component name or alias, for example Button or modal'),
        sections: z.array(z.string()).optional().describe('Section ids to return, or ["all"]')
      }
    },
    async ({ name, sections }) => {
      const doc = findComponent(content, name)
      if (!doc) {
        const matches = searchComponents(content, name).slice(0, 10)
        const hint = matches.length
          ? `Closest matches: ${matches.map(match => match.name).join(', ')}.`
          : 'Call list_components to see what exists.'
        return text(
          `"${name}" is not in ${content.package}@${content.version}. ${hint} For anything else, inspect the installed type declarations.`,
          true
        )
      }
      if (!sections || sections.length === 0) return text(renderOverview(doc))
      return renderSections(doc, sections)
    }
  )

  return server
}
