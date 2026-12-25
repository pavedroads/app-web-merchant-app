// The pretend card page. In real life it belongs to the card processor, and we never see what a customer types there.
import { readFileSync } from 'node:fs'
import type { Business } from '../business/businesses.ts'
import { pounds } from '../money/pounds.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { tick } from './pictures.ts'

const script = readFileSync(`${import.meta.dirname}/card.js`, 'utf8')
const CARDS = [
  { token: 'tok_ok_', name: 'A card that works', text: 'The bank says yes at once' },
  { token: 'tok_declined_', name: 'An empty card', text: 'The bank says no' },
  { token: 'tok_slow_', name: 'A slow card', text: 'The bank thinks for two seconds' }
]

/** `payAt` is the address of payments for a browser. The page calls it by itself, so the card never comes to us. */
export const cardPage = ({ business, name }: Business, amount: number, payAt: string): Answer => frame({
  title: `Pay ${pounds(amount)}`, isCardPage: true, script: { text: script, calls: new URL(payAt).origin },
  body: html`
<div class="narrow">
  <form id="card" class="loose" data-pay-at="${payAt}" data-business="${business}" data-amount="${amount}">
    <div><h1>Pay ${pounds(amount)}</h1><p class="lead">to ${name}</p></div>
    <fieldset class="cards">
      <legend>Which card?</legend>
      ${CARDS.map(({ token, name, text }, place) => html`<label class="card"><input type="radio" name="card" value="${token}"${place === 0 ? html` checked` : ''}><span><strong>${name}</strong>${text}</span><span class="mini ${token}"></span></label>`)}
    </fieldset>
    <p id="said" class="say" role="status" hidden></p>
    <p class="buttons"><button>Pay ${pounds(amount)}</button><a class="button second" href="/till">Back to the till</a></p>
    <p class="quiet">The real card page belongs to the card processor, and we never see what is typed there. These cards are made up.</p>
  </form>
  <div id="paid" class="loose" hidden>
    ${tick}
    <h1 tabindex="-1">Paid ${pounds(amount)}</h1>
    <p class="lead">${name} says thank you.</p>
    <p class="buttons"><a class="button" href="/till">Next customer</a><a class="button second" href="/money">See your money</a></p>
  </div>
  <noscript><p class="say bad">This one page needs JavaScript, because your browser itself speaks with the app payments.</p></noscript>
</div>`
})
