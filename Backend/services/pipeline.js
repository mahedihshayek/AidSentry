import { runRules } from './rules.js'
import { lookup } from './dbLookup.js'
import { analyzeMessage } from './llm.js'
import { combine } from './scoring.js'
import { hashText } from '../utils/hash.js'

const FALLBACK_STEPS = {
  High: [
    'Do not click any links or send any details.',
    'Never share an OTP, PIN or card number with anyone.',
    'Donate only through a charity you find yourself.',
  ],
  Medium: [
    'Check the source before you share or pay.',
    'Look for the same news on trusted outlets.',
    'Hold off on sharing until you can confirm it.',
  ],
  Low: [
    'If it asks for money, confirm the organization first.',
    'Use official websites for any donation.',
  ],
}

const FALLBACK_TEXT = {
  High: 'This message shows several common scam warning signs.',
  Medium: 'This message has some warning signs, so check it before you act on it.',
  Low: 'We did not find common scam signs. That does not guarantee it is safe.',
}

// Log error kinds only. Never log message text.
const safeMsg = (err) => (err?.name === 'ZodError' ? 'invalid AI output' : err?.message)

const dedupe = (items) => {
  const seen = new Set()
  return items.filter((s) => {
    const k = s.toLowerCase()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

export async function checkMessage(text) {
  const textHash = hashText(text)
  const rules = runRules(text)

  // Database and AI run at the same time to keep it fast.
  const dbPromise = lookup(rules.domains, textHash).catch((err) => {
    console.error('DB lookup failed:', safeMsg(err))
    return { knownDomains: [], reportCount: 0, reportType: null }
  })

  const llmPromise = analyzeMessage(text, {
    urls: rules.urls,
    ruleFlags: rules.flags.map((f) => f.label),
  }).catch((err) => {
    console.error('AI unavailable, using rules only:', safeMsg(err))
    return null
  })

  const [db, llm] = await Promise.all([dbPromise, llmPromise])
  const { score, level, parts } = combine({ rulesScore: rules.score, db, llm })

  const dbFlags = db.knownDomains.map((d) =>
    d.label === 'scam'
      ? `A link matches a known scam domain (${d.domain})`
      : `A link matches a domain reported as suspicious (${d.domain})`
  )
  if (db.reportCount > 0) {
    dbFlags.push(`This exact message has been reported ${db.reportCount} time(s) before`)
  }

  const redFlags = dedupe([
    ...dbFlags,
    ...rules.flags.map((f) => f.label),
    ...(llm?.redFlags ?? []),
  ]).slice(0, 8)

  let scamType = llm?.scamType ?? (level === 'Low' ? 'No scam pattern found' : 'Possible scam pattern')
  if (level === 'Low') scamType = 'No scam pattern found'
  else if (scamType === 'No scam pattern found') scamType = db.knownDomains.length ? 'Known scam domain' : 'Possible scam pattern'



  const explanation = llm
    ? (db.knownDomains.length ? 'A link in this message matches a domain in our scam database. ' : '') + llm.explanation
    : FALLBACK_TEXT[level]

  return {
    score,
    riskLevel: level,
    scamType,
    explanation,
    redFlags,
    nextSteps: llm?.nextSteps ?? FALLBACK_STEPS[level],
    aiUsed: Boolean(llm),
    breakdown: parts,
  }
}