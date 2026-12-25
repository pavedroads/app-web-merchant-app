import assert from 'node:assert/strict'
import { test } from 'node:test'
import { closeDatabase, query } from '../src/platform/database.ts'
import { KEY, startWith, valueOf, visit } from './cafe.ts'

const CAFE = { name: 'Harbour Café (invented)', address: '3 Example Street, Sampletown', 'company-number': 'INV-00002' }
const linkIn = (page: string) => /value="(http[^"]+\/key\/[\w-]{43})"/.exec(page)?.[1]

test('signing up and signing in', async t => {
  const { address, asked, lines, says } = await startWith(t, 'web')
  t.after(closeDatabase)
  const form = async () => ({ ...CAFE, key: valueOf((await visit(`${address}/sign-up`)).text, 'key')! })
  const count = async () => (await query('select * from businesses')).length

  await t.test('A café signs up', async () => {
    const page = await visit(`${address}/sign-up`, { form: await form() })
    assert.equal(page.status, 201)
    assert.deepEqual(asked.at(-1)!.body, CAFE)
    assert.equal(asked.at(-1)!.secret, 'Bearer made-up')
    const link = linkIn(page.text)!, cookie = page.headers.get('set-cookie')!
    assert.ok(cookie.startsWith(`key=${link.slice(-43)};`))
    assert.match((await visit(`${address}/money`, { key: link.slice(-43) })).text, /<h1>Harbour Café \(invented\)<\/h1>/)
  })

  await t.test('Nobody knows this number', async () => {
    const before = await count()
    says('identity-check', 'POST /checks', { status: 200, body: { state: 'not-found' } })
    const page = await visit(`${address}/sign-up`, { form: { ...await form(), 'company-number': 'INV-00009' } })
    assert.equal(page.status, 422)
    assert.match(page.text, /Nobody knows a business with this number/)
    assert.equal(valueOf(page.text, 'name'), CAFE.name)
    assert.equal(await count(), before)
  })

  await t.test('The identity check does not answer', async () => {
    says('identity-check', 'POST /checks', { status: 503 })
    const page = await visit(`${address}/sign-up`, { form: await form() })
    assert.equal(page.status, 503)
    assert.match(page.text, /Nothing was saved/)
    says('identity-check', 'POST /checks', { status: 200, body: { state: 'real' } })
    const again = await visit(`${address}/sign-up`, { form: { ...CAFE, key: valueOf(page.text, 'key')! } })
    assert.equal(again.status, 201)
    assert.equal(asked.at(-1)!.key, asked.at(-2)!.key)
  })

  await t.test('Sign up is pressed twice', async () => {
    const same = await form(), before = await count()
    const atOnce = await Promise.all([visit(`${address}/sign-up`, { form: same }), visit(`${address}/sign-up`, { form: same })])
    const later = await visit(`${address}/sign-up`, { form: same })
    assert.equal(await count(), before + 1)
    assert.equal(new Set([...atOnce, later].map(page => linkIn(page.text))).size, 1)
    assert.equal(later.status, 200)
    assert.equal((await visit(`${address}/sign-up`, { form: { ...same, name: 'Another one (invented)' } })).status, 409)
  })

  await t.test('The café opens its link on another phone', async () => {
    const page = await visit(`${address}/key/${KEY}`)
    assert.equal(page.headers.get('set-cookie'), `key=${KEY}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000`)
    assert.match(page.headers.get('refresh')!, /url=\/money$/)
    assert.equal((await visit(`${address}/key/${KEY.replace('t', 'T')}`)).status, 404)
  })

  await t.test('Somebody reads our database and our lines', async () => {
    const link = linkIn((await visit(`${address}/sign-up`, { form: await form() })).text)!
    const table = JSON.stringify(await query('select * from businesses')), printed = JSON.stringify(lines)
    assert.ok(printed.includes('"route":"GET /key/:key"'))
    for (const key of [KEY, link.slice(-43)]) assert.ok(!table.includes(key) && !printed.includes(key))
    for (const word of ['Harbour', 'Example Street', 'INV-']) assert.ok(!printed.includes(word), word)
  })

  await t.test('A café called script', async () => {
    const name = '<script>alert(1)</script>"', page = await visit(`${address}/sign-up`, { form: { ...await form(), name } })
    assert.equal(page.status, 201)
    assert.ok(page.text.includes('Welcome, &lt;script&gt;alert(1)&lt;/script&gt;&quot;'))
    assert.ok(!page.text.includes(name))
  })
})
