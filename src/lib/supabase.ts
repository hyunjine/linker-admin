import { createClient } from '@supabase/supabase-js'
import { browserSessionStorage, SESSION_STORAGE_KEY } from '@/lib/browserSessionStorage'
import { env, isConfigured } from '@/lib/env'

/**
 * 관리자 콘솔 전용 Supabase 클라이언트.
 *
 * 자동 로그인 여부에 따라 `localStorage` / `sessionStorage` 를 오가도록 커스텀 저장소를 쓴다.
 * 설정이 비어 있으면 `null` — 화면에서 설정 누락 안내를 띄운다.
 */
export const supabase = isConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: browserSessionStorage,
        storageKey: SESSION_STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null
