// Money is a whole number of pence, everywhere. Only the page says it in pounds.

/** 125000 is £1,250.00 */
export function pounds(pence: number): string {
  const whole = Math.trunc(Math.abs(pence) / 100).toLocaleString('en-GB')
  return `${pence < 0 ? '−' : ''}£${whole}.${String(Math.abs(pence) % 100).padStart(2, '0')}`
}

/** 1250 is 12.50, as a person types it into a form. */
export const typed = (pence: number): string => pounds(pence).replace(/[£,]/g, '')

/** "12.5", "£12.50" and "1,250" in pence. Undefined: nobody can be sure what was meant. */
export function penceFrom(text = ''): number | undefined {
  const [, whole, rest = ''] = /^£? ?(\d{1,7}|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/.exec(text.trim()) ?? []
  return whole === undefined ? undefined : Number(whole.replaceAll(',', '')) * 100 + Number(rest.padEnd(2, '0'))
}
