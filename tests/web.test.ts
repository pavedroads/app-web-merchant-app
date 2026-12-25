import assert from 'node:assert/strict'
import { test } from 'node:test'
import { app } from '../src/platform/app.ts'
import { html } from '../src/platform/page.ts'
import { start } from './start.ts'

test('Somebody opens the first page', async t => {
  const { address } = await start(t, 'web')
  const page = await fetch(`${address}/`)
  assert.equal(page.status, 200)
  assert.match(page.headers.get('content-type')!, /^text\/html/)
  const text = await page.text()
  assert.ok(text.includes('<h1>merchant-app</h1>'))
  assert.ok(text.includes(html`<p>${app.purpose}</p>`.text))
  assert.equal((await fetch(`${address}/style.css`)).status, 200)
})

test('a name on a page can never become a script', () => {
  assert.equal(html`<p>${'<script>'}</p>`.text, '<p>&lt;script&gt;</p>')
  assert.equal(html`<ul>${['a', 'b'].map(name => html`<li>${name}</li>`)}</ul>`.text, '<ul><li>a</li><li>b</li></ul>')
})
