import { createClient } from '@supabase/supabase-js'
import { env, isConfigured } from '@/lib/env'

/**
 * 관리자 콘솔 전용 Supabase 클라이언트.
 *
 * 설정이 비어 있으면 `null` — 화면에서 설정 누락 안내를 띄운다.
 */
export const supabase = isConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey)
  : null
