/**
 * 빌드 시점에 Vite 가 주입하는 환경 변수를 런타임에서 쓰기 좋게 감싼 설정 객체.
 *
 * 로컬은 `.env.local`, CI 는 레포 시크릿 `ADMIN_WEB_*` 를 `VITE_*` 로 넘겨 채운다.
 * anon(publishable) key 만 들어간다. 실제 접근 통제는 RLS · RPC 의 `is_admin()` · Edge Function 이 한다.
 */
export const env = {
  /** Supabase Project URL — `https://<ref>.supabase.co`. */
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL ?? '').trim(),

  /** Supabase anon(publishable) key. */
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim(),

  /**
   * 관리자 auth uid 화이트리스트. 콤마 구분 문자열을 파싱하고 공백 · 빈 값은 버린다.
   * 비어 있으면 어떤 계정도 콘솔에 들어갈 수 없다.
   */
  adminUids: new Set(
    (import.meta.env.VITE_ADMIN_UIDS ?? '')
      .split(',')
      .map((uid: string) => uid.trim())
      .filter((uid: string) => uid.length > 0),
  ),
}

/** Supabase URL · anon key 가 모두 채워졌는지. `false` 면 `.env.local` 또는 CI 시크릿이 빠진 상태. */
export const isConfigured: boolean = env.supabaseUrl !== '' && env.supabaseAnonKey !== ''
