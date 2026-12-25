import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import type { Business } from '../src/business/businesses.ts'
import { cardPage } from '../src/pages/card.ts'
import { payAt } from '../src/pages/way-in.ts'

const CAFE: Business = { business: 'biz_cornercafe000001', name: 'Corner Café (invented)', address: '', number: '' }
const THERE = 'http://payments.staging.pavedroads.localhost:7080'

/** Runs the script of the card page with the few things of a browser that it touches, and presses the button. */
async function pay(t: TestContext, answers: { status: number; body: object }[]) {
  const calls: { address: string; method: string; headers: any; body: any }[] = []
  let press = async (_: object) => {}
  const thing = (more = {}) => ({ hidden: true, textContent: '', className: '', focus() {}, ...more })
  const said = thing(), paid = thing({ querySelector: thing })
  const form = thing({ dataset: { payAt: `${THERE}/payments`, business: CAFE.business, amount: '340' }, elements: { card: { value: 'tok_ok_' } }, addEventListener: (_: string, work: typeof press) => { press = work } })
  Object.assign(globalThis, { document: { querySelector: (name: string) => ({ '#card': form, '#said': said, '#paid': paid })[name] } })
  t.mock.method(globalThis, 'fetch', async (address: string, { method, headers, body }: any) => {
    calls.push({ address, method, headers, body: JSON.parse(body) })
    const { status, body: answer } = answers.shift()!
    return Response.json(answer, { status })
  })
  t.mock.method(globalThis, 'setTimeout', (work: () => void) => setImmediate(work))
  await import(`../src/pages/card.js?${t.name}`)
  await press({ preventDefault() {} })
  return { calls, said, paid }
}

test('A customer pays at the till', async t => {
  assert.equal(payAt({ host: 'merchant-app.staging.pavedroads.localhost:7080' }), `${THERE}/payments`)
  const { page, headers } = cardPage(CAFE, 340, `${THERE}/payments`)
  assert.ok(page!.includes(`data-pay-at="${THERE}/payments"`))
  assert.match(headers!['content-security-policy'], new RegExp(`connect-src ${THERE}$`))

  const { calls, paid } = await pay(t, [{ status: 201, body: { payment: 'pay_1', state: 'taken' } }])
  assert.equal(calls.length, 1)
  assert.equal(calls[0].address, `${THERE}/payments`)
  assert.match(calls[0].headers['idempotency-key'], /^[a-z2-7]{16}$/)
  assert.match(calls[0].body.card, /^tok_ok_[a-z2-7]{16}$/)
  assert.deepEqual({ ...calls[0].body, card: '' }, { business: CAFE.business, amount: 340, currency: 'GBP', card: '' })
  assert.equal(paid.hidden, false)
})

test('The bank of the card takes its time', async t => {
  const { calls, paid, said } = await pay(t, [
    { status: 202, body: { payment: 'pay_1', state: 'asked' } }, { status: 202, body: { payment: 'pay_1', state: 'asked' } },
    { status: 200, body: { payment: 'pay_1', state: 'declined', message: 'The bank of this card said no.' } }
  ])
  assert.equal(calls.length, 3)
  assert.deepEqual(calls[1], calls[0])
  assert.deepEqual(calls[2], calls[0])
  assert.equal(said.textContent, 'The bank of this card said no.')
  assert.equal(paid.hidden, true)
})
