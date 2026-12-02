import type { SupabaseClient } from '@supabase/supabase-js'
import { useAuth } from '@/auth/authContext'
import { AccountList } from '@/console/AccountList'
import { useAccountSelection } from '@/console/useAccountSelection'
import { ConsoleTopBar } from '@/components/ConsoleTopBar'

/**
 * 관리자 푸시 발송 콘솔.
 *
 * 상단 바 아래에 좌측 계정 목록 · 우측 메시지 폼을 420 : 880 비율로 둔다.
 *
 * @param supabase 관리자 세션을 가진 클라이언트.
 */
export function ConsolePage({ supabase }: { supabase: SupabaseClient }) {
  const { signOut } = useAuth()
  const selection = useAccountSelection(supabase)

  return (
    <div className="flex h-full flex-col bg-page">
      <ConsoleTopBar onSignOut={() => void signOut()} />
      <main className="flex min-h-0 flex-1 gap-5 px-6 py-5">
        <AccountList selection={selection} className="min-w-[300px] flex-[420_1_0%]" />
        <div className="min-w-[360px] flex-[880_1_0%]" />
      </main>
    </div>
  )
}
