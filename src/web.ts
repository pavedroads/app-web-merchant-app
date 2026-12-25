// The component `web`: the pages of a business. Each route names its action, and `openTo: [public]` in app.yaml opens all of them.
import { randomUUID } from 'node:crypto'
import { type Business, businessWith } from './business/businesses.ts'
import { readSignUp, troublesOf } from './business/form.ts'
import { cookieWith, isKey, keyIn, noCookie } from './business/key.ts'
import { signUp } from './business/sign-up.ts'
import { moneyOf, orNothing } from './money/money-of.ts'
import { penceFrom } from './money/pounds.ts'
import { type Payment, paymentOf, paymentsOf } from './neighbours/payments.ts'
import { giveBack, refundsSince } from './neighbours/refunds.ts'
import { cardPage } from './pages/card.ts'
import { goTo } from './pages/frame.ts'
import { front } from './pages/front.ts'
import { moneyPage } from './pages/money.ts'
import { no, nothingHere, ourMistake, signInFirst } from './pages/no.ts'
import { paymentPage } from './pages/payment.ts'
import { paymentsPage } from './pages/payments.ts'
import { example, signedIn, signUpForm, welcome } from './pages/sign-up.ts'
import { tillPage } from './pages/till.ts'
import { hostOf, isEncrypted, isFromOurPage, payAt } from './pages/way-in.ts'
import { Refused } from './platform/callers.ts'
import { printError } from './platform/lines.ts'
import { type Answer, type Call, type Route, serve } from './platform/serve.ts'

type Page = (call: Call) => Answer | Promise<Answer>

/** A person gets a page, also when it is a no. */
const route = (action: string, page: Page): Route => ({
  action,
  answer: async call => {
    try {
      return await page(call)
    } catch (error) {
      if (error instanceof Refused) return no(error.status, 'That did not work', error.message)
      printError('a page failed', error)
      return ourMistake()
    }
  }
})

const see = (page: Page) => route('see', page)

/** Only our own pages may send a form here. Another page in the same browser could else press a button for somebody. */
const press = (action: string, page: Page) => route(action, call => {
  if (!isFromOurPage(call.headers)) throw new Refused(403, 'This form did not come from our own page. Please open the page again.')
  return page(call)
})

const forBusiness = (page: (business: Business, call: Call) => Answer | Promise<Answer>): Page => async call => {
  const business = await businessWith(keyIn(call.headers.cookie))
  return business ? page(business, call) : signInFirst()
}

/** What went back since a payment. When refunds is silent, its part of the page is missing. */
const refundsAfter = ({ business, at }: Payment) => orNothing('refunds', refundsSince(business, at))

const signUpAnswer: Page = async ({ body = {}, headers }) => {
  const said = readSignUp(body), troubles = troublesOf(said)
  if (!isKey(body.key)) return signUpForm(said, { status: 400, text: 'This form was too old. Please press the button once more.' })
  if (Object.keys(troubles).length) return signUpForm(said, { status: 422, troubles })
  const state = await orNothing('identity-check', signUp(said, body.key))
  if (!state) return signUpForm(said, { status: 503, text: 'The identity check does not answer right now. Nothing was saved. Please press the button again in a minute.', key: body.key })
  if (state === 'not-found') return signUpForm(said, { status: 422, troubles: { number: 'Nobody knows a business with this number. Please look at it again.' } })
  if (state === 'used') return signUpForm(said, { status: 409, text: 'This form signed up another business already. Press the button once more, if you want a second one.' })
  return welcome(said.name, `${isEncrypted(headers) ? 'https' : 'http'}://${hostOf(headers)}/key/${body.key}`, state === 'new' ? 201 : 200, cookieWith(body.key, isEncrypted(headers)))
}

const giveBackAnswer = forBusiness(async (business, { body = {} }) => {
  const payment = await paymentOf(business.business, body.payment ?? '')
  if (!payment) return nothingHere()
  const amount = penceFrom(body.amount), key = body['idempotency-key'] || randomUUID(), reason = String(body.reason ?? '').slice(0, 100)
  const again = async (status: number, text: string) =>
    paymentPage(payment, await refundsAfter(payment), { again: { status, text, amount: body.amount ?? '', reason, key } })
  if (!amount) return again(422, 'Write the amount like 12.50.')
  try {
    await giveBack(payment.payment, amount, reason, key)
  } catch (error) {
    if (error instanceof Refused) return again(error.status, error.message)
    printError('a refund got no answer', error, { called: 'refunds' })
    return again(503, 'No answer came. Press again in a minute: the money goes back only once.')
  }
  return goTo(`/payments/${payment.payment}?asked=yes`)
})

export const start = () => serve({
  'GET /': see(call => keyIn(call.headers.cookie) ? goTo('/money') : front()),
  'GET /sign-up': see(({ query }) => signUpForm(query.has('example') ? example() : undefined)),
  'POST /sign-up': press('sign-up', signUpAnswer),
  'GET /key/:key': see(async ({ path, headers }) => {
    const business = await businessWith(path.key)
    return business ? signedIn(business.name, cookieWith(path.key, isEncrypted(headers))) : no(404, 'This link opens nothing', 'Look whether all of it is there: it ends with 43 letters, digits and signs.')
  }),
  'POST /sign-out': press('sign-out', () => goTo('/', { 'set-cookie': noCookie })),
  'GET /money': see(forBusiness(async business => moneyPage(business, await moneyOf(business.business)))),
  'GET /payments': see(forBusiness(async ({ business }, { query }) => {
    const before = query.get('before') ?? undefined
    const payments = await orNothing('payments', paymentsOf(business, before)), oldest = payments?.at(-1)
    return paymentsPage(payments, oldest && await refundsAfter(oldest), before)
  })),
  'GET /payments/:payment': see(forBusiness(async ({ business }, { path, query }) => {
    const payment = await paymentOf(business, path.payment)
    return payment ? paymentPage(payment, await refundsAfter(payment), { asked: query.has('asked') }) : nothingHere()
  })),
  'POST /refunds': press('give-back', giveBackAnswer),
  'GET /till': see(forBusiness(() => tillPage())),
  'GET /till/card': see(forBusiness((business, { query, headers }) => {
    const typed = query.get('amount') ?? '', amount = penceFrom(typed)
    if (!amount || amount > 1_000_000) return tillPage('Write an amount like 12.50, up to £10,000.00.', typed)
    return cardPage(business, amount, payAt(headers))
  })),
  'GET /*': see(nothingHere)
})
