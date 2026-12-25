export const WEIGHTS = { rules: 0.4, ai: 0.6 }
export const THRESHOLDS = { high: 65, medium: 30 }

export function levelFromScore(score) {
  if (score >= THRESHOLDS.high) return 'High'
  if (score >= THRESHOLDS.medium) return 'Medium'
  return 'Low'
}

export function dbScore(db) {
  let s = 0
  for (const d of db.knownDomains) s = Math.max(s, d.label === 'scam' ? 90 : 60)
  if (db.reportCount > 0) s = Math.max(s, Math.min(85, 50 + db.reportCount * 10))
  return s
}

export function aiScore(llm) {
  const base = { Low: 10, Medium: 50, High: 90 }[llm.riskLevel]
  return 50 + (base - 50) * llm.confidence
}

export function combine({ rulesScore, db, llm }) {
  const ai = llm ? aiScore(llm) : null
  const blend = ai === null ? rulesScore : WEIGHTS.rules * rulesScore + WEIGHTS.ai * ai
  const dbs = dbScore(db)
  const score = Math.round(Math.max(blend, dbs))

  return {
    score,
    level: levelFromScore(score),
    parts: { rules: rulesScore, database: dbs, ai: ai === null ? null : Math.round(ai) },
  }
}