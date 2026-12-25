import 'dotenv/config'
import mongoose from 'mongoose'
import KnownDomain from './models/KnownDomain.js'

const DEMO = [
  { domain: 'relief-flood-help.top', label: 'scam', note: 'Fictional demo entry' },
  { domain: 'quake-aid-fund.xyz', label: 'scam', note: 'Fictional demo entry' },
  { domain: 'urgent-relief-wallet.top', label: 'scam', note: 'Fictional demo entry' },
  { domain: 'donate-refugee-now.click', label: 'suspicious', note: 'Fictional demo entry' },
]

await mongoose.connect(process.env.MONGODB_URI)

for (const d of DEMO) {
  await KnownDomain.updateOne(
    { domain: d.domain },
    { $set: { ...d, source: 'demo-seed' } },
    { upsert: true }
  )
}

console.log(`Seeded ${DEMO.length} demo domains`)
await mongoose.disconnect()