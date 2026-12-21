// 링크 보내기: 휴대폰이면 공유 창(카톡 등), 아니면 복사
export type ShareOutcome = 'shared' | 'copied' | 'failed'

export async function shareLink(title: string, text: string, url: string): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url })
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'failed'
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    return 'copied'
  } catch {
    return 'failed'
  }
}

export function absoluteUrl(path: string): string {
  return `${window.location.origin}${path}`
}
