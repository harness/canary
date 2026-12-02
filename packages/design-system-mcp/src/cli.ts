import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import { createServer, loadContent } from './index'

async function main(): Promise<void> {
  const server = createServer(loadContent())
  await server.connect(new StdioServerTransport())
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
