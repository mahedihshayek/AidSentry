import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    textHash: { type: String, required: true, unique: true },
    domains: [String],
    scamType: { type: String, default: 'Unknown' },
    count: { type: Number, default: 1 },
  },
  { timestamps: true }
)

export default mongoose.model('Report', schema)