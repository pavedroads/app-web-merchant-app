// All payments of a business, fifty on a page.
import { dayOf } from '../money/clock.ts'
import { PAGE } from '../neighbours/pages.ts'
import type { Payment } from '../neighbours/payments.ts'
import type { Refund } from '../neighbours/refunds.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { paymentsByDay } from './lists.ts'
import { missing, type Part } from './words.ts'

export const paymentsPage = (payments: Payment[] | undefined, refunds: Refund[] | undefined, before: string | undefined): Answer => frame({
  title: 'Payments', signedIn: true, here: '/payments',
  body: html`
<div class="head"><h1>Payments</h1>${before ? html`<a href="/payments">To the newest</a>` : ''}</div>
${payments?.length && !refunds ? missing('refunds') : ''}
<div class="box">${!payments ? missing('payments') : payments.length ? days(payments, refunds, before) : html`
  <p>${before ? 'There are no older ones.' : 'No payments yet.'}</p><p><a class="button" href="/till">Open your till</a></p>`}</div>
${payments?.length === PAGE ? html`<p><a class="button second" href="/payments?before=${payments.at(-1)!.payment}">Show older ones</a></p>` : ''}`
})

/** The first and the last day may go on on the next page. */
function days(payments: Payment[], refunds: Refund[] | undefined, before: string | undefined): Part[] {
  const cut = [before && dayOf(payments[0].at), payments.length === PAGE && dayOf(payments.at(-1)!.at)]
  return paymentsByDay(payments, refunds, day => !cut.includes(day))
}
