// What a business writes when it signs up, and what has to fit before we ask anybody about it.
export type SignUp = { name: string; address: string; number: string }
export type Troubles = Partial<Record<keyof SignUp, string>>

export function readSignUp(fields: Record<string, string>): SignUp {
  return { name: tidy(fields.name), address: tidy(fields.address), number: tidy(fields['company-number']).toUpperCase() }
}

/** One sentence for each field that does not fit. */
export function troublesOf({ name, address, number }: SignUp): Troubles {
  const troubles: Troubles = {}
  if (name.length < 2 || name.length > 80) troubles.name = 'Write the name of your business, with 2 to 80 letters.'
  if (address.length < 5 || address.length > 200) troubles.address = 'Write the address of your business, with 5 to 200 letters.'
  if (!/^INV-\d{5}$/.test(number)) troubles.number = 'A company number here looks like INV-00001. Never type a real one.'
  return troubles
}

/** One line, without the characters that nobody can see. */
const tidy = (text = '') => text.replace(/[\p{C}\s]+/gu, ' ').trim()
