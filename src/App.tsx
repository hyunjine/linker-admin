import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { isConfigured } from '@/lib/env'
import { ConfigMissing } from '@/pages/ConfigMissing'

/**
 * 관리자 콘솔 루트.
 *
 * GitHub Pages 는 SPA 폴백이 없어 새로고침 시 404 가 나므로 `HashRouter` 로 `#/login` · `#/console`
 * 형태의 경로를 쓴다.
 */
export default function App() {
  if (!isConfigured) return <ConfigMissing />

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <div className="flex h-full items-center justify-center bg-surface text-[15px] font-semibold text-login-text">
              현진이랑민교 · 관리자 콘솔
            </div>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </HashRouter>
  )
}
