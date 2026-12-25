import { createHash } from 'node:crypto'

export function normalizeText(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

export function hashText(text) {
  return createHash('sha256').update(normalizeText(text)).digest('hex')
}