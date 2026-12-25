import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    domain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    label: { type: String, enum: ['scam', 'suspicious'], default: 'scam' },
    source: { type: String, default: 'demo-seed' },
    note: { type: String },
  },
  { timestamps: true }
)

export default mongoose.model('KnownDomain', schema)