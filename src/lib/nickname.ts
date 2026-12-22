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

// 이미 높임말인 기본 이름에는 '님'을 또 붙이지 않습니다. ("손님님" 방지)
const NO_NIM = new Set([DEFAULT_NICKNAME, '어르신'])

/** 화면에 부를 이름: "봄날할머니" → "봄날할머니님", 비었거나 "손님" → "손님" */
export function callName(name: string | null | undefined, fallback = DEFAULT_NICKNAME): string {
  const n = (name ?? '').trim() || fallback
  return NO_NIM.has(n) ? n : `${n}님`
}
