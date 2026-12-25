// The component `assistant`: what the agent of a business may know. It speaks MCP, and it only reads.
import { answerMcp } from './assistant/mcp.ts'
import { toolsOf } from './assistant/tools.ts'
import { businessWith } from './business/businesses.ts'
import { isFromOurPage } from './pages/way-in.ts'
import { Refused } from './platform/callers.ts'
import { type Call, serve } from './platform/serve.ts'

export const start = () => serve({
  'POST /mcp': { action: 'read', answer: async call => answerMcp(call, toolsOf(await businessOf(call))) },
  'GET /mcp': { action: 'read', answer: () => { throw new Refused(405, 'Send your question with POST.') } }
})

/** The key comes in a header and never as an input of a tool, so the agent itself never sees it. */
async function businessOf({ headers }: Call) {
  if (!isFromOurPage(headers)) throw new Refused(403, 'An agent calls this address, and no page in a browser.')
  const business = await businessWith(headers.authorization?.replace('Bearer ', ''))
  if (!business) throw new Refused(401, 'This key opens nothing. It is the last part of the link that the business got when it signed up.')
  return business
}
