import type { SupabaseClient } from '@supabase/supabase-js'

/** FCM 대상 플랫폼. `user_devices.platform` (`'ios' | 'android'`) 과 1:1. */
export type Platform = 'ios' | 'android'

/**
 * 푸시 발송 대상 계정.
 *
 * @property id `public.users.id` (auth uid).
 * @property nickname 닉네임. 온보딩 전이라 NULL 이면 빈 문자열.
 * @property profileImageUrl 프로필 이미지 URL. 화면에서는 쓰지 않고 이니셜로 그린다 (기존과 동일).
 * @property platforms 등록된 기기의 플랫폼 집합. 기기가 있는 계정만 오므로 비어 있지 않다.
 */
export interface Account {
  id: string
  nickname: string
  profileImageUrl: string | null
  platforms: Set<Platform>
}

/** `admin_list_accounts()` RPC 응답 row. */
interface AdminAccountRow {
  id: string
  nickname: string | null
  profile_image_url: string | null
  user_devices: { platform: string }[] | null
}

/**
 * DB 플랫폼 문자열을 [Platform] 으로 바꾼다. 모르는 값이면 스키마 변경을 놓치지 않도록 예외.
 *
 * @param raw `user_devices.platform` 원본 값.
 */
function toPlatform(raw: string): Platform {
  if (raw === 'ios' || raw === 'android') return raw
  throw new Error(`unknown platform: ${raw}`)
}

/**
 * 관리자 전용 `admin_list_accounts()` RPC 로 푸시 가능한 계정 전체를 가져온다.
 *
 * `users` · `user_devices` 는 RLS 로 막혀 있어 직접 조회할 수 없고, RPC 가 `SECURITY DEFINER` 로
 * 우회하되 안에서 `is_admin()` 을 다시 확인한다. 정렬 (닉네임 오름차순, NULL 은 뒤) 은 서버가 한다.
 *
 * @param supabase 로그인된 관리자 세션을 가진 클라이언트.
 * @returns 기기가 하나 이상 있는 계정 목록.
 */
export async function fetchAccounts(supabase: SupabaseClient): Promise<Account[]> {
  const { data, error } = await supabase.rpc('admin_list_accounts')
  if (error) throw new Error(error.message)
  return ((data ?? []) as AdminAccountRow[]).map((row) => ({
    id: row.id,
    nickname: row.nickname ?? '',
    profileImageUrl: row.profile_image_url,
    platforms: new Set((row.user_devices ?? []).map((d) => toPlatform(d.platform))),
  }))
}
