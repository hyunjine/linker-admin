import type { ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from '@/auth/AuthProvider'
import { useAuth } from '@/auth/authContext'
import { supabase } from '@/lib/supabase'
import { ConfigMissing } from '@/pages/ConfigMissing'
import { ConsolePage } from '@/pages/ConsolePage'
import { LoginPage } from '@/pages/LoginPage'
import { SplashPage } from '@/pages/SplashPage'

/**
 * 관리자 콘솔 루트.
 *
 * GitHub Pages 는 SPA 폴백이 없어 새로고침 시 404 가 나므로 `HashRouter` 로 `#/login` · `#/console`
 * 형태의 경로를 쓴다. 어느 화면을 보여줄지는 인증 상태가 정한다.
 */
export default function App() {
  if (!supabase) return <ConfigMissing />

  return (
    <AuthProvider supabase={supabase}>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Gate when="signedOut" redirectTo="/console"><LoginPage /></Gate>} />
          <Route path="/console" element={<Gate when="admin" redirectTo="/login"><ConsolePage supabase={supabase} /></Gate>} />
          <Route path="*" element={<Navigate to="/console" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}

/**
 * 인증 상태가 [when] 일 때만 [children] 을 그리고, 아니면 [redirectTo] 로 보낸다. 세션 복원 중엔 스플래시.
 *
 * @param when 이 화면을 보여줄 인증 단계.
 * @param redirectTo 단계가 다를 때 이동할 경로.
 * @param children 보여줄 화면.
 */
function Gate({
  when,
  redirectTo,
  children,
}: {
  when: 'signedOut' | 'admin'
  redirectTo: string
  children: ReactNode
}) {
  const { state } = useAuth()
  if (state.phase === 'loading') return <SplashPage />
  if (state.phase !== when) return <Navigate to={redirectTo} replace />
  return children
}
