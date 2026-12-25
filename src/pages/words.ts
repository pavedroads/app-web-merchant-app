// Small pieces that more than one page needs: how a state is called, and what stands where a part is missing.
import type { Payment } from '../neighbours/payments.ts'
import type { Refund } from '../neighbours/refunds.ts'
import { html } from '../platform/page.ts'

/** A piece of a page. */
export type Part = ReturnType<typeof html>

export const FEE = '1.4 percent and 5 pence'

const PAYMENTS = { asked: ['waiting for the bank', 'wait'], taken: ['taken'], declined: ['declined', 'bad'] }
const REFUNDS = { asked: ['asked for', 'wait'], sent: ['on its way', 'wait'], done: ['given back'], failed: ['did not work', 'bad'] }

/** Only what is not finished, or went wrong, has a colour. The word always stands there too: a colour alone tells some people nothing. */
export const is = ([word, look]: string[]): Part => look ? html`<span class="is ${look}">${word}</span>` : html`<span class="quiet">${word}</span>`
export const stateOf = (payment: Payment): Part => is(PAYMENTS[payment.state])
export const stepOf = (refund: Refund): Part => is(REFUNDS[refund.state])

export const missing = (what: string, address = ''): Part => html`
  <p class="say"><strong>We can't show your ${what} right now.</strong> Nothing is lost, only this part does not answer. <a href="${address}">Look again</a> in a minute.</p>`

/** A sentence above a form, for whoever looks and for whoever listens. */
export const trouble = (text = ''): Part | '' => text && html`<p class="say bad" role="alert">${text}</p>`
