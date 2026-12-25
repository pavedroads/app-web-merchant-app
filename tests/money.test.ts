import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextPayout } from '../src/money/clock.ts'
import { penceFrom, pounds, typed } from '../src/money/pounds.ts'
import { closeDatabase } from '../src/platform/database.ts'
import { KEY, PAYMENT, startWith, visit } from './cafe.ts'

const CAFE = 'biz_cornercafe000001'
const paid = (at: string, amount: number, state = 'taken') => ({ payment: `pay_${String(amount).padStart(16, '0')}`, business: CAFE, amount, currency: 'GBP', state, at })

test('an amount goes from the form to pence and back, and never through a fraction', () => {
  for (const [said, pence] of [['12.50', 1250], ['£12.5', 1250], ['1,250', 125000], [' 0.07 ', 7], ['20', 2000]] as const) assert.equal(penceFrom(said), pence)
  for (const said of ['', '12.505', '-5', '1e3', '12,50', '1.250,00', 'ten']) assert.equal(penceFrom(said), undefined, said)
  assert.equal(pounds(125007), '£1,250.07')
  assert.equal(pounds(-500), '−£5.00')
  assert.equal(typed(125007), '1250.07')
})

test('Friday afternoon', () => {
  const leaves = (now: string) => nextPayout(Temporal.Instant.from(now)).toString()
  assert.equal(leaves('2026-12-18T15:00:00Z'), '2026-12-21')
  assert.equal(leaves('2026-12-21T02:29:00Z'), '2026-12-21')
  assert.equal(leaves('2026-12-21T02:31:00Z'), '2026-12-22')
  assert.equal(leaves('2026-06-22T01:45:00Z'), '2026-06-23', 'in summer this is 02:45 in London')
})

