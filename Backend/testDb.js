import dns from 'node:dns'
dns.setDefaultResultOrder('ipv4first')
import 'dotenv/config'
import mongoose from 'mongoose'
import { lookup } from './services/dbLookup.js'
import { hashText } from './utils/hash.js'

await mongoose.connect(process.env.MONGODB_URI)

const result = await lookup(
  ['relief-flood-help.top', 'pay.quake-aid-fund.xyz', 'unicef.org'],
  hashText('hello')
)
console.log(JSON.stringify(result, null, 2))

await mongoose.disconnect()