import { useCallback, useEffect, useMemo, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { fetchAccounts, type Account } from '@/data/accounts'

/** 계정 목록 로딩 상태. */
export type LoadState = { kind: 'loading' } | { kind: 'loaded' } | { kind: 'failed'; message: string }

/**
 * 콘솔 좌측 계정 목록의 상태 · 액션.
 *
 * 계정 조회, 닉네임 검색 (클라이언트 필터), 선택 / 모두 선택을 담당한다.
 * 선택된 id 는 우측 메시지 폼이 발송 대상으로 쓴다.
 *
 * @param supabase 관리자 세션을 가진 클라이언트.
 */
export function useAccountSelection(supabase: SupabaseClient) {
  const [loadState, setLoadState] = useState<LoadState>({ kind: 'loading' })
  const [accounts, setAccounts] = useState<Account[]>([])
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  /** 조회 성공 결과를 반영한다. 사라진 계정은 선택에서 뺀다. */
  const applyFetched = useCallback((fetched: Account[]) => {
    setAccounts(fetched)
    const validIds = new Set(fetched.map((a) => a.id))
    setSelectedIds((prev) => new Set([...prev].filter((id) => validIds.has(id))))
    setLoadState({ kind: 'loaded' })
  }, [])

  /** 조회 실패를 반영한다. */
  const applyFailure = useCallback((e: unknown) => {
    console.error('[Console] 계정 조회 실패', e)
    const message = e instanceof Error && e.message ? e.message : '계정 목록을 불러오지 못했어요.'
    setLoadState({ kind: 'failed', message })
  }, [])

  // 첫 진입 시 한 번 불러온다 (초기 상태가 이미 loading).
  useEffect(() => {
    fetchAccounts(supabase).then(applyFetched, applyFailure)
  }, [supabase, applyFetched, applyFailure])

  /** 실패 후 다시 불러온다. */
  const refresh = useCallback(() => {
    setLoadState({ kind: 'loading' })
    fetchAccounts(supabase).then(applyFetched, applyFailure)
  }, [supabase, applyFetched, applyFailure])

  /** 검색어 (대소문자 무시 · 닉네임 부분 일치) 로 거른 계정. 검색어가 비면 전체. */
  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (q === '') return accounts
    return accounts.filter((a) => a.nickname.toLowerCase().includes(q))
  }, [accounts, search])

  /** 거른 계정이 있고 모두 선택돼 있으면 `true`. */
  const allFilteredSelected =
    filteredAccounts.length > 0 && filteredAccounts.every((a) => selectedIds.has(a.id))

  /**
   * 계정 하나의 선택을 토글한다.
   *
   * @param id 토글할 계정 id.
   */
  const toggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  /** "모두 선택" — 검색으로 거른 계정 전체를 선택하거나, 이미 모두 선택돼 있으면 해제한다. */
  const toggleAllFiltered = useCallback(() => {
    if (filteredAccounts.length === 0) return
    const ids = filteredAccounts.map((a) => a.id)
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allFilteredSelected) ids.forEach((id) => next.delete(id))
      else ids.forEach((id) => next.add(id))
      return next
    })
  }, [filteredAccounts, allFilteredSelected])

  /** 선택을 모두 비운다 (발송 성공 후 폼 초기화용). */
  const clearSelection = useCallback(() => setSelectedIds(new Set()), [])

  return {
    loadState,
    search,
    setSearch,
    filteredAccounts,
    selectedIds,
    allFilteredSelected,
    toggle,
    toggleAllFiltered,
    clearSelection,
    refresh,
  }
}

export type AccountSelection = ReturnType<typeof useAccountSelection>
