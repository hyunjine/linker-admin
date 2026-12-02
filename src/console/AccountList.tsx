import { Search } from 'lucide-react'
import type { AccountSelection } from '@/console/useAccountSelection'
import { AdminCheckbox } from '@/components/AdminCheckbox'
import { Spinner } from '@/components/Spinner'
import { Input } from '@/components/ui/input'
import type { Account, Platform } from '@/data/accounts'
import { cn } from '@/lib/utils'

/**
 * 콘솔 좌측 계정 목록 패널 — 닉네임 검색 · 모두 선택 · 계정 행 (스크롤).
 *
 * @param selection 계정 목록 상태 · 액션.
 * @param className 패널 크기 지정용.
 */
export function AccountList({ selection, className }: { selection: AccountSelection; className?: string }) {
  const { loadState, search, setSearch, filteredAccounts, selectedIds, allFilteredSelected } = selection

  return (
    <section className={cn('flex min-h-0 flex-col rounded-[16px] bg-surface py-4', className)}>
      <div className="px-5">
        <div className="flex h-[37px] items-center gap-2 rounded-[10px] bg-field px-3">
          <Search className="size-3.5 shrink-0 text-ink-tertiary" strokeWidth={2.5} aria-hidden />
          <Input
            type="search"
            aria-label="닉네임 검색"
            placeholder="닉네임 검색"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-full rounded-none border-0 bg-transparent p-0 text-[14px] text-ink caret-brand placeholder:text-ink-tertiary focus-visible:ring-0 md:text-[14px]"
          />
        </div>
      </div>

      <label className="mt-3 flex cursor-pointer items-center gap-3 px-5 py-1.5 hover:bg-field/60">
        <AdminCheckbox checked={allFilteredSelected} onCheckedChange={() => selection.toggleAllFiltered()} />
        <span className="text-[13px] font-medium text-ink">모두 선택</span>
        <span className="ml-auto text-[12px] text-ink-secondary">({filteredAccounts.length})</span>
      </label>
      <div className="mx-5 mt-1 h-px shrink-0 bg-divider" />

      {loadState.kind === 'loading' && (
        <div className="flex flex-1 items-center justify-center p-6">
          <Spinner />
        </div>
      )}
      {loadState.kind === 'failed' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
          <p className="text-[13px] text-danger">{loadState.message}</p>
          <button
            type="button"
            onClick={selection.refresh}
            className="rounded-[8px] bg-brand/10 px-3 py-2 text-[13px] font-medium text-brand"
          >
            다시 시도
          </button>
        </div>
      )}
      {loadState.kind === 'loaded' &&
        (filteredAccounts.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <p className="text-[13px] text-ink-secondary">
              {search.trim() !== '' ? '검색 결과가 없어요.' : '푸시 가능한 계정이 없어요.'}
            </p>
          </div>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto py-1">
            {filteredAccounts.map((account) => (
              <AccountRow
                key={account.id}
                account={account}
                checked={selectedIds.has(account.id)}
                onToggle={() => selection.toggle(account.id)}
              />
            ))}
          </ul>
        ))}
    </section>
  )
}

/**
 * 계정 한 행 — 체크박스 · 이니셜 아바타 · 닉네임 · 플랫폼 배지. 행 어디를 눌러도 선택이 토글된다.
 *
 * @param account 표시할 계정.
 * @param checked 선택 여부.
 * @param onToggle 선택 토글.
 */
function AccountRow({ account, checked, onToggle }: { account: Account; checked: boolean; onToggle: () => void }) {
  const initial = account.nickname.trim().charAt(0) || '?'
  return (
    <li>
      <label className="flex h-[63px] cursor-pointer items-center gap-3 px-5 hover:bg-field/60">
        <AdminCheckbox size="md" checked={checked} onCheckedChange={onToggle} />
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-fill text-[14px] font-semibold text-ink-secondary">
          {initial}
        </span>
        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">
          {account.nickname.trim() !== '' ? account.nickname : '(이름 없음)'}
        </span>
        <span className="flex shrink-0 gap-1.5">
          {/* iOS · Android 둘 다면 배지 둘 다. 순서는 iOS → Android. */}
          {account.platforms.has('ios') && <PlatformBadge platform="ios" />}
          {account.platforms.has('android') && <PlatformBadge platform="android" />}
        </span>
      </label>
    </li>
  )
}

/**
 * iOS · Android 배지.
 *
 * @param platform 표시할 플랫폼.
 */
function PlatformBadge({ platform }: { platform: Platform }) {
  return (
    <span
      className={cn(
        'rounded-[6px] px-2 py-[3px] text-[12px] font-semibold',
        platform === 'ios' ? 'bg-badge-ios-bg text-badge-ios-text' : 'bg-badge-android-bg text-badge-android-text',
      )}
    >
      {platform === 'ios' ? 'iOS' : 'Android'}
    </span>
  )
}
