/**
 * 브라우저 저장소 종류.
 *
 * `local` 은 브라우저를 닫아도 남는 `localStorage` (자동 로그인 ON),
 * `session` 은 탭을 닫으면 사라지는 `sessionStorage` (자동 로그인 OFF).
 */
export type BrowserStorageKind = 'local' | 'session'

/** supabase-js 가 세션을 저장할 때 쓰는 키. 기존 adminWeb 과 같은 이름을 쓴다. */
export const SESSION_STORAGE_KEY = 'linker.adminweb.supabase.session'

let activeKind: BrowserStorageKind = 'local'

/**
 * 종류에 맞는 Web Storage 를 돌려준다.
 *
 * @param kind 꺼낼 저장소 종류.
 */
function storageOf(kind: BrowserStorageKind): Storage {
  return kind === 'local' ? window.localStorage : window.sessionStorage
}

/**
 * 반대편 저장소 종류.
 *
 * @param kind 기준 저장소 종류.
 */
function otherOf(kind: BrowserStorageKind): BrowserStorageKind {
  return kind === 'local' ? 'session' : 'local'
}

/**
 * `localStorage` ↔ `sessionStorage` 를 오가는 supabase-js 용 저장소 어댑터.
 *
 * - 읽기는 `localStorage` → `sessionStorage` 순으로 찾고, 찾은 쪽을 활성 저장소로 삼는다.
 * - 쓰기는 활성 저장소에만 하고 반대편은 지워서, 세션 흔적이 한 곳에만 남게 한다.
 * - 삭제는 양쪽 모두에서 지운다.
 */
export const browserSessionStorage = {
  getItem(key: string): string | null {
    for (const kind of ['local', 'session'] as const) {
      const value = storageOf(kind).getItem(key)
      if (value) {
        activeKind = kind
        return value
      }
    }
    return null
  },
  setItem(key: string, value: string): void {
    storageOf(activeKind).setItem(key, value)
    storageOf(otherOf(activeKind)).removeItem(key)
  },
  removeItem(key: string): void {
    window.localStorage.removeItem(key)
    window.sessionStorage.removeItem(key)
  },
}

/**
 * 이후 세션을 저장할 저장소를 정한다. 로그인 직전에 자동 로그인 체크 상태로 호출한다.
 *
 * @param kind 앞으로 세션을 쓸 저장소 종류.
 */
export function setActiveStorage(kind: BrowserStorageKind): void {
  activeKind = kind
}
