// payments and refunds give their lists fifty at a time, the newest first. This reads back as far as somebody needs.
export const PAGE = 50
/** Nobody waits for more than this. */
const MOST_PAGES = 10, MOST_TIME = 1000

/** Everything that is younger than `at`, and what else was on the same page. Without `at`: everything. */
export async function backTo<T extends { at: string }>(at: string | undefined, first: T[], older: (last: T) => Promise<T[]>): Promise<{ all: T[]; hasMore: boolean }> {
  const all = [...first], end = Date.now() + MOST_TIME
  let page = first
  for (let pages = 1; page.length === PAGE && (!at || Temporal.Instant.compare(page.at(-1)!.at, at) > 0); pages++) {
    if (pages === MOST_PAGES || Date.now() > end) return { all, hasMore: true }
    page = await older(page.at(-1)!)
    all.push(...page)
  }
  return { all, hasMore: false }
}
