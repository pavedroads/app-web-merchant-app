// One payment, and the button that gives money back.
import { randomUUID } from 'node:crypto'
import { dayInWords, dayOf, timeOf } from '../money/clock.ts'
import { leftOf } from '../money/on-its-way.ts'
import { pounds, typed } from '../money/pounds.ts'
import type { Payment } from '../neighbours/payments.ts'
import type { Refund } from '../neighbours/refunds.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { refundLines } from './lists.ts'
import { missing, type Part, stateOf, trouble } from './words.ts'

/** What somebody typed before it went wrong. The key stays the same, so a second press never gives money back twice. */
type Again = { status: number; text: string; amount: string; reason: string; key: string }

export function paymentPage(payment: Payment, refunds: Refund[] | undefined, { asked = false, again }: { asked?: boolean; again?: Again } = {}): Answer {
  const mine = refunds?.filter(refund => refund.payment === payment.payment)
  const left = mine && leftOf(payment, mine)          // without refunds, nobody knows
  const goesBack = asked && (!mine || mine.some(({ state }) => state === 'asked' || state === 'sent'))          // somebody may open this address again next week
  return frame({
    status: again?.status, title: `Payment of ${pounds(payment.amount)}`, signedIn: true,
    body: html`
<div class="narrow">
  <p><a href="/payments">All payments</a></p>
  <h1>${pounds(payment.amount)}</h1>
  <p>${stateOf(payment)} ${dayInWords(dayOf(payment.at))}, ${timeOf(payment.at)}</p>
  <p><code class="quiet">${payment.payment}</code></p>
  ${goesBack ? html`<p class="say good" role="status">We are giving the money back. It takes a moment until your customer has it.</p>` : ''}
  ${!mine ? missing('refunds', `/payments/${payment.payment}`) : mine.length > 0 ? html`<section class="box"><h2>Given back</h2>${refundLines(mine, false)}</section>` : ''}
  ${left || again ? form(payment, left, again) : ''}
</div>`
  })
}

const form = ({ payment }: Payment, left?: number, again?: Again): Part => html`
<section class="box">
  <h2>Give money back</h2>
  ${trouble(again?.text)}
  ${left ? html`<p>Up to ${pounds(left)} can go back to this customer.</p>` : ''}
  <form class="fields" method="post" action="/refunds">
    <input type="hidden" name="payment" value="${payment}">
    <input type="hidden" name="idempotency-key" value="${again?.key ?? randomUUID()}">
    <div class="field">
      <label for="amount">Amount</label>
      <div class="money"><input id="amount" name="amount" value="${again?.amount ?? typed(left ?? 0)}" inputmode="decimal" required autocomplete="off"${again?.status === 422 ? html` aria-invalid="true"` : ''}></div>
    </div>
    <div class="field">
      <label for="reason">Why?</label>
      <span class="quiet" id="reason-hint">For your own list. Please write nothing about the customer</span>
      <input id="reason" name="reason" value="${again?.reason ?? ''}" maxlength="100" autocomplete="off" aria-describedby="reason-hint">
    </div>
    <button>Give money back</button>
  </form>
</section>`
