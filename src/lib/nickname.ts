// 닉네임은 이 브라우저에만 기억해 둡니다. 실명·연락처는 받지 않습니다.
const KEY = 'cck.nickname'
export const NICKNAME_MAX = 10
export const DEFAULT_NICKNAME = '손님'

export function getNickname(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function saveNickname(raw: string): string {
  const name = raw.trim() || DEFAULT_NICKNAME
  try {
    localStorage.setItem(KEY, name)
  } catch {
    // 저장이 막힌 브라우저에서도 연습은 계속할 수 있습니다.
  }
  return name
}
