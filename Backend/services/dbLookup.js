import KnownDomain from '../models/KnownDomain.js'
import Report from '../models/Report.js'
function candidates(host) {
  const labels = host.split('.')
  const out = []
  for (let i = 0; i <= labels.length - 2; i++) out.push(labels.slice(i).join('.'))
  return out
}

export async function lookup(domains, textHash) {
  const all = [...new Set(domains.flatMap(candidates))]

  const [hits, report] = await Promise.all([
    all.length ? KnownDomain.find({ domain: { $in: all } }).lean() : [],
    textHash ? Report.findOne({ textHash }).lean() : null,
  ])

  return {
    knownDomains: hits.map((h) => ({ domain: h.domain, label: h.label, source: h.source })),
    reportCount: report?.count ?? 0,
    reportType: report?.scamType ?? null,
  }
}