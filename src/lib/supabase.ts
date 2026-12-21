import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

// 주소와 공개용 키는 .env.local / Vercel 환경변수에서만 읽습니다. (코드에 직접 적지 않음)
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } }) : null

let userIdPromise: Promise<string | null> | null = null

/** 보이지 않는 손님 번호(익명 로그인). 실패하면 null → 이 기기에만 저장 */
export function ensureGuest(): Promise<string | null> {
  if (!supabase) return Promise.resolve(null)
  if (!userIdPromise) {
    userIdPromise = (async () => {
      const { data } = await supabase.auth.getSession()
      if (data.session?.user) return data.session.user.id
      const { data: signed, error } = await supabase.auth.signInAnonymously()
      if (error || !signed.user) return null
      return signed.user.id
    })().catch(() => null)
    // 실패했으면 다음 번에 다시 시도할 수 있게
    userIdPromise.then((id) => {
      if (!id) userIdPromise = null
    })
  }
  return userIdPromise
}
