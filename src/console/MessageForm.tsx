import { BODY_MAX_LENGTH, TITLE_MAX_LENGTH, type MessageFormState } from '@/console/useMessageForm'
import { Spinner } from '@/components/Spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

/**
 * 콘솔 우측 메시지 폼 — 제목 · 내용 · 요약 (`선택 N명 · 제목 A자 · 내용 B자`) · 발송 버튼.
 *
 * @param form 메시지 폼 상태 · 액션.
 * @param selectedCount 좌측 목록에서 선택된 계정 수.
 * @param className 패널 크기 지정용.
 */
export function MessageForm({
  form,
  selectedCount,
  className,
}: {
  form: MessageFormState
  selectedCount: number
  className?: string
}) {
  const fieldClass =
    'rounded-[12px] border-0 bg-field px-3.5 text-[15px] text-ink caret-brand placeholder:text-ink-tertiary focus-visible:ring-2 focus-visible:ring-brand/30 md:text-[15px]'

  return (
    <section className={cn('flex flex-col rounded-[16px] bg-surface p-6', className)}>
      <Label htmlFor="title" className="text-[13px] font-medium text-ink-secondary">
        제목
      </Label>
      <Input
        id="title"
        placeholder="발송할 제목을 입력하세요"
        value={form.title}
        onChange={(e) => form.setTitle(e.target.value)}
        className={cn(fieldClass, 'mt-2 h-[46px]')}
      />

      <Label htmlFor="body" className="mt-5 text-[13px] font-medium text-ink-secondary">
        내용
      </Label>
      <Textarea
        id="body"
        placeholder="본문 내용을 입력하세요"
        value={form.body}
        onChange={(e) => form.setBody(e.target.value)}
        className={cn(fieldClass, 'mt-2 h-[320px] resize-none py-3.5 leading-[22px] [field-sizing:fixed]')}
      />

      <Summary selectedCount={selectedCount} titleLength={form.title.length} bodyLength={form.body.length} />

      <div className="mt-3 flex justify-end">
        <Button
          type="button"
          disabled={!form.canSend}
          onClick={() => void form.send()}
          className="relative h-[42px] rounded-[22px] bg-brand px-5 text-[15px] font-semibold text-on-brand hover:bg-brand disabled:bg-brand/50 disabled:text-on-brand/50 disabled:opacity-100"
        >
          {/* 로딩 중에도 라벨 자리를 남겨 버튼 폭이 튀지 않게 한다. */}
          <span className={cn(form.sending && 'invisible')}>발송</span>
          {form.sending && <Spinner className="absolute size-[18px] text-on-brand" />}
        </Button>
      </div>
    </section>
  )
}

/**
 * `선택 N명 · 제목 A자 · 내용 B자` 요약. 글자 수가 최대치를 넘으면 해당 숫자를 빨갛게.
 *
 * @param selectedCount 선택된 계정 수.
 * @param titleLength 제목 글자 수.
 * @param bodyLength 본문 글자 수.
 */
function Summary({
  selectedCount,
  titleLength,
  bodyLength,
}: {
  selectedCount: number
  titleLength: number
  bodyLength: number
}) {
  const countClass = (over: boolean) => cn('font-semibold', over ? 'text-danger' : 'text-ink-secondary')
  return (
    <p className="mt-4 text-[13px] font-medium text-ink-secondary">
      선택 {selectedCount}명 · 제목 <span className={countClass(titleLength > TITLE_MAX_LENGTH)}>{titleLength}자</span>
      {' · '}내용 <span className={countClass(bodyLength > BODY_MAX_LENGTH)}>{bodyLength}자</span>
    </p>
  )
}
