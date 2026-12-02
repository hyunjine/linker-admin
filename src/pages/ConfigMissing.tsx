/**
 * Supabase 환경 변수가 비어 있을 때 보여주는 안내 화면.
 *
 * 로컬이면 `.env.local`, 배포면 레포 시크릿 `ADMIN_WEB_*` 가 빠진 상태다.
 */
export function ConfigMissing() {
  return (
    <div className="flex h-full items-center justify-center bg-surface p-6">
      <p className="text-[14px] text-error">
        Supabase 설정이 비어 있어요. .env.local 또는 배포 시크릿을 확인해주세요.
      </p>
    </div>
  )
}
