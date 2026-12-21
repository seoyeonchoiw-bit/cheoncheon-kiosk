// N3. 글씨 크게 (docs/PRD.md 5-2) — 이 기기에 기억해 둡니다.
const KEY = 'cck.bigText'

export function isBigText(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function applyBigText(on: boolean) {
  document.documentElement.classList.toggle('big-text', on)
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    // 저장이 막혀도 이번 화면에서는 적용됩니다.
  }
}
