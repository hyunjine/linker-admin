import { createContext, useContext } from 'react'

/** 로그인 화면에 띄울 안내 사유. `notAdmin` 은 관리자 화이트리스트에 없어 자동 로그아웃된 상태. */
export type LoginReason = 'none' | 'notAdmin'

/** 화면 라우팅에 쓰는 인증 상태. */
export type AuthState =
  | { phase: 'loading' }
  | { phase: 'signedOut'; reason: LoginReason }
  | { phase: 'admin'; uid: string }

/** 로그인 실패 사유. */
export type SignInFailure = 'invalidCredentials' | 'notAdmin' | 'unknown'

/** 로그인 결과. */
export type SignInResult = { ok: true; uid: string } | { ok: false; reason: SignInFailure }

/** 인증 컨텍스트 값. */
export interface AuthContextValue {
  state: AuthState
  /**
   * 이메일 · 비밀번호로 로그인하고 관리자 화이트리스트까지 검증한다.
   *
   * @param email 관리자 이메일 (앞뒤 공백은 잘라서 보낸다).
   * @param password 비밀번호.
   * @param rememberMe `true` 면 `localStorage`, `false` 면 `sessionStorage` 에 세션을 둔다.
   */
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<SignInResult>
  /** 로그아웃하고 브라우저 저장소의 세션을 지운다. */
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/** 인증 컨텍스트를 꺼낸다. `AuthProvider` 바깥에서 부르면 예외. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth 는 AuthProvider 안에서만 쓸 수 있어요.')
  return value
}
