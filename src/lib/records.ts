import type { Kind, Mode } from '../practice/types.ts'
import { getNickname, DEFAULT_NICKNAME } from './nickname.ts'
import { ensureGuest, supabase } from './supabase.ts'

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

type LocalRecord = PracticeRecord & { synced?: boolean }

// 이 기기 안 저장 공간: Supabase가 안 될 때도 기록이 남고, 나중에 다시 보냅니다.
const LOCAL_KEY = 'cck.records'

function readLocal(): LocalRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as LocalRecord[]) : []
  } catch {
    return []
  }
}

function writeLocal(all: LocalRecord[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(all))
  } catch {
    // 저장 공간이 막혀 있어도 연습은 계속됩니다.
  }
}

/** 닉네임을 players 표에 맞춰 둠 (없으면 만들고, 바뀌었으면 고침) */
async function upsertPlayer(userId: string): Promise<boolean> {
  if (!supabase) return false
  const nickname = (getNickname() ?? DEFAULT_NICKNAME).slice(0, 10)
  const { error } = await supabase.from('players').upsert({ id: userId, nickname }, { onConflict: 'id' })
  return !error
}

function toRow(r: LocalRecord, userId: string) {
  return {
    player_id: userId,
    kind: r.kind,
    mode: r.mode,
    level: r.level,
    mission_id: r.mission_id,
    duration_sec: r.duration_sec,
    mistakes: r.mistakes,
    mistakes_by_step: r.mistakes_by_step,
    success: r.success,
    created_at: r.created_at,
  }
}

let syncing: Promise<number> | null = null

/** 아직 못 보낸 기록을 Supabase로 보냄. 보낸 개수를 돌려줌 (동시에 두 번 보내지 않음) */
export function syncPending(): Promise<number> {
  if (!syncing) {
    syncing = doSync().finally(() => {
      syncing = null
    })
  }
  return syncing
}

async function doSync(): Promise<number> {
  const pending = readLocal().filter((r) => !r.synced)
  if (pending.length === 0 || !supabase) return 0
  const userId = await ensureGuest()
  if (!userId || !(await upsertPlayer(userId))) return 0
  const { error } = await supabase.from('practice_sessions').insert(pending.map((r) => toRow(r, userId)))
  if (error) return 0
  const sentIds = new Set(pending.map((r) => r.id))
  writeLocal(readLocal().map((r) => (sentIds.has(r.id) ? { ...r, synced: true } : r)))
  return pending.length
}

/** 이 기기에 남아 있는, 아직 못 보낸 기록 수 */
export function pendingCount(): number {
  return readLocal().filter((r) => !r.synced).length
}

export type SaveResult = { record: PracticeRecord; online: boolean }

/** 연습 기록 저장: 먼저 이 기기에 넣고, 바로 Supabase로 보내 봄 */
export async function saveRecord(rec: NewRecord): Promise<SaveResult> {
  const record: LocalRecord = {
    ...rec,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    created_at: new Date().toISOString(),
    synced: false,
  }
  writeLocal([...readLocal(), record])
  await syncPending()
  return { record, online: pendingCount() === 0 && supabase !== null }
}

export type LoadResult = {
  records: PracticeRecord[]
  /** online: Supabase에서 읽음 / local: Supabase 설정 없음 / failed: 불러오기 실패해서 이 기기 기록만 */
  source: 'online' | 'local' | 'failed'
}

/** 내 기록 불러오기 (오래된 순) */
export async function loadRecords(): Promise<LoadResult> {
  if (!supabase) return { records: sortOld(readLocal()), source: 'local' }

  await syncPending()
  const userId = await ensureGuest()
  if (!userId) return { records: sortOld(readLocal()), source: 'failed' }

  const { data, error } = await supabase
    .from('practice_sessions')
    .select('id, kind, mode, level, mission_id, duration_sec, mistakes, mistakes_by_step, success, created_at')
    .order('created_at', { ascending: true })
  if (error || !data) return { records: sortOld(readLocal()), source: 'failed' }

  // 아직 못 보낸 기록은 함께 보여 줌
  const unsynced = readLocal().filter((r) => !r.synced)
  return { records: sortOld([...(data as PracticeRecord[]), ...unsynced]), source: 'online' }
}

/** 닉네임이 바뀌면 Supabase에도 반영 (실패해도 괜찮음) */
export async function syncNickname(): Promise<void> {
  if (!supabase) return
  const userId = await ensureGuest()
  if (userId) await upsertPlayer(userId)
}

function sortOld(list: PracticeRecord[]): PracticeRecord[] {
  return [...list].sort((a, b) => a.created_at.localeCompare(b.created_at))
}
