// The key of a business. Whoever has it is that business, so it is long and random, and we keep only its digest.
import { createHash, randomBytes } from 'node:crypto'

const DAYS = 30

export const newKey = (): string => randomBytes(32).toString('base64url')
export const isKey = (text: unknown): text is string => typeof text === 'string' && /^[\w-]{43}$/.test(text)
export const digestOf = (key: string): string => createHash('sha256').update(key).digest('hex')

/** Keeps a business signed in on this device. No script can read it, and no other site can use it. */
export const cookieWith = (key: string, encrypted: boolean): string =>
  `key=${key}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DAYS * 24 * 60 * 60}${encrypted ? '; Secure' : ''}`
export const noCookie = 'key=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0'
export const keyIn = (cookies = ''): string | undefined => /(?:^|; )key=([\w-]{43})(?:;|$)/.exec(cookies)?.[1]
