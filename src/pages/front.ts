// The first page: what we do, what it costs, and the way of the money.
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { road } from './pictures.ts'
import { FEE } from './words.ts'

export const front = (): Answer => frame({
  title: 'Card payments for small businesses',
  body: html`
<section class="welcome">
  ${road}
  <div>
    <h1>Take cards today. Have your money the next working day.</h1>
    <p class="lead">For cafés, clinics and plumbers. ${FEE} for each payment, and nothing else.</p>
    <p class="buttons"><a class="button" href="/sign-up">Sign up</a><a class="button second" href="#way">See the way of your money</a></p>
  </div>
  <div class="box glimpse" role="img" aria-label="An example: a café has £251.90 on its way to its bank, and it leaves on Monday">
    <p class="quiet">On its way to your bank</p>
    <p class="big">£251.90</p>
    <div class="road"></div>
    <p>Leaves on <strong>Monday</strong></p>
  </div>
</section>
<section class="part" aria-labelledby="way">
  <h2 id="way">From the counter to your bank</h2>
  <ol class="stops">
    <li><p class="big">£20.00</p><h3>Your customer pays</h3><p>They type their card on a page of the card processor. We never see its number.</p></li>
    <li><p class="big">£0.33</p><h3>That is our fee</h3><p>${FEE}. No price for a month, and nothing to rent.</p></li>
    <li><p class="big">£19.67</p><h3>The rest is yours</h3><p>It leaves for your bank on the next working day, while you still sleep.</p></li>
  </ol>
</section>
<section class="part pair">
  <div><h2>The coffee was cold?</h2><p>Open the payment, and give all or a part of it back. You see when your customer has it.</p></div>
  <div><h2>Let your agent read along</h2><p>It may look at your payments, refunds and payouts. It can never move a penny.</p></div>
</section>`
})
