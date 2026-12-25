// Rule-based checks. No network, no AI. Fast and explainable.

const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'cutt.ly', 'rebrand.ly', 'shorturl.at', 'tiny.cc', 'rb.gy',
])

// Cheap or free endings that scam sites often use. A heuristic, not proof.
const ODD_TLDS = new Set([
  'top', 'xyz', 'click', 'icu', 'buzz', 'cfd', 'sbs', 'monster', 'rest',
  'tk', 'ml', 'ga', 'cf', 'gq', 'cam',
])

// Needed to find the "main" part of a domain (example.com.bd -> example.com.bd)
const TWO_PART_SUFFIXES = new Set([
  'co.uk', 'org.uk', 'com.bd', 'org.bd', 'net.bd', 'edu.bd', 'gov.bd',
  'com.au', 'co.in', 'org.in',
])

// A small starter list. Extend it if time allows.
const OFFICIAL_DOMAINS = [
  'redcross.org', 'icrc.org', 'ifrc.org', 'unicef.org', 'unhcr.org',
  'savethechildren.org', 'oxfam.org', 'who.int', 'msf.org', 'wfp.org',
]
const BRAND_TOKENS = [
  'redcross', 'redcrescent', 'unicef', 'unhcr', 'savethechildren', 'oxfam',
]

const CRISIS_WORDS = [
  'relief', 'donat', 'charity', 'fund', 'victim', 'flood', 'quake',
  'rescue', 'emergency', 'crisis',
]

const URGENCY = [
  /\burgent(ly)?\b/, /\bact (now|fast|immediately)\b/, /\bimmediately\b/,
  /\blast chance\b/, /\bhurry\b/, /\bdonate now\b/, /\bdon'?t delay\b/,
  /\btime is running out\b/, /\bexpires? (today|soon|tonight)\b/,
  /\b\d+\s*(hours?|hrs?|minutes?|mins?)\s*(left|remaining)\b/,
  /\bwithin\s+\d+\s*(hours?|hrs?|minutes?|mins?)\b/,
]

const VIRALITY = [
  /\bshare (this )?(with|to)\b/, /\bforward (this|to)\b/,
  /\bsend (this )?to \d+/, /\bshare (this )?(now|everywhere|widely)\b/,
  /\bbefore (it'?s|it is|they) (deleted|removed|taken down)\b/,
]

const PAYMENT = [
  /\bgift cards?\b/, /\b(bitcoin|btc|crypto(currency)?|usdt)\b/,
  /\b(western union|moneygram|wire transfer)\b/,
  /\b(bkash|nagad|rocket|upay)\b/,
]

// "send your OTP", "share the PIN", "enter your card number" ...
const ASK_VERBS = '(?:send|share|give|enter|provide|confirm|submit|reply with|type|tell)'
const SENSITIVE =
  '(?:otp|one[- ]time (?:password|code|pin)|pin|cvv|cvc|password|passcode|verification code|card number|card details|account number|nid|national id|passport)'
const SENSITIVE_ASK_RE = new RegExp(
  `\\b${ASK_VERBS}\\b[^.\\n]{0,40}\\b${SENSITIVE}\\b`, 'i'
)

const URL_RE =
  /\b(?:https?:\/\/|www\.)[^\s<>"'`]+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s<>"'`]*/gi

export function extractUrls(text) {
  const found = text.match(URL_RE) ?? []
  return [...new Set(found.map((u) => u.replace(/[.,;:!?)\]}]+$/, '')))]
}

function toHost(raw) {
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`
    return new URL(withProto).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return null
  }
}

function registeredDomain(host) {
  const labels = host.split('.')
  if (labels.length <= 2) return host
  const last2 = labels.slice(-2).join('.')
  return TWO_PART_SUFFIXES.has(last2) ? labels.slice(-3).join('.') : last2
}

function isOfficial(host) {
  return OFFICIAL_DOMAINS.some((o) => host === o || host.endsWith(`.${o}`))
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    }
  }
  return dp[a.length][b.length]
}

function checkDomain(host, add) {
  if (isOfficial(host)) return

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    add(`ip:${host}`, 'A link points to a raw IP address instead of a normal website name', 25)
    return
  }

  const reg = registeredDomain(host)
  const tld = host.split('.').pop()
  const label = reg.split('.')[0]
  const parts = label.split('-')

  if (SHORTENERS.has(reg)) {
    add(`shortener:${host}`, `A link uses a URL shortener (${reg}), which hides where it really goes`, 20)
  }
  if (host.includes('xn--')) {
    add(`punycode:${host}`, 'A link uses disguised look-alike characters in its address', 25)
  }
  if (ODD_TLDS.has(tld)) {
    add(`oddtld:${host}`, `A link ends in an unusual domain type (.${tld})`, 15)
  }
  if (host.split('.').length >= 5 || (host.match(/-/g) ?? []).length >= 3) {
    add(`longdomain:${host}`, 'A link has an unusually long or cluttered web address', 10)
  }

  const crisisThemed =
    CRISIS_WORDS.some((w) => parts.some((p) => p.includes(w))) ||
    parts.includes('aid') || parts.includes('help')
  if (crisisThemed && (label.includes('-') || ODD_TLDS.has(tld))) {
    add(`crisisdomain:${host}`, 'A link has a crisis-themed web address that looks made up for the occasion', 20)
  }

  const imitatesBrand =
    BRAND_TOKENS.some((t) => label !== t && label.includes(t)) ||
    OFFICIAL_DOMAINS.some((o) => {
      const ol = o.split('.')[0]
      return ol.length >= 5 && label !== ol && levenshtein(label, ol) <= 2
    })
  if (imitatesBrand) {
    add(`lookalike:${host}`, 'A link imitates the name of a well-known charity. Confirm it is the official site', 35)
  }
}

export function runRules(text) {
  const flags = []
  const seen = new Set()
  const add = (code, label, weight) => {
    if (seen.has(code)) return
    seen.add(code)
    flags.push({ code, label, weight })
  }

  const urls = extractUrls(text)
  const domains = [...new Set(urls.map(toHost).filter(Boolean))]
  domains.slice(0, 5).forEach((host) => checkDomain(host, add))

  const lower = text.toLowerCase()

  if (SENSITIVE_ASK_RE.test(text)) {
    add('sensitive', 'Asks you to send a private code, PIN, password or card/ID detail', 40)
  }
  if (URGENCY.some((re) => re.test(lower))) {
    add('urgency', 'Uses urgency and time pressure to rush you', 15)
  }
  if (VIRALITY.some((re) => re.test(lower))) {
    add('virality', 'Pushes you to share or forward it widely', 10)
  }
  if (PAYMENT.some((re) => re.test(lower))) {
    add('payment', 'Mentions a hard-to-trace payment method (gift cards, crypto, wire or mobile wallet). Verify who owns the account', 12)
  }

  const score = Math.min(100, flags.reduce((sum, f) => sum + f.weight, 0))
  return { urls, domains, flags, score }
}