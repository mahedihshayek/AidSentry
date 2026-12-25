import { z } from 'zod'
import { checkMessage } from '../services/pipeline.js'

const bodySchema = z.object({
  message: z.string().trim().min(1).max(2000),
})

export async function check(req, res) {
  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please send a message between 1 and 2000 characters.' })
  }
  const result = await checkMessage(parsed.data.message)
  res.json(result)
}