import { useState, type FormEvent } from 'react'
import { useAuth, type SignInFailure } from '@/auth/authContext'
import { AdminCheckbox } from '@/components/AdminCheckbox'
import { Spinner } from '@/components/Spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const NOT_ADMIN_MESSAGE = '관리자 권한이 없는 계정이에요.'

/** 로그인 실패 사유별 안내 문구. */
const FAILURE_MESSAGES: Record<SignInFailure, string> = {
  invalidCredentials: '이메일 또는 비밀번호가 올바르지 않아요.',
  notAdmin: NOT_ADMIN_MESSAGE,
  unknown: '세션이 발급되지 않았어요. 다시 시도해주세요.',
}

/**
 * 관리자 로그인 화면.
 *
 * 상단 브랜딩 바 · 가운데 420px 카드 (이메일 · 비밀번호 · 자동 로그인 · 로그인 버튼) 로 구성된다.
 * 실패 사유는 카드 하단에 빨간 글씨로만 보여준다. 로그인에 성공하면 인증 상태가 바뀌어 라우터가 콘솔로 보낸다.
 */
export function LoginPage() {
  const { state, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [signingIn, setSigningIn] = useState(false)
  const reason = state.phase === 'signedOut' ? state.reason : 'none'
  // 관리자 아님으로 자동 로그아웃된 경우 안내 문구를 띄운다 (진입 시 · 사유가 바뀔 때).
  const [errorMessage, setErrorMessage] = useState<string | null>(
    reason === 'notAdmin' ? NOT_ADMIN_MESSAGE : null,
  )
  const [prevReason, setPrevReason] = useState(reason)
  if (reason !== prevReason) {
    setPrevReason(reason)
    if (reason === 'notAdmin') setErrorMessage(NOT_ADMIN_MESSAGE)
  }

  const submitEnabled = email.trim() !== '' && password !== '' && !signingIn

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!submitEnabled) return
    setSigningIn(true)
    setErrorMessage(null)
    const result = await signIn(email, password, rememberMe)
    setSigningIn(false)
    if (!result.ok) setErrorMessage(FAILURE_MESSAGES[result.reason])
  }

  return (
    <div className="flex h-full flex-col bg-surface">
      <header className="border-b border-topbar-divider px-8 py-5">
        <span className="text-[15px] font-semibold text-login-text">현진이랑민교 · 관리자 콘솔</span>
      </header>
      <main className="flex flex-1 items-center justify-center p-4">
        <form
          onSubmit={submit}
          className="flex w-[420px] max-w-full flex-col gap-5 rounded-[20px] bg-surface px-8 pt-9 pb-8 shadow-[0_8px_32px_var(--color-card-shadow)]"
        >
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[22px] font-bold text-login-text">관리자 로그인</h1>
            <p className="text-[13px] text-login-subtle">허용된 계정만 접근할 수 있어요</p>
          </div>

          <LoginField
            id="email"
            label="이메일"
            type="email"
            autoComplete="username"
            placeholder="admin@linker.app"
            value={email}
            onChange={setEmail}
            disabled={signingIn}
          />
          <LoginField
            id="password"
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호"
            value={password}
            onChange={setPassword}
            disabled={signingIn}
          />

          <Label className="w-fit gap-2.5 text-[13px] font-medium text-login-label">
            <AdminCheckbox
              tone="login"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
              disabled={signingIn}
            />
            자동 로그인
          </Label>

          <Button
            type="submit"
            disabled={!submitEnabled}
            className="h-[46px] w-full rounded-[23px] bg-brand text-[15px] font-semibold text-on-brand hover:bg-brand disabled:bg-brand/40 disabled:opacity-100"
          >
            {signingIn ? <Spinner className="size-[18px] text-on-brand" /> : '로그인'}
          </Button>

          {errorMessage && <p className="text-[13px] text-error">{errorMessage}</p>}
        </form>
      </main>
    </div>
  )
}

/**
 * 라벨 + 회색 인풋 한 쌍.
 *
 * @param id 인풋 id (라벨 연결용).
 * @param label 인풋 위 라벨.
 * @param type 인풋 타입.
 * @param autoComplete 브라우저 자동완성 힌트.
 * @param placeholder 비었을 때 보이는 안내.
 * @param value 현재 값.
 * @param onChange 값이 바뀔 때 호출.
 * @param disabled 로그인 진행 중이면 `true`.
 */
function LoginField({
  id,
  label,
  type,
  autoComplete,
  placeholder,
  value,
  onChange,
  disabled,
}: {
  id: string
  label: string
  type: string
  autoComplete: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-[13px] font-medium text-login-label">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-[46px] rounded-[12px] border-0 bg-field px-3 text-[14px] text-login-text caret-brand placeholder:text-login-placeholder focus-visible:ring-2 focus-visible:ring-brand/30 md:text-[14px] disabled:bg-field"
      />
    </div>
  )
}
