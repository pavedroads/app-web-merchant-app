// What every page has: its head, the bar at the top, the line at the bottom, and the headers that keep strangers out.
// The style lies in the page itself. During a release two versions answer side by side, and a page must not get its style from the other one.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { html } from '../platform/page.ts'
import type { Answer } from '../platform/serve.ts'
import { card, mark } from './pictures.ts'
import type { Part } from './words.ts'

const style = readFileSync(`${import.meta.dirname}/style.css`, 'utf8')
const sealOf = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`
const RULES = `default-src 'none'; style-src ${sealOf(style)}; img-src data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`
const ICON = `data:image/svg+xml,${encodeURIComponent(mark.text)}`

type Page = {
  title: string
  body: Part
  signedIn?: boolean
  isCardPage?: boolean                               // a customer looks at it, so it has no menu of the café
  here?: string                                      // the address of this page in the bar at the top
  status?: number
  script?: { text: string; calls: string }           // only the card page has one, and it may call only this address
  headers?: Record<string, string>
}

export function frame({ title, body, signedIn = false, isCardPage = false, here, status = 200, script, headers }: Page): Answer {
  const page = html`<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title} · Paved Roads</title>
<link rel="icon" href="${ICON}">
<style></style>
</head>
<body>
<a class="skip" href="#main">To the page itself</a>
<header class="top">${isCardPage ? html`<p class="brand">${card} Card page <span class="is wait">pretend</span></p>` : html`
  <a class="brand" href="/">${mark} Paved Roads</a>
  <nav aria-label="Main">${signedIn ? inside(here) : html`<a class="button small" href="/sign-up">Sign up</a>`}</nav>`}
</header>
<main id="main">${body}</main>
<footer>
  <p><strong>This company is invented.</strong> No real money moves here, so never type a real name, address or card.</p>
  <p><a href="https://github.com/pavedroads/product-web-merchant-app">How this page is made</a></p>
</footer>
${script ? html`<script></script>` : ''}
</body>
</html>
`
  // The two texts are our own files, so they go in as they are.
  const whole = page.text.replace('<style></style>', () => `<style>${style}</style>`).replace('<script></script>', () => `<script>${script?.text}</script>`)
  return {
    status, page: whole,
    headers: {
      'content-security-policy': script ? `${RULES}; script-src ${sealOf(script.text)}; connect-src ${script.calls}` : RULES,
      'cache-control': 'no-store', 'referrer-policy': 'same-origin', ...headers
    }
  }
}

const inside = (here?: string) => html`
  ${[['/money', 'Money'], ['/payments', 'Payments'], ['/till', 'Till']].map(([address, name]) =>
    html`<a href="${address}"${here === address ? html` aria-current="page"` : ''}>${name}</a>`)}
  <form method="post" action="/sign-out"><button class="link">Sign out</button></form>`

/** Sends the browser on to another page of ours, after something was done. */
export const goTo = (address: string, headers: Record<string, string> = {}): Answer => ({ status: 303, page: '', headers: { location: address, 'cache-control': 'no-store', ...headers } })
