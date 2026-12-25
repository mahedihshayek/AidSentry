import test from 'node:test'
import assert from 'node:assert/strict'
import { runRules } from '../services/rules.js'

const codes = (r) => r.flags.map((f) => f.code)

test('flags the sample donation scam', () => {
  const r = runRules(
    'URGENT!! Flood victims have lost everything. Donate NOW via http://relief-flood-help.top/give - only 2 hours left! Send your card number and OTP to confirm. Share with 10 people!'
  )
  assert.ok(codes(r).includes('sensitive'))
  assert.ok(codes(r).includes('urgency'))
  assert.ok(codes(r).includes('virality'))
  assert.ok(codes(r).some((c) => c.startsWith('oddtld:')))
  assert.ok(r.score >= 70)
})

test('finds a bare shortened link', () => {
  const r = runRules('Please give here: bit.ly/3xYz')
  assert.ok(codes(r).some((c) => c.startsWith('shortener:')))
})

test('plain community notice scores zero', () => {
  const r = runRules(
    'Our local food bank is collecting canned goods this Saturday, 10am to 2pm, at the community center. No money needed.'
  )
  assert.equal(r.score, 0)
  assert.equal(r.flags.length, 0)
})

test('official charity domain is not flagged', () => {
  const r = runRules('You can donate at https://www.unicef.org/donate')
  assert.equal(r.flags.length, 0)
})

test('look-alike charity domain is flagged', () => {
  const r = runRules('Give now at https://unicef-donate-now.com')
  assert.ok(codes(r).some((c) => c.startsWith('lookalike:')))
})

test('"pin this post" is not a PIN request', () => {
  const r = runRules('Please pin this post so more people see it')
  assert.ok(!codes(r).includes('sensitive'))
})