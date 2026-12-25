// Signs a business up: the partner says whether it is real, and only then we write it down.
import { isReal } from '../neighbours/identity-check.ts'
import { addBusiness, businessWith } from './businesses.ts'
import type { SignUp } from './form.ts'
import { digestOf } from './key.ts'

/**
 * The form brings the key that the business will get. So whoever presses twice signs up once, and sees the same link again.
 * `used`: this key belongs to a business with other words in its form.
 */
export async function signUp(said: SignUp, key: string): Promise<'new' | 'known' | 'not-found' | 'used'> {
  const before = await businessWith(key)
  if (before) return before.name === said.name && before.address === said.address && before.number === said.number ? 'known' : 'used'
  if (!await isReal(said, digestOf(key).slice(0, 32))) return 'not-found'
  await addBusiness(said, key)
  return 'new'
}
