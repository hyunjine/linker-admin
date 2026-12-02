import { Spinner } from '@/components/Spinner'

/** 세션 복원이 끝나기 전 잠깐 보이는 스플래시. 가운데 스피너만 그린다. */
export function SplashPage() {
  return (
    <div className="flex h-full items-center justify-center bg-surface">
      <Spinner className="size-7 border-[3px]" />
    </div>
  )
}
