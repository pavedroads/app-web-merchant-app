// The drawings. All of them are ours, and all of them lie in the page: nothing is fetched from another address.
import { html } from '../platform/page.ts'

/** Our mark: a road from one place to another. */
export const mark = html`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#172235"/><g fill="none" stroke="#f2c14e" stroke-width="2.2"><path d="M12.6 9.5h6.9a3.25 3.25 0 0 1 0 6.5h-7a3.25 3.25 0 0 0 0 6.5h6.9"/><circle cx="10" cy="9.5" r="2.6"/><circle cx="22" cy="22.5" r="2.6"/></g></svg>`

/** The road through the hills, below the welcome on the first page. */
export const road = html`<svg class="hills" viewBox="0 0 1600 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<path class="far" d="M0 130C260 40 500 60 720 98S1180 24 1600 14V380H0Z"/>
<path class="near" d="M0 232C300 150 620 172 910 198S1370 118 1600 132V380H0Z"/>
<path class="way" d="M90 380C420 300 440 142 640 118 860 92 1010 118 1105 88 1158 70 1158 38 1203 20L1213 18C1184 44 1204 92 1130 122 1010 168 800 130 672 152 510 182 540 300 430 380Z"/>
<g class="dash"><path pathLength="540" d="M268 380C452 300 470 164 640 137" stroke-width="7" stroke-dasharray="34 26"/><path pathLength="336" d="M640 137C770 119 890 126 1000 121" stroke-width="4" stroke-dasharray="22 20"/><path pathLength="168" d="M1000 121C1096 114 1152 92 1167 58" stroke-width="2.6" stroke-dasharray="13 11"/><path pathLength="49" d="M1167 58C1180 38 1193 28 1208 20" stroke-width="1.6" stroke-dasharray="7 7"/></g>
</svg>`

export const tick = html`<svg class="tick" viewBox="0 0 48 48" width="56" height="56" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M15 25l6.5 6.5L34 18"/></svg>`

const line = (path: string) => html`<svg class="line" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="${path}"/></svg>`
export const card = line('M3 7.5A2 2 0 0 1 5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M6.5 15h3')
export const cup = line('M4.5 9.5h11v5a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4zM15.5 10.5H17a2.5 2.5 0 0 1 0 5h-1.6M8 3.5V6M12 3.5V6')
export const slice = line('M3 13 14.5 5.5A7.5 7.5 0 0 1 21 13zM3 13v5.5h18V13M3 15.8h18')
export const toast = line('M3.5 15 12 5l8.5 10zM3.5 15v3.5h17V15M9.5 12h5')
export const cake = line('M4 19.5v-7h16v7zM4 16c1.4 1.3 2.6 1.3 4 0s2.6-1.3 4 0 2.6 1.3 4 0 2.6-1.3 4 0M12 12.5V8.5M12 5.7V5')
