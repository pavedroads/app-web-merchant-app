// What the app payouts tells us: each payment from us to the bank of a business.
import { call } from '../platform/calls.ts'
import { only } from './only.ts'

/** `at` is the moment at which payouts asked what we owe. Whatever was paid before that is in it. */
export type Payout = { payout: string; day: string; at: string; amount: number; currency: string; state: string }

/** The newest first, and what we owe this business now: after our fee, to the penny. `owed` is missing while the ledger does not say it. */
export async function payoutsOf(business: string): Promise<{ payouts: Payout[]; owed?: number }> {
  return only(200, 'payouts', await call('payouts', `GET /payouts?business=${business}`))
}
