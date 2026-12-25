// The component `assistant`: what the agent of a business may know. It speaks MCP, and it only reads.
import { answerMcp } from './assistant/mcp.ts'
import { toolsOf } from './assistant/tools.ts'
import { type Business, businessWith } from './business/businesses.ts'
import { isFromOurPage } from './pages/way-in.ts'
import { Refused } from './platform/callers.ts'
import { type Call, FRONT, serve } from './platform/serve.ts'

/** The key comes in a header and never as an input of a tool, so the agent itself never sees it. Whose key it is, the route finds in `agent`. */
export const start = () => serve({
  'POST /mcp': { action: 'read', answer: call => answerMcp(call, toolsOf(businessOf(call))) },
  'GET /mcp': { action: 'read', answer: () => { throw new Refused(405, 'Send your question with POST.') } }
}, { ...FRONT, agentOf: businessWith })

function businessOf({ headers, agent }: Call): Business {
  if (!isFromOurPage(headers)) throw new Refused(403, 'An agent calls this address, and no page in a browser.')
  return agent
}
