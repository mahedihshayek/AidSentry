import dns from 'node:dns'
dns.setDefaultResultOrder('ipv4first')
import 'dotenv/config'
import { analyzeMessage } from './services/llm.js'

const scam =
  'URGENT!! Flood victims have lost everything. Donate NOW via http://relief-flood-help.top/give - only 2 hours left! Send your card number and OTP to confirm. Share with 10 people!'

const legit =
  'Our local food bank is collecting canned goods this Saturday, 10am to 2pm, at the community center. No money needed, just drop items off.'

for (const [name, msg] of [['SCAM', scam], ['LEGIT', legit]]) {
  try {
    const out = await analyzeMessage(msg, {})
    console.log(`\n=== ${name} ===`)
    console.log(JSON.stringify(out, null, 2))
  } catch (err) {
    console.error(`\n=== ${name} FAILED ===`, err.message)
  }
}