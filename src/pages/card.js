// The pretend card page. The browser itself speaks with the app payments, so a card never comes to our pages.
const form = document.querySelector('#card'), said = document.querySelector('#said'), paid = document.querySelector('#paid')
const { payAt, business, amount } = form.dataset
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => 'abcdefghijklmnopqrstuvwxyz234567'[byte % 32]).join('')
const say = (text, look = '') => { said.hidden = false; said.className = `say ${look}`; said.textContent = text }

let busy = false
let open                     // the payment without an answer. It keeps its key and its card, so whoever presses again pays once

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (busy) return
  busy = true
  open ??= { key: random(), card: form.elements.card.value + random() }
  say('Asking the bank of this card …')
  const answer = await pay(open).catch(() => undefined)
  busy = false
  if (!answer) return say('No answer came. Press again: you pay only once.', 'bad')
  open = undefined
  if (answer.state !== 'taken') return say(answer.message, 'bad')
  form.hidden = true
  paid.hidden = false
  paid.querySelector('h1').focus()
})

/** While the bank has not said anything, payments answers `asked`. Then we ask again, with the same key. */
async function pay({ key, card }) {
  for (let tries = 0; tries < 10; tries++) {
    const answer = await fetch(payAt, {
      method: 'POST', headers: { 'content-type': 'application/json', 'idempotency-key': key },
      body: JSON.stringify({ business, amount: Number(amount), currency: 'GBP', card })
    })
    if (answer.status >= 500) return undefined
    const body = await answer.json()
    if (body.state !== 'asked') return body
    say('The bank of this card is still thinking …')
    await new Promise(done => setTimeout(done, 2500))
  }
}
