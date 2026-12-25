/** Takes the answer that we can use. Every other one is a mistake of ours, and the part of the page that needs it stays empty. */
export function only(status: number, who: string, answer: { status: number; body: any }): any {
  if (answer.status !== status) throw new Error(`${who} answered ${answer.status}`)
  return answer.body
}
