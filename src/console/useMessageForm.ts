import { useCallback, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { SnackbarMessage } from '@/components/Snackbar'
import { sendAnnouncement, type SendOutcome } from '@/data/announcement'

/** 제목 최대 글자 수. */
export const TITLE_MAX_LENGTH = 40
/** 본문 최대 글자 수. */
export const BODY_MAX_LENGTH = 300

let snackbarSeq = 0

/**
 * 발송 결과를 스낵바 문구로 만든다. 예: `3/4 발송 성공, 1건 실패`.
 *
 * @param outcome 성공 · 실패 기기 수.
 */
function successText(outcome: SendOutcome): string {
  const base = `${outcome.sent}/${outcome.sent + outcome.failed} 발송 성공`
  return outcome.failed > 0 ? `${base}, ${outcome.failed}건 실패` : base
}

/**
 * 콘솔 우측 메시지 폼의 상태 · 발송 액션.
 *
 * @param supabase 관리자 세션을 가진 클라이언트.
 * @param selectedIds 좌측 목록에서 선택된 발송 대상 계정 id.
 * @param clearSelection 발송 성공 후 선택을 비우는 함수.
 */
export function useMessageForm(
  supabase: SupabaseClient,
  selectedIds: Set<string>,
  clearSelection: () => void,
) {
  const [title, setTitleRaw] = useState('')
  const [body, setBodyRaw] = useState('')
  const [sending, setSending] = useState(false)
  const [snackbar, setSnackbar] = useState<SnackbarMessage | null>(null)

  // 최대 글자 수를 넘는 입력 · 붙여넣기는 조용히 잘라낸다.
  const setTitle = useCallback((value: string) => setTitleRaw(value.slice(0, TITLE_MAX_LENGTH)), [])
  const setBody = useCallback((value: string) => setBodyRaw(value.slice(0, BODY_MAX_LENGTH)), [])

  const canSend =
    selectedIds.size > 0 &&
    title.trim() !== '' &&
    body.trim() !== '' &&
    !sending &&
    title.length <= TITLE_MAX_LENGTH &&
    body.length <= BODY_MAX_LENGTH

  /** 발송한다. 성공하면 폼 · 선택을 비우고 결과 스낵바, 실패하면 폼을 유지하고 실패 스낵바. */
  const send = useCallback(async () => {
    if (!canSend) return
    setSending(true)
    try {
      const outcome = await sendAnnouncement(supabase, {
        title: title.trim(),
        body: body.trim(),
        userIds: [...selectedIds],
      })
      setSnackbar({ id: ++snackbarSeq, text: successText(outcome), kind: 'success' })
      setTitleRaw('')
      setBodyRaw('')
      clearSelection()
    } catch (e) {
      console.error('[Console] send-announcement 실패', e)
      const reason = e instanceof Error && e.message ? e.message : '알 수 없는 오류'
      setSnackbar({ id: ++snackbarSeq, text: `발송 실패: ${reason}`, kind: 'error' })
    } finally {
      setSending(false)
    }
  }, [canSend, supabase, title, body, selectedIds, clearSelection])

  const dismissSnackbar = useCallback(() => setSnackbar(null), [])

  return { title, setTitle, body, setBody, sending, canSend, send, snackbar, dismissSnackbar }
}

export type MessageFormState = ReturnType<typeof useMessageForm>
