// Everything about the money of one business. Three apps know it, and we ask all three at once.
import { backTo } from '../neighbours/pages.ts'
import { payoutsOf, type Payout } from '../neighbours/payouts.ts'
import { paymentsOf, type Payment } from '../neighbours/payments.ts'
import { refundsOf, refundsSince, type Refund } from '../neighbours/refunds.ts'
import { printError } from '../platform/lines.ts'
import { onItsWay } from './on-its-way.ts'

/** A part that is missing: its app did not answer. The page opens all the same, and says so. */
export type Money = { payments?: Payment[]; refunds?: Refund[]; payouts?: Payout[]; next?: Next }
/**
 * What leaves with the next payout. `isExact`: this is what the ledger owes, after our fee. While it does not say so we count ourselves, before the fee:
 * then a payment of the last seconds before a payout is missing, and `hasMore` means that there were too many to count.
 */
export type Next = { amount: number; hasMore: boolean; isExact?: boolean }

export async function moneyOf(business: string): Promise<Money> {
  const [payments, refunds, paidOut] = await Promise.all([
    orNothing('payments', paymentsOf(business)), orNothing('refunds', refundsOf(business)), orNothing('payouts', payoutsOf(business))
  ])
  const payouts = paidOut?.payouts, owed = paidOut?.owed
  const next = owed !== undefined ? { amount: owed, hasMore: false, isExact: true } : payments && refunds && payouts && await orNothing('payments', nextOf(business, payments, refunds, payouts[0]))
  return { payments, refunds, payouts, next }
}

async function nextOf(business: string, newest: Payment[], refunds: Refund[], last: Payout | undefined): Promise<Next> {
  const [{ all, hasMore }, back] = await Promise.all([
    backTo(last?.at, newest, one => paymentsOf(business, one.payment)), refundsSince(business, last?.at, refunds)
  ])
  return { amount: onItsWay(all, back, last), hasMore }
}

export async function orNothing<T>(called: string, asked: Promise<T>): Promise<T | undefined> {
  try {
    return await asked
  } catch (error) {
    printError('a part is missing', error, { called })
    return undefined
  }
}
