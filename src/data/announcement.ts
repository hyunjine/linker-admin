import { FunctionsFetchError, FunctionsHttpError, type SupabaseClient } from '@supabase/supabase-js'

/** `send-announcement` 요청 본문. 기존 adminWeb 과 같다. */
export interface SendRequest {
  title: string
  body: string
  /** 발송 대상 계정 id (목록에서 선택한 계정). */
  userIds: string[]
}

/** 발송 결과 (성공 · 실패 기기 수). */
export interface SendOutcome {
  sent: number
  failed: number
}

/**
 * `send-announcement` Edge Function 으로 공지 푸시를 보낸다.
 *
 * 함수가 JWT · 관리자 uid 를 다시 확인하고 대상 계정의 모든 기기로 FCM 을 보낸다.
 *
 * @param supabase 관리자 세션을 가진 클라이언트 (Authorization 헤더가 자동으로 붙는다).
 * @param request 제목 · 본문 · 대상 계정.
 * @returns 성공 · 실패 기기 수.
 * @throws 실패 시 서버가 준 에러 코드 (`not_admin` 등) 또는 네트워크 오류 문구를 담은 Error.
 */
export async function sendAnnouncement(supabase: SupabaseClient, request: SendRequest): Promise<SendOutcome> {
  const { data, error } = await supabase.functions.invoke<Partial<SendOutcome>>('send-announcement', {
    body: request,
  })
  if (error) throw new Error(await describeError(error))
  return { sent: data?.sent ?? 0, failed: data?.failed ?? 0 }
}

/**
 * Edge Function 호출 오류를 사람이 읽을 사유 문자열로 바꾼다.
 *
 * @param error `functions.invoke` 가 돌려준 오류.
 */
async function describeError(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    const response = error.context as Response
    try {
      const json = (await response.json()) as { error?: string }
      if (json.error) return json.error
    } catch {
      // JSON 이 아니면 상태 코드로 폴백.
    }
    return `http_${response.status}`
  }
  if (error instanceof FunctionsFetchError) return '서버에 연결하지 못했어요.'
  return error instanceof Error && error.message ? error.message : '알 수 없는 오류'
}
