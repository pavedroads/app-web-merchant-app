// Corner Café, which signed up already, and a browser for it that shows no pictures.
import { readFileSync } from 'node:fs'
import type { TestContext } from 'node:test'
import { query } from '../src/platform/database.ts'
import { startDatabase } from './database.ts'
import { neighbours } from './neighbours.ts'
import { start } from './start.ts'

/** The key of tables/test-data.sql. It opens a café on a laptop, and nothing anywhere else. */
export const KEY = 'the-key-of-corner-cafe-on-your-laptop-only-'
/** Its payment of £20.00, of which £5.00 went back. */
export const PAYMENT = 'pay_000000000laptop4'

export async function startWith(t: TestContext, component: string) {
  process.env.DB_URL = await startDatabase(t)
  const around = await neighbours(t)
  const { address, lines } = await start(t, component, { DB_URL: process.env.DB_URL, ...around.environment })
  await query(readFileSync('tables/test-data.sql', 'utf8'))
  return { address, lines, ...around }
}

type Visit = { key?: string; form?: Record<string, string>; origin?: string }

/** Opens a page, or sends a form. It does not go on to the next page by itself, so a test sees each step. */
export async function visit(url: string, { key, form, origin = new URL(url).origin }: Visit = {}) {
  const headers: Record<string, string> = { ...(key ? { cookie: `key=${key}` } : {}), ...(form ? { origin } : {}) }
  const answer = await fetch(url, { method: form ? 'POST' : 'GET', headers, body: form && new URLSearchParams(form), redirect: 'manual' })
  return { status: answer.status, headers: answer.headers, text: await answer.text() }
}

/** What stands in a hidden or a filled field of a form. */
export const valueOf = (page: string, name: string): string | undefined => new RegExp(`name="${name}" value="([^"]*)"`).exec(page)?.[1]
