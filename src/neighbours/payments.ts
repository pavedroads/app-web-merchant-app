// What the app payments tells us. The card of a customer is never part of it.
import { call } from '../platform/calls.ts'
import { only } from './only.ts'

/** `asked`: the bank of the card has not said yet whether it pays. That settles itself. */
export type Payment = { payment: string; business: string; amount: number; currency: string; state: 'asked' | 'taken' | 'declined'; at: string }

/** The newest ones, or those that are older than the payment `before`. */
export async function paymentsOf(business: string, before?: string): Promise<Payment[]> {
  const older = before ? `&before=${encodeURIComponent(before)}` : ''
  return only(200, 'payments', await call('payments', `GET /payments?business=${business}${older}`)).payments
}

/** One payment, or nothing when there is none with this name, or when it belongs to another business. */
export async function paymentOf(business: string, name: string): Promise<Payment | undefined> {
  if (!/^pay_[a-z0-9]{16}$/.test(name)) return undefined
  const answer = await call('payments', `GET /payments/${name}`)
  if (answer.status === 404) return undefined
  const payment = only(200, 'payments', answer) as Payment
  return payment.business === business ? payment : undefined
}
