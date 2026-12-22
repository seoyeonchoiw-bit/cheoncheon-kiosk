import { formatDuration } from './format.ts'
import type { PracticeRecord } from './records.ts'

// 기록 화면 숫자 계산 (docs/PRD.md 7-6). 모두 앱이 직접 센 기록으로만 계산합니다.

export const STEP_NAMES: Record<string, string> = {
  menu: '메뉴 고르기',
  option: '옵션 고르기',
  cart: '장바구니',
  point: '적립',
  pay: '결제',
  start: '시작',
  station: '도착역',
  date: '날짜',
  time: '시간·열차',
  people: '인원',
  seat: '좌석',
}

const STEP_ORDER = ['start', 'menu', 'option', 'cart', 'point', 'station', 'date', 'time', 'people', 'seat', 'pay']

/** 같은 종류·같은 방법 성공 기록의 처음과 최근 */
export type Progress = {
  kind: string
  mode: string
  count: number
  first: PracticeRecord
  latest: PracticeRecord
  /** 처음 − 최근 (초) */
  fasterSec: number
}

export type Summary = {
  successCount: number
  /** 성공 기록이 2개 이상인 묶음들. 기록이 많은 묶음이 앞 */
  progress: Progress[]
  hardestStep?: string
}

/** records는 오래된 순 */
export function summarize(records: PracticeRecord[]): Summary {
  const successes = records.filter((r) => r.success)
  const groups = new Map<string, PracticeRecord[]>()
  for (const r of successes) {
    const key = `${r.kind}|${r.mode}`
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  const progress: Progress[] = []
  for (const list of groups.values()) {
    if (list.length < 2) continue
    const first = list[0]
    const latest = list[list.length - 1]
    progress.push({
      kind: first.kind,
      mode: first.mode,
      count: list.length,
      first,
      latest,
      fasterSec: first.duration_sec - latest.duration_sec,
    })
  }
  progress.sort((a, b) => b.count - a.count)
  const summary: Summary = { successCount: successes.length, progress }

  // 가장 어려웠던 단계: 최근 5개 기록의 단계별 실수 합 (같으면 앞 단계)
  const totals: Record<string, number> = {}
  for (const r of records.slice(-5)) {
    for (const [step, n] of Object.entries(r.mistakes_by_step ?? {})) {
      totals[step] = (totals[step] ?? 0) + n
    }
  }
  let best: string | undefined
  for (const step of STEP_ORDER) {
    const n = totals[step] ?? 0
    if (n > 0 && (best === undefined || n > (totals[best] ?? 0))) best = step
  }
  summary.hardestStep = best
  return summary
}

export const MODE_NAMES: Record<string, string> = {
  guide: '따라하기',
  solo: '혼자 해 보기',
  challenge: '도전',
}

export const KIND_NAMES: Record<string, string> = {
  cafe: '☕ 카페',
  train: '🚆 기차',
}

/**
 * 한 줄 칭찬: 가장 최근 성공 기록을 같은 미션의 바로 앞 성공 기록과 비교 (records는 오래된 순).
 * 앱이 직접 센 시간·실수만 씁니다. 느려졌거나 실수가 늘었으면 그 숫자는 말하지 않습니다.
 */
export function praiseLatest(records: PracticeRecord[]): string | null {
  const successes = records.filter((r) => r.success)
  const latest = successes[successes.length - 1]
  if (!latest) return null
  const prev = successes
    .slice(0, -1)
    .reverse()
    .find((r) => r.mission_id === latest.mission_id)
  if (!prev) return '첫 연습을 마쳤어요!'

  const fasterSec = prev.duration_sec - latest.duration_sec
  const fewer = prev.mistakes - latest.mistakes
  const parts: string[] = []
  if (fasterSec > 0) parts.push(`지난번보다 ${formatDuration(fasterSec)} 빨라졌어요`)
  if (fewer > 0) parts.push(`실수가 ${fewer}번 줄었어요`)
  if (parts.length > 0) return `${parts.join(', ')}!`
  if (latest.mistakes === 0) return '이번에도 실수 없이 해내셨어요!'
  return '지난번처럼 끝까지 해내셨어요. 잘하셨어요!'
}
