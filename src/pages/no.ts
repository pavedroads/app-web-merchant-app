// The page for everything that does not work: what happened, and what a person can do now.
import { noCookie } from '../business/key.ts'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { frame } from './frame.ts'

export const no = (status: number, title: string, text: string, headers?: Record<string, string>): Answer => frame({
  status, title, headers,
  body: html`<div class="narrow"><h1>${title}</h1><p class="lead">${text}</p><p><a class="button" href="/">To the first page</a></p></div>`
})

export const nothingHere = (): Answer => no(404, 'There is nothing here', 'Look at the address again. Perhaps a letter is missing.')

export const ourMistake = (): Answer => no(500, 'That did not work', 'It is our mistake, and nothing of yours is lost. Please try again in a minute.')

/** A key that opens nothing any more goes away, or the first page would lead back to this one for ever. */
export const signInFirst = (): Answer =>
  no(401, 'Open your own link first', 'You got a long link when you signed up. It is your key: open it, and this page knows you again for 30 days.', { 'set-cookie': noCookie })
