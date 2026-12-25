// What the app refunds tells us, and the one thing that we ask it to do.
import { call } from '../platform/calls.ts'
import { Refused } from '../platform/callers.ts'
import { only } from './only.ts'
import { backTo } from './pages.ts'

export type Refund = {
  refund: string; payment: string; business: string; amount: number; currency: string
  reason?: string; state: 'asked' | 'sent' | 'done' | 'failed'; message?: string; at: string
}

/** The newest ones, or those that are older than the refund `before`. */
export async function refundsOf(business: string, before?: string): Promise<Refund[]> {
  const older = before ? `&before=${encodeURIComponent(before)}` : ''
  return only(200, 'refunds', await call('refunds', `GET /refunds?business=${business}${older}`)).refunds
}

/** Every refund that is younger than `at`. A payment is always older than its refunds, so this finds all that went back of it. */
export async function refundsSince(business: string, at?: string, newest?: Refund[]): Promise<Refund[]> {
  const { all, hasMore } = await backTo(at, newest ?? await refundsOf(business), last => refundsOf(business, last.refund))
  if (hasMore) throw new Error('refunds has more than we can wait for')
  return all
}

/** Asks once for each key, however often somebody presses the button. A no comes back in the words of refunds, and they are for people. */
export async function giveBack(payment: string, amount: number, reason: string, key: string): Promise<void> {
  const { status, body } = await call('refunds', 'POST /refunds', { body: { payment, amount, reason }, key })
  if (status !== 200 && status !== 202) throw new Refused(status, body?.message ?? 'That did not work. Please look at the amount.')
}
