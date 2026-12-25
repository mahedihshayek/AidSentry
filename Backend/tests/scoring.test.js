import test from 'node:test'
import assert from 'node:assert/strict'
import { combine, levelFromScore } from '../services/scoring.js'

const noDb = { knownDomains: [], reportCount: 0 }

test('known scam domain forces High even if the AI says Low', () => {
  const r = combine({
    rulesScore: 0,
    db: { knownDomains: [{ domain: 'x.top', label: 'scam' }], reportCount: 0 },
    llm: { riskLevel: 'Low', confidence: 0.9 },
  })
  assert.equal(r.level, 'High')
})

test('no database match does not lower a strong scam signal', () => {
  const r = combine({ rulesScore: 100, db: noDb, llm: { riskLevel: 'High', confidence: 0.9 } })
  assert.equal(r.level, 'High')
})

test('clean message with low AI risk is Low', () => {
  const r = combine({ rulesScore: 0, db: noDb, llm: { riskLevel: 'Low', confidence: 0.95 } })
  assert.equal(r.level, 'Low')
})

test('rules-only fallback uses the rules score', () => {
  const r = combine({ rulesScore: 80, db: noDb, llm: null })
  assert.equal(r.score, 80)
  assert.equal(r.parts.ai, null)
})

test('level thresholds', () => {
  assert.equal(levelFromScore(29), 'Low')
  assert.equal(levelFromScore(30), 'Medium')
  assert.equal(levelFromScore(64), 'Medium')
  assert.equal(levelFromScore(65), 'High')
})