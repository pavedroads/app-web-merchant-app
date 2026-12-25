// The page where a business signs up, and the one on which it gets its link.
import { randomInt } from 'node:crypto'
import type { SignUp, Troubles } from '../business/form.ts'
import { newKey } from '../business/key.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'
import { type Part, trouble } from './words.ts'

const EXAMPLES = ['Corner Café', 'Example Clinic', 'Pretend Plumbers', 'Sample Bakery', 'Made-up Flowers']
const EMPTY: SignUp = { name: '', address: '', number: '' }

/** Whoever only wants to look around does not have to invent a business. */
export function example(): SignUp {
  const some = randomInt(10_000)
  return { name: `${EXAMPLES[some % EXAMPLES.length]} (invented)`, address: `${some % 98 + 1} Example Street, Sampletown`, number: `INV-${String(some).padStart(4, '0')}1` }
}

type More = { status?: number; troubles?: Troubles; text?: string; key?: string }

/** The form carries the key that the business will get. Pressing twice sends the same key, so it signs up once. */
export const signUpForm = (said = EMPTY, { status, troubles = {}, text, key = newKey() }: More = {}): Answer => frame({
  status, title: status ? 'Please look again: sign up' : 'Sign up',
  body: html`
<div class="narrow">
  <h1>Sign up</h1>
  <p class="lead">Three lines, and you can take your first payment. We ask a partner whether your business is real.</p>
  <p class="say">This company is invented, so please invent your business too. <a href="/sign-up?example=yes">Fill it in for me</a></p>
  ${trouble(text)}
  <form class="fields" method="post" action="/sign-up">
    <input type="hidden" name="key" value="${key}">
    ${field('name', 'Name of your business', said.name, 'Such as Corner Café (invented)', troubles.name)}
    ${field('address', 'Address', said.address, 'Such as 7 Example Street, Sampletown', troubles.address)}
    ${field('company-number', 'Company number', said.number, 'It looks like INV-00001', troubles.number)}
    <button>Sign up</button>
  </form>
</div>`
})

const field = (name: string, label: string, value: string, hint: string, wrong = ''): Part => html`
<div class="field">
  <label for="${name}">${label}</label>
  <span class="quiet" id="${name}-hint">${hint}</span>
  <input id="${name}" name="${name}" value="${value}" required autocomplete="off" aria-describedby="${name}-hint${wrong && ` ${name}-wrong`}"${wrong && html` aria-invalid="true"`}>
  ${wrong && html`<span class="trouble" id="${name}-wrong">${wrong}</span>`}
</div>`

/** The only page that ever shows the link. */
export const welcome = (name: string, link: string, status: number, cookie: string): Answer => frame({
  status, title: 'Welcome', signedIn: true, headers: { 'set-cookie': cookie },
  body: html`
<div class="narrow">
  <h1>Welcome, ${name}</h1>
  <p class="lead">Your business is real, and your till is ready.</p>
  <div class="box">
    <label for="link">This link is your key. Keep it now</label>
    <input id="link" readonly value="${link}">
    <p>We show it only once, and we can't make it again. Whoever has it sees your money and can give it back, so keep it as you keep the key of your shop.</p>
  </div>
  <p class="buttons"><a class="button" href="/till">Try your till</a><a class="button second" href="/money">See your money</a></p>
</div>`
})

/** Somebody opened their link. A step of its own: the browser sends a new cookie only with a click that begins on our own page. */
export const signedIn = (name: string, cookie: string): Answer => frame({
  title: 'You are in', signedIn: true, headers: { 'set-cookie': cookie, refresh: '0; url=/money', 'referrer-policy': 'no-referrer' },
  body: html`<div class="narrow"><h1>Hello, ${name}</h1><p><a class="button" href="/money">See your money</a></p></div>`
})
