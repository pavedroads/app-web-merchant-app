// The partner that knows whether a business is real. Only name, address and company number may leave us for it.
import type { SignUp } from '../business/form.ts'
import { call } from '../platform/calls.ts'
import { setting } from '../platform/settings.ts'

/** The same `once` asks the same question again, and not a new one. */
export async function isReal({ name, address, number }: SignUp, once: string): Promise<boolean> {
  const { status, body } = await call('identity-check', 'POST /checks', {
    body: { name, address, 'company-number': number }, key: once, secret: setting('IDENTITY_CHECK_KEY')
  })
  if (body?.state !== 'real' && body?.state !== 'not-found') throw new Error(`identity-check answered ${status}`)
  return body.state === 'real'
}
