import { useEffect } from 'react'
import { cn } from '@/lib/utils'

/** 하단 스낵바에 띄울 메시지. */
export interface SnackbarMessage {
  /** 같은 문구가 연달아 와도 타이머가 다시 돌도록 매번 새로 만든다. */
  id: number
  text: string
  kind: 'success' | 'error'
}

/**
 * 화면 하단 가운데 스낵바. 성공은 3.5초, 실패는 5초 뒤 자동으로 닫히고 누르면 바로 닫힌다.
 *
 * @param message 띄울 메시지. `null` 이면 그리지 않는다.
 * @param onDismiss 닫힐 때 호출.
 */
export function Snackbar({ message, onDismiss }: { message: SnackbarMessage | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDismiss, message.kind === 'success' ? 3500 : 5000)
    return () => clearTimeout(timer)
  }, [message, onDismiss])

  if (!message) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 flex justify-center px-4">
      <button
        type="button"
        role="status"
        onClick={onDismiss}
        className={cn(
          'pointer-events-auto rounded-[12px] px-5 py-3.5 text-[14px] font-medium text-on-brand animate-in fade-in',
          message.kind === 'success' ? 'bg-toast-success' : 'bg-toast-error',
        )}
      >
        {message.text}
      </button>
    </div>
  )
}
