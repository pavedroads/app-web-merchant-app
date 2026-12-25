// Plays the three apps and the partner around us, from the same files as `pave app run`: tests/stand-ins/<name>.json.
// A test can put another answer in front of them, or make one of them silent.
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

type Answer = { status: number; body?: any }
type Entry = { method: string; path: string; answer: Answer | 'silent' | ((query: URLSearchParams) => Answer) }
export type Asked = { who: string; method: string; path: string; key?: string; secret?: string; body?: any }

export async function neighbours(t: { after: (work: () => void) => void }) {
  const names = ['payments', 'refunds', 'payouts', 'identity-check']
  const entries = new Map<string, Entry[]>(names.map(name => [name, JSON.parse(readFileSync(`tests/stand-ins/${name}.json`, 'utf8'))]))
  const said: (Entry & { who: string })[] = [], asked: Asked[] = []

  const server = createServer(async (request, reply) => {
    const [, who, ...rest] = request.url!.split('/'), path = `/${rest.join('/')}`, parts = []
    for await (const part of request) parts.push(part)
    asked.push({ who, method: request.method!, path, key: request.headers['idempotency-key'] as string, secret: request.headers.authorization, body: parts.length ? JSON.parse(Buffer.concat(parts).toString()) : undefined })
    const found = [...said.filter(entry => entry.who === who), ...entries.get(who)!].find(entry => entry.method === request.method && fits(entry.path, path.split('?')[0]))
    if (found?.answer === 'silent') return
    const answer = typeof found?.answer === 'function' ? found.answer(new URL(path, 'http://here').searchParams) : found?.answer
    const { status, body } = answer ?? { status: 503 }
    reply.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.closeAllConnections(); server.close() })

  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return {
    /** Everything that somebody asked them, in order. */
    asked,
    /** says('refunds', 'GET /refunds', 'silent') */
    says(who: string, what: string, answer: Entry['answer']) {
      const [method, path] = what.split(' ')
      said.unshift({ who, method, path, answer })
    },
    /** From now on they answer from their files again. */
    forget() { said.length = 0 },
    environment: { IDENTITY_CHECK_KEY: 'made-up', ...Object.fromEntries(names.map(name => [`${name.toUpperCase().replaceAll('-', '_')}_URL`, `${at}/${name}`])) }
  }
}

/** /payments/{payment} fits /payments/pay_1 */
const fits = (pattern: string, path: string) => {
  const want = pattern.split('/'), have = path.split('/')
  return want.length === have.length && want.every((word, place) => word === have[place] || word.startsWith('{'))
}
