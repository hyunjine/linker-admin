/**
 * 콘솔 상단 바 — 좌측 `현진이랑민교 · 관리자 콘솔`, 우측 로그아웃 텍스트 버튼.
 *
 * 로그아웃은 확인 없이 바로 실행한다 (기존 adminWeb 과 동일).
 *
 * @param onSignOut 로그아웃 버튼을 눌렀을 때 호출.
 */
export function ConsoleTopBar({ onSignOut }: { onSignOut: () => void }) {
  return (
    <header className="flex h-[62px] shrink-0 items-center border-b border-divider bg-surface px-6">
      <h1 className="whitespace-pre">
        <span className="text-[20px] font-bold text-brand">현진이랑민교</span>
        <span className="text-ink/70">{'  ·  '}</span>
        <span className="text-[17px] font-semibold text-ink/70">관리자 콘솔</span>
      </h1>
      <button
        type="button"
        onClick={onSignOut}
        className="ml-auto rounded-[8px] px-3 py-2 text-[14px] font-medium text-ink-secondary hover:bg-field"
      >
        로그아웃
      </button>
    </header>
  )
}
