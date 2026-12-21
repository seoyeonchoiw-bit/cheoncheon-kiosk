import type { Kind, Mode } from '../practice/types.ts'

// 연습 기록 한 줄 (docs/PRD.md 7-2 practice_sessions와 같은 모양)
export type PracticeRecord = {
  id: string
  kind: Kind
  mode: Mode
  level: number
  mission_id: string
  duration_sec: number
  mistakes: number
  mistakes_by_step: Record<string, number>
  success: boolean
  created_at: string
}

export type NewRecord = Omit<PracticeRecord, 'id' | 'created_at'>

// 이 기기 안 저장 공간 (Supabase 연결 전·실패 시에도 기록이 남도록)
const LOCAL_KEY = 'cck.records'

export function listLocalRecords(): PracticeRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as PracticeRecord[]) : []
  } catch {
    return []
  }
}

export function saveLocalRecord(rec: NewRecord): PracticeRecord {
  const full: PracticeRecord = {
    ...rec,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    created_at: new Date().toISOString(),
  }
  try {
    const all = listLocalRecords()
    all.push(full)
    localStorage.setItem(LOCAL_KEY, JSON.stringify(all))
  } catch {
    // 저장 공간이 막혀 있어도 연습은 계속됩니다.
  }
  return full
}
