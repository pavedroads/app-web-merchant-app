// The lists of payments, refunds and payouts, as they stand on more than one page.
import { dayInWords, dayOf, shortDay, timeOf } from '../money/clock.ts'
import { backOf, sum } from '../money/on-its-way.ts'
import { pounds } from '../money/pounds.ts'
import type { Payment } from '../neighbours/payments.ts'
import type { Payout } from '../neighbours/payouts.ts'
import type { Refund } from '../neighbours/refunds.ts'
import { html } from '../platform/page.ts'
import { is, type Part, stateOf, stepOf } from './words.ts'

/** One table for each day, the newest first. A sum stands only at a day whose payments are all here: any other would be too small. */
export function paymentsByDay(payments: Payment[], refunds: Refund[] = [], isWhole: (day: string) => boolean = () => false): Part[] {
  const today = dayOf(Temporal.Now.instant().toString())
  return Object.entries(Object.groupBy(payments, payment => dayOf(payment.at))).map(([day, all = []]) => table(
    'Time', all.map(payment => paymentLine(payment, refunds)),
    html`<caption><strong>${day === today ? 'Today' : dayInWords(day)}</strong>${isWhole(day) ? html` <span>${pounds(sum(all.filter(one => one.state === 'taken')))} taken</span>` : ''}</caption>`
  ))
}

function paymentLine(payment: Payment, refunds: Refund[]): Part {
  const back = sum(backOf(payment, refunds))
  return line(
    html`<a href="/payments/${payment.payment}" aria-label="Payment of ${pounds(payment.amount)} at ${timeOf(payment.at)}">${timeOf(payment.at)}</a>`,
    html`${stateOf(payment)} ${back > 0 ? is([`${back === payment.amount ? 'all' : pounds(back)} given back`, 'wait']) : ''}`, payment.amount
  )
}

/** On the page of a payment, its refunds lead nowhere: they would lead to the same page. */
export const refundLines = (refunds: Refund[], isLinked = true): Part => table('Day', refunds.map(refund => line(
  isLinked ? html`<a href="/payments/${refund.payment}" aria-label="Refund of ${pounds(refund.amount)}, asked for on ${shortDay(dayOf(refund.at))}">${shortDay(dayOf(refund.at))}</a>` : shortDay(dayOf(refund.at)),
  html`${stepOf(refund)} <span class="quiet">${refund.reason}</span>${refund.message ? html`<br><span class="quiet">${refund.message}</span>` : ''}`, refund.amount
)))

export const payoutLines = (payouts: Payout[]): Part =>
  table('Day', payouts.map(payout => line(shortDay(payout.day), html`<span class="quiet">sent to your bank</span>`, payout.amount)))

const table = (first: string, lines: Part[], caption: Part | '' = ''): Part => html`
<table>${caption}
  <thead class="unseen"><tr><th scope="col">${first}</th><th scope="col">State</th><th scope="col">Amount</th></tr></thead>
  <tbody>${lines}</tbody>
</table>`

const line = (when: Part | string, state: Part, amount: number): Part => html`
    <tr><th scope="row">${when}</th><td>${state}</td><td class="sum">${pounds(amount)}</td></tr>`