test('the page of a business', async t => {
  const { address, asked, forget, says } = await startWith(t, 'web')
  t.after(closeDatabase)

  await t.test('Two coffees since the last payout', async () => {
    says('payouts', 'GET /payouts', { status: 200, body: { payouts: [{ payout: 'out_1', day: '2026-12-24', at: '2026-12-24T02:30:04Z', amount: 900, currency: 'GBP', state: 'sent' }] } })
    says('payments', 'GET /payments', { status: 200, body: { payments: [paid('2026-12-24T09:00:01Z', 340), paid('2026-12-24T09:00:00Z', 340), paid('2026-12-24T08:00:00Z', 999, 'declined'), paid('2026-12-24T07:00:00Z', 888, 'asked'), paid('2026-12-24T02:30:03Z', 777)] } })
    says('refunds', 'GET /refunds', { status: 200, body: { refunds: [['sent', 100, '24'], ['failed', 50, '24'], ['done', 70, '23']].map(([state, amount, day]) => ({ refund: 'ref_1', payment: 'pay_1', business: CAFE, amount, currency: 'GBP', state, at: `2026-12-${day}T10:00:00Z` })) } })
    const { text } = await visit(`${address}/money`, { key: KEY })
    assert.match(text, /<p class="big">£5\.80<\/p>/)
    assert.match(text, /since the payout of Thursday 24 December/)
  })

  await t.test('A customer paid in the second before the payout', async () => {
    const last = { payout: 'out_1', day: '2026-12-24', at: '2026-12-24T02:30:04Z', amount: 900, currency: 'GBP', state: 'sent' }
    says('payouts', 'GET /payouts', { status: 200, body: { payouts: [last], owed: 1971 } })
    says('payments', 'GET /payments', { status: 200, body: { payments: [paid('2026-12-24T02:30:03Z', 2004)] } })
    says('refunds', 'GET /refunds', { status: 200, body: { refunds: [] } })
    const { text } = await visit(`${address}/money`, { key: KEY })
    assert.match(text, /<p class="big">£19\.71<\/p>/, 'the ledger says what leaves next, and not the time of the payment')
    assert.match(text, /is off already/)
    says('payouts', 'GET /payouts', { status: 200, body: { payouts: [last], owed: 97 } })
    assert.match((await visit(`${address}/money`, { key: KEY })).text, /£0\.97.*We pay out from £1\.00 on/s)
    says('payouts', 'GET /payouts', { status: 200, body: { payouts: [last] } })
    assert.match((await visit(`${address}/money`, { key: KEY })).text, /£0\.00/, 'without a word of the ledger we count ourselves')
  })

  await t.test('A busy weekend', async () => {
    const all = Array.from({ length: 120 }, (_, i) => ({ ...paid(new Date(Date.UTC(2026, 11, 27) - i * 60_000).toISOString(), 100), payment: `pay_${String(i).padStart(16, '0')}` }))
    says('refunds', 'GET /refunds', { status: 200, body: { refunds: [] } })
    says('payments', 'GET /payments', query => { const from = all.findIndex(one => one.payment === query.get('before')) + 1; return { status: 200, body: { payments: all.slice(from, from + 50) } } })
    assert.match((await visit(`${address}/money`, { key: KEY })).text, /<p class="big">£120\.00<\/p>/)

    says('payments', 'GET /payments', { status: 200, body: { payments: all.slice(0, 50) } })            // it never comes to an end
    asked.length = 0
    assert.match((await visit(`${address}/money`, { key: KEY })).text, /at least.*£500\.00.*it is more than this/s)
    assert.equal(asked.filter(one => one.who === 'payments').length, 10)
  })

  await t.test('Nobody is signed in', async () => {
    for (const path of ['/money', '/payments', `/payments/${PAYMENT}`, '/till']) {
      const { status, text } = await visit(address + path)
      assert.equal(status, 401)
      assert.match(text, /Open your own link first/)
      assert.doesNotMatch(text, /Corner Café/)
    }
    const old = await visit(`${address}/money`, { key: 'x'.repeat(43) })
    assert.equal(old.status, 401)
    assert.match(old.headers.get('set-cookie')!, /^key=; .*Max-Age=0/, 'or the first page would lead back here for ever')
  })

  await t.test('The café next door', async () => {
    const theirs = { ...paid('2026-12-24T09:00:00Z', 2000), payment: 'pay_00000000nextdoor', business: 'biz_00000000nextdoor' }
    says('payments', `GET /payments/${theirs.payment}`, { status: 200, body: theirs })
    assert.equal((await visit(`${address}/payments/${theirs.payment}`, { key: KEY })).status, 404)
    asked.length = 0
    assert.equal((await visit(`${address}/refunds`, { key: KEY, form: { payment: theirs.payment, amount: '1.00' } })).status, 404)
    assert.ok(!asked.some(one => one.who === 'refunds'))
  })

  await t.test('A page during a release', async () => {
    for (const path of ['/', '/sign-up', '/money', '/payments', `/payments/${PAYMENT}`, '/till', '/till/card?amount=3.40', '/nothing']) {
      const { headers, text } = await visit(address + path, { key: path === '/' ? undefined : KEY })
      assert.doesNotMatch(text, /<(img|script|iframe|video|link)[^>]+(src|href)="(?!data:)/, path)
      assert.doesNotMatch(text, /url\(|@import/, path)
      assert.match(headers.get('content-security-policy')!, /^default-src 'none'; style-src 'sha256-/, path)
      assert.equal(headers.get('cache-control'), 'no-store', path)
    }
  })

  await t.test('Refunds does not answer', async () => {
    forget()
    says('refunds', 'GET /refunds', 'silent')
    const start = Date.now(), { status, text } = await visit(`${address}/money`, { key: KEY })
    assert.equal(status, 200)
    assert.ok(Date.now() - start < 2500, `${Date.now() - start} ms`)
    assert.match(text, /We can(&#39;|')t show your refunds right now/)
    assert.match(text, /£3\.40/)
    assert.match(text, /sent to your bank/)
  })
})
