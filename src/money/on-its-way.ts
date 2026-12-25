// What is on its way to a business: taken since its last payout, without what it gave back since.
import type { Payment } from '../neighbours/payments.ts'
import type { Payout } from '../neighbours/payouts.ts'
import type { Refund } from '../neighbours/refunds.ts'

/** Whatever came after the last payout waits for the next one. */
export const isSince = (last: Payout | undefined, at: string): boolean => !last || Temporal.Instant.compare(at, last.at) > 0

/** Before our fee. Only the ledger knows a balance to the penny, and it is not open to us. */
export function onItsWay(payments: Payment[], refunds: Refund[], last?: Payout): number {
  const taken = payments.filter(payment => payment.state === 'taken' && isSince(last, payment.at))
  const back = refunds.filter(refund => refund.state !== 'failed' && isSince(last, refund.at))
  return sum(taken) - sum(back)
}

/** What a business can still give back of one payment. A refund that failed counts for nothing. */
export const leftOf = (payment: Payment, refunds: Refund[]): number =>
  payment.state === 'taken' ? Math.max(0, payment.amount - sum(backOf(payment, refunds))) : 0

export const backOf = ({ payment }: Payment, refunds: Refund[]): Refund[] =>
  refunds.filter(refund => refund.payment === payment && refund.state !== 'failed')

export const sum = (things: { amount: number }[]): number => things.reduce((all, { amount }) => all + amount, 0)
