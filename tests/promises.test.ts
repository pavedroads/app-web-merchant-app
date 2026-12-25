import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

test('every scenario in openspec/ has a test of the same name', () => {
  const read = (folder: string, end: string) => readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith(end)).map(file => readFileSync(`${folder}/${file}`, 'utf8')).join('\n')
  const scenarios = [...read('openspec/specs', 'spec.md').matchAll(/^#### Scenario: (.+)$/gm)].map(([, name]) => name)
  const tests = new Set([...read('tests', '.test.ts').matchAll(/\btest\('([^']+)'/g)].map(([, name]) => name))
  assert.ok(scenarios.length > 10)
  assert.deepEqual(scenarios.filter(name => !tests.has(name)), [])
})
