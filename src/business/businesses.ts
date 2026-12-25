// The businesses that signed up. Only one that the identity check knows gets a row.
import { randomInt } from 'node:crypto'
import { query } from '../platform/database.ts'
import type { SignUp } from './form.ts'
import { digestOf, isKey } from './key.ts'

export type Business = SignUp & { business: string }

/** The business that this key belongs to. */
export async function businessWith(key: string | undefined): Promise<Business | undefined> {
  if (!isKey(key)) return undefined
  const [row] = await query('select business, name, address, company_number as number from businesses where key_digest = $1', [digestOf(key)])
  return row as Business | undefined
}

/** Two presses at the same moment both come here. The second one changes nothing. */
export async function addBusiness({ name, address, number }: SignUp, key: string): Promise<void> {
  await query(
    'insert into businesses (business, name, address, company_number, key_digest) values ($1, $2, $3, $4, $5) on conflict (key_digest) do nothing',
    [newName(), name, address, number, digestOf(key)]
  )
}

/** biz_ and 16 letters or digits. Nobody can guess the next one. */
const newName = () => `biz_${Array.from({ length: 16 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[randomInt(36)]).join('')}`
