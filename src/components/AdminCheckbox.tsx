import type { ComponentProps } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

/**
 * 기존 adminWeb 체크박스 모양 (radius 4 · 1.5px 테두리 · 체크 시 브랜드 파랑) 을 입힌 shadcn Checkbox.
 *
 * @param size `sm` 은 16px (로그인 · 모두 선택), `md` 는 20px (계정 행).
 * @param tone `login` 은 흰 바탕 + iOS separator 테두리, `list` 는 투명 바탕 + 회색 테두리.
 * @param className 추가 클래스.
 */
export function AdminCheckbox({
  size = 'sm',
  tone = 'list',
  className,
  ...props
}: ComponentProps<typeof Checkbox> & { size?: 'sm' | 'md'; tone?: 'login' | 'list' }) {
  return (
    <Checkbox
      className={cn(
        'rounded-[4px] border-[1.5px] shadow-none after:hidden data-checked:border-brand data-checked:bg-brand data-checked:text-on-brand',
        // lucide 체크 아이콘은 24 viewBox 기준이라 작은 크기에서 선이 얇아진다 → stroke 를 키워 기존 두께를 맞춘다.
        size === 'sm' ? 'size-4 [&_svg]:size-[11px] [&_svg]:stroke-[3.5]' : 'size-5 [&_svg]:size-[14px] [&_svg]:stroke-[3.4]',
        tone === 'login' ? 'border-checkbox-stroke bg-surface' : 'border-ink-tertiary bg-transparent',
        className,
      )}
      {...props}
    />
  )
}
