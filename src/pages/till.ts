// The till to try: a few things to sell, or an amount of your own.
import { pounds, typed } from '../money/pounds.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { cake, cup, slice, toast } from './pictures.ts'
import { trouble } from './words.ts'

const GOODS = [
  { name: 'Flat white', price: 340, picture: cup }, { name: 'Carrot cake', price: 420, picture: slice },
  { name: 'Cheese toastie', price: 650, picture: toast }, { name: 'Birthday cake', price: 2000, picture: cake }
]

export const tillPage = (text?: string, amount = ''): Answer => frame({
  status: text ? 422 : 200, title: 'Till', signedIn: true, here: '/till',
  body: html`
<div><h1>Your till</h1><p class="lead">What does your customer have?</p></div>
<form class="goods" action="/till/card">
  ${GOODS.map(({ name, price, picture }) => html`<button name="amount" value="${typed(price)}">${picture}<span>${name}</span><span class="sum">${pounds(price)}</span></button>`)}
</form>
<form class="fields" action="/till/card">
  ${trouble(text)}
  <div class="field">
    <label for="amount">Something else</label>
    <div class="money"><input id="amount" name="amount" value="${amount}" inputmode="decimal" required autocomplete="off" placeholder="0.00"></div>
  </div>
  <button>Take this amount</button>
</form>`
})
