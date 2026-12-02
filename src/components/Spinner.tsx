import { cn } from '@/lib/utils'

/**
 * 원형 로딩 스피너.
 *
 * @param className 크기 (`size-*`) · 색 (`text-*`) · 두께 (`border-*`) 지정용.
 */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="로딩 중"
      className={cn(
        'inline-block size-6 animate-spin rounded-full border-2 border-current border-t-transparent text-brand',
        className,
      )}
    />
  )
}
