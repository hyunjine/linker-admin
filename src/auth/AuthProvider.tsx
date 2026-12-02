import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  AuthContext,
  type AuthContextValue,
  type AuthState,
  type SignInResult,
} from '@/auth/authContext'
import { SESSION_STORAGE_KEY, setActiveStorage } from '@/lib/browserSessionStorage'
import { env } from '@/lib/env'

/**
 * 세션을 폐기하고 양쪽 브라우저 저장소를 비운다. 실패해도 삼킨다.
 *
 * @param supabase 로그아웃할 클라이언트.
 */
async function signOutInternal(supabase: SupabaseClient): Promise<void> {
  try {
    await supabase.auth.signOut({ scope: 'local' })
  } catch (e) {
    console.warn('[AdminAuth] supabase signOut 실패 (무시)', e)
  }
  // supabase-js 가 저장소를 지우지만 이중 안전장치로 직접도 지운다.
  window.localStorage.removeItem(SESSION_STORAGE_KEY)
  window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
}

/**
 * 관리자 콘솔의 인증 상태를 관리하는 프로바이더.
 *
 * 세션 변화를 구독해 화이트리스트에 있는 uid 면 `admin`, 아니면 세션을 즉시 폐기하고
 * `signedOut(notAdmin)` 으로 둔다. 토큰 갱신 실패로 세션이 끊기면 `signedOut` 으로 돌아간다.
 *
 * @param supabase 인증에 쓸 Supabase 클라이언트.
 * @param children 하위 트리.
 */
export function AuthProvider({
  supabase,
  children,
}: {
  supabase: SupabaseClient
  children: ReactNode
}) {
  const [state, setState] = useState<AuthState>({ phase: 'loading' })

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        // 관리자 아님으로 막힌 직후의 SIGNED_OUT 은 안내 사유를 유지한다.
        setState((prev) => (prev.phase === 'signedOut' ? prev : { phase: 'signedOut', reason: 'none' }))
        return
      }
      const uid = session.user.id
      if (env.adminUids.has(uid)) {
        setState({ phase: 'admin', uid })
        return
      }
      // 세션은 유효하지만 관리자 자격 없음 → 콘솔에 들이지 않고 세션 폐기.
      // onAuthStateChange 콜백 안에서 supabase 호출을 기다리면 교착되므로 다음 틱으로 미룬다.
      setState({ phase: 'signedOut', reason: 'notAdmin' })
      setTimeout(() => void signOutInternal(supabase), 0)
    })
    return () => data.subscription.unsubscribe()
  }, [supabase])

  const signIn = useCallback(
    async (email: string, password: string, rememberMe: boolean): Promise<SignInResult> => {
      setActiveStorage(rememberMe ? 'local' : 'session')
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) {
          console.warn('[AdminAuth] signIn 실패', error.message)
          return { ok: false, reason: 'invalidCredentials' }
        }
        const uid = data.session?.user.id
        if (!uid) return { ok: false, reason: 'unknown' }
        if (!env.adminUids.has(uid)) {
          await signOutInternal(supabase)
          return { ok: false, reason: 'notAdmin' }
        }
        return { ok: true, uid }
      } catch (e) {
        console.warn('[AdminAuth] signIn 예외', e)
        return { ok: false, reason: 'invalidCredentials' }
      }
    },
    [supabase],
  )

  const signOut = useCallback(() => signOutInternal(supabase), [supabase])

  const value = useMemo<AuthContextValue>(() => ({ state, signIn, signOut }), [state, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
