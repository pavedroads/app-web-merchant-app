import assert from 'node:assert/strict'
import { test } from 'node:test'
import { closeDatabase } from '../src/platform/database.ts'
import { KEY, PAYMENT, startWith, valueOf, visit } from './cafe.ts'

test('giving money back', async t => {
  const { address, asked, forget, says } = await startWith(t, 'web')
  t.after(closeDatabase)
  const page = await visit(`${address}/payments/${PAYMENT}`, { key: KEY })
  const form = { payment: PAYMENT, 'idempotency-key': valueOf(page.text, 'idempotency-key')!, amount: valueOf(page.text, 'amount')!, reason: 'wrong cake' }
  const toRefunds = () => asked.filter(one => one.who === 'refunds' && one.method === 'POST')

  await t.test('what is left stands in the form', () => assert.equal(form.amount, '15.00'))

  await t.test('A refund of last month', async () => {
    const refund = (i: number, payment: string) => ({ refund: `ref_${String(i).padStart(16, '0')}`, payment, amount: 500, state: 'done', at: new Date(Date.UTC(2026, 11, 30) - i * 3_600_000).toISOString() })
    const all = Array.from({ length: 60 }, (_, i) => refund(i, i === 55 ? PAYMENT : 'pay_000000000another'))
    says('refunds', 'GET /refunds', query => { const from = all.findIndex(one => one.refund === query.get('before')) + 1; return { status: 200, body: { refunds: all.slice(from, from + 50) } } })
    assert.equal(valueOf((await visit(`${address}/payments/${PAYMENT}`, { key: KEY })).text, 'amount'), '15.00')
  })

  await t.test('Give money back is pressed twice', async () => {
    forget()
    for (let press = 0; press < 2; press++) {
      const { status, headers } = await visit(`${address}/refunds`, { key: KEY, form })
      assert.equal(status, 303)
      assert.equal(headers.get('location'), `/payments/${PAYMENT}?asked=yes`)
    }
    const [first, second] = toRefunds()
    assert.deepEqual(first.body, { payment: PAYMENT, amount: 1500, reason: 'wrong cake' })
    assert.equal(first.key, form['idempotency-key'])
    assert.deepEqual(second, first)
  })

  await t.test('More than is left', async () => {
    says('refunds', 'POST /refunds', { status: 422, body: { message: 'Only £15.00 of this payment is left.', page: 'https://pavedroads.dev/no/not-found/' } })
    const { status, text } = await visit(`${address}/refunds`, { key: KEY, form: { ...form, amount: '19.99' } })
    assert.equal(status, 422)
    assert.match(text, /role="alert">Only £15\.00 of this payment is left\./)
    assert.equal(valueOf(text, 'amount'), '19.99')
    assert.equal(valueOf(text, 'idempotency-key'), form['idempotency-key'])
  })

  await t.test('a no still stands there when nothing is left', async () => {
    says('refunds', 'GET /refunds', { status: 200, body: { refunds: [{ refund: 'ref_1', payment: PAYMENT, amount: 2000, state: 'done', at: '2026-12-24T14:10:00Z' }] } })
    assert.match((await visit(`${address}/refunds`, { key: KEY, form })).text, /role="alert">Only £15\.00/)
    assert.doesNotMatch((await visit(`${address}/payments/${PAYMENT}`, { key: KEY })).text, /<form class="fields"/)
  })

  await t.test('the page says that money goes back only while it does', async () => {
    const look = async (state: string) => {
      says('refunds', 'GET /refunds', { status: 200, body: { refunds: [{ refund: 'ref_1', payment: PAYMENT, amount: 500, state, at: '2026-12-24T14:10:00Z' }] } })
      return (await visit(`${address}/payments/${PAYMENT}?asked=yes`, { key: KEY })).text
    }
    for (const state of ['asked', 'sent']) assert.match(await look(state), /We are giving the money back/)
    for (const state of ['done', 'failed']) assert.doesNotMatch(await look(state), /We are giving the money back/, state)
  })

  await t.test('an amount that nobody understands is not sent', async () => {
    const before = toRefunds().length, { status, text } = await visit(`${address}/refunds`, { key: KEY, form: { ...form, amount: '12,50' } })
    assert.equal(status, 422)
    assert.match(text, /Write the amount like 12\.50/)
    assert.equal(toRefunds().length, before)
  })

  await t.test('Another page presses the button', async () => {
    const before = toRefunds().length
    for (const origin of ['http://somebody-else.example', 'null']) assert.equal((await visit(`${address}/refunds`, { key: KEY, form, origin })).status, 403)
    assert.equal(toRefunds().length, before)
  })

  await t.test('when refunds is silent, the form comes back with the same key', async () => {
    for (const what of ['GET /refunds', 'POST /refunds']) says('refunds', what, { status: 503 })
    const { status, text } = await visit(`${address}/refunds`, { key: KEY, form })
    assert.equal(status, 503)
    assert.match(text, /Press again in a minute: the money goes back only once/)
    assert.equal(valueOf(text, 'idempotency-key'), form['idempotency-key'])
    assert.ok(text.includes(`<a href="/payments/${PAYMENT}">Look again</a>`))
    assert.doesNotMatch((await visit(`${address}/payments/${PAYMENT}`, { key: KEY })).text, /can go back to this customer/, 'nobody knows how much')
  })
})
