import { useAuth } from '@/auth/authContext'
import { ConsoleTopBar } from '@/components/ConsoleTopBar'

/**
 * 관리자 푸시 발송 콘솔.
 *
 * 상단 바 아래에 계정 목록 · 메시지 폼이 들어간다.
 */
export function ConsolePage() {
  const { signOut } = useAuth()

  return (
    <div className="flex h-full flex-col bg-page">
      <ConsoleTopBar onSignOut={() => void signOut()} />
      <main className="min-h-0 flex-1 px-6 py-5" />
    </div>
  )
}
