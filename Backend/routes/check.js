import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { check } from '../controllers/checkController.js'

const router = Router()

const limiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many checks. Please wait a minute and try again.' },
})

router.post('/check', limiter, check)

export default router