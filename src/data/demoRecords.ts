import type { PracticeRecord } from '../lib/records.ts'

// 시연용 예시 기록 (docs/PRD.md 8장). 가상 닉네임이며, 실제 Supabase 표에는 넣지 않습니다.
type Demo = PracticeRecord & { nickname: string }

function row(
  n: number,
  nickname: string,
  kind: 'cafe' | 'train',
  mode: 'guide' | 'solo',
  level: number,
  duration_sec: number,
  mistakes_by_step: Record<string, number>,
  success: boolean,
  created_at: string,
): Demo {
  const mistakes = Object.values(mistakes_by_step).reduce((a, b) => a + b, 0)
  return {
    id: `demo-${n}`,
    nickname,
    kind,
    mode,
    level,
    mission_id: kind === 'cafe' ? 'cafe-latte-togo' : 'train-bada-tomorrow',
    duration_sec,
    mistakes,
    mistakes_by_step,
    success,
    created_at: `${created_at}:00+09:00`,
  }
}

export const DEMO_RECORDS: Demo[] = [
  row(1, '봄날할머니', 'cafe', 'guide', 1, 190, { menu: 2, option: 1, pay: 1 }, true, '2026-12-15T10:12'),
  row(2, '봄날할머니', 'cafe', 'guide', 1, 145, { menu: 1, option: 2 }, true, '2026-12-16T14:30'),
  row(3, '봄날할머니', 'cafe', 'guide', 1, 118, { option: 2 }, true, '2026-12-17T09:48'),
  row(4, '봄날할머니', 'cafe', 'guide', 1, 95, { option: 1 }, true, '2026-12-18T16:05'),
  row(5, '봄날할머니', 'cafe', 'guide', 1, 80, {}, true, '2026-12-19T11:20'),
  row(6, '봄날할머니', 'cafe', 'solo', 1, 140, { menu: 1, option: 2 }, false, '2026-12-19T11:30'),
  row(7, '봄날할머니', 'cafe', 'solo', 1, 125, { option: 1, point: 1 }, true, '2026-12-20T10:02'),
  row(8, '봄날할머니', 'cafe', 'solo', 1, 100, { option: 1 }, true, '2026-12-21T09:15'),
  row(9, '봄날할머니', 'train', 'guide', 1, 220, { station: 2, people: 2, pay: 1 }, true, '2026-12-20T15:40'),
  row(10, '봄날할머니', 'train', 'guide', 1, 170, { people: 2, time: 1 }, true, '2026-12-21T10:10'),
  row(11, '느티나무', 'cafe', 'guide', 1, 160, { menu: 1, option: 2 }, true, '2026-12-20T13:00'),
  row(12, '느티나무', 'cafe', 'guide', 2, 210, { menu: 3, option: 1 }, true, '2026-12-21T13:20'),
]

export const DEMO_NICKNAME = '봄날할머니'

/** 화면에 보여 줄 예시: 봄날할머니의 기록만 */
export function demoFor(nickname = DEMO_NICKNAME): PracticeRecord[] {
  return DEMO_RECORDS.filter((r) => r.nickname === nickname)
}
