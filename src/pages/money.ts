// The page of a business: what is on its way, and the newest of everything.
import type { Business } from '../business/businesses.ts'
import { dayInWords, nextPayout } from '../money/clock.ts'
import type { Money, Next } from '../money/money-of.ts'
import { pounds } from '../money/pounds.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { paymentsByDay, payoutLines, refundLines } from './lists.ts'
import { FEE, missing, type Part } from './words.ts'

/** So many stand here at first. The rest is one step away. */
const FEW_PAYMENTS = 12, FEW = 5

export const moneyPage = ({ name }: Business, money: Money, now = Temporal.Now.instant()): Answer => frame({
  title: 'Your money', signedIn: true, here: '/money',
  body: html`
<h1>${name}</h1>
<section class="box" aria-labelledby="way">${way(money, now)}</section>
<div class="columns">
  <section class="box" aria-labelledby="payments">
    <div class="head"><h2 id="payments">Payments</h2>${money.payments?.length ? html`<a href="/payments">See all</a>` : ''}</div>
    ${money.payments ? newest(money) : missing('payments')}
  </section>
  <div class="stack">
    <section class="box" aria-labelledby="payouts"><h2 id="payouts">Payouts</h2>
      ${part('payouts', money.payouts, payoutLines, 'Your first one comes on the working day after your first payment.')}</section>
    <section class="box" aria-labelledby="refunds"><h2 id="refunds">Refunds</h2>
      ${part('refunds', money.refunds, refundLines, 'Nobody wanted their money back.')}</section>
  </div>
</div>`
})

function way(money: Money, now: Temporal.Instant): Part {
  const title = html`<h2 id="way">On its way to your bank</h2>`
  const { payments, refunds, payouts, next } = money
  const unseen = [!payments && 'payments', !refunds && 'refunds', !payouts && 'payouts'].filter(Boolean).join(' and ')
  if (!next) return html`${title}${missing(`next payout, because we can't see ${unseen ? `your ${unseen}` : 'all of your payments and refunds'}`)}`
  const last = payouts?.[0]
  return html`${title}
    <p class="big">${next.hasMore ? html`<span class="unseen">at least</span><span aria-hidden="true">≥ </span>` : ''}${pounds(next.amount)}</p>
    <div class="road" aria-hidden="true"></div>
    <div class="ends"><p>Taken ${last ? html`since the payout of ${dayInWords(last.day)}` : 'since you signed up'}</p><p>Leaves on <strong>${dayInWords(nextPayout(now))}</strong></p></div>
    <p class="quiet">${noteOn(next)}</p>`
}

function noteOn({ amount, hasMore, isExact }: Next): string {
  if (amount < 0) return 'You gave more back than you took since then. It comes off your next payout.'
  if (amount < 100) return 'We pay out from £1.00 on. Less than that waits for the next day.'
  if (isExact) return `Our fee of ${FEE} for each payment is off already.`
  return `Before our fee of ${FEE} for each payment.${hasMore ? ' You took more payments than we count here, so it is more than this.' : ''}`
}

const newest = ({ payments = [], refunds }: Money) => payments.length ? paymentsByDay(payments.slice(0, FEW_PAYMENTS), refunds) : html`
  <p>No payments yet. Choose something at your till, pay with a pretend card, and see it here a moment later.</p>
  <p><a class="button" href="/till">Open your till</a></p>`

function part<T>(name: string, all: T[] | undefined, lines: (some: T[]) => Part, none: string): Part {
  if (!all) return missing(name)
  if (!all.length) return html`<p class="quiet">${none}</p>`
  return html`${lines(all.slice(0, FEW))}${all.length > FEW ? html`<details><summary>Show ${all.length - FEW} more</summary>${lines(all.slice(FEW))}</details>` : ''}`
}
