import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)
const KEY_LEN = 64

/**
 * Hash a password using scrypt. Returns a `salt:hash` string (both hex).
 * No external dependency — uses Node's built-in crypto.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scryptAsync(password, salt, KEY_LEN)) as Buffer
  return `${salt}:${derived.toString('hex')}`
}

/**
 * Verify a password against a stored `salt:hash` value, using a
 * constant-time comparison. Returns false for legacy/plaintext values.
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(':')
  if (!salt || !key) return false
  const derived = (await scryptAsync(password, salt, KEY_LEN)) as Buffer
  const keyBuffer = Buffer.from(key, 'hex')
  if (keyBuffer.length !== derived.length) return false
  return timingSafeEqual(keyBuffer, derived)
}
