// The address by which a browser came to us, and what follows from it.
import type { IncomingHttpHeaders } from 'node:http'
import { app } from '../platform/app.ts'
import { Refused } from '../platform/callers.ts'
import { setting } from '../platform/settings.ts'

/** Whatever stands here goes into links, so it has to be the name of a place and nothing else. */
export function hostOf({ host = '' }: IncomingHttpHeaders): string {
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) throw new Refused(400, 'This address is not one of ours.')
  return host
}

export const isEncrypted = (headers: IncomingHttpHeaders): boolean => headers['x-forwarded-proto'] === 'https'

/** A browser says from which page a form came. A program says nothing, and has no cookie that somebody else could use. */
export function isFromOurPage(headers: IncomingHttpHeaders): boolean {
  const { origin } = headers
  return origin === undefined || URL.parse(origin)?.host === hostOf(headers)
}

/** Where a browser finds payments: at our own address, with its name in the place of ours. A laptop has no such addresses, so there it is the one that we call. */
export function payAt(headers: IncomingHttpHeaders): string {
  const host = hostOf(headers)
  if (!host.startsWith(`${app.name}.`)) return `${setting('PAYMENTS_URL')}/payments`
  return `${isEncrypted(headers) ? 'https' : 'http'}://${host.replace(app.name, 'payments')}/payments`
}
