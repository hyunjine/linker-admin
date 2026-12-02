# linker-admin

현진이랑민교 관리자 콘솔 (푸시 발송) 웹 앱. Vite + React + TypeScript · shadcn/ui · supabase-js.

## 로컬 실행

```sh
cp .env.example .env.local   # 값 채우기 (service role key 금지)
npm install
npm run dev                  # http://localhost:3000
```

- 포트는 3000 고정. `send-announcement` Edge Function 의 CORS 허용 Origin 이 `localhost:3000` · `8080` 뿐이다.
- `npm run build` · `npm run lint` · `npm run typecheck`

## 서버

Supabase 스키마 · RPC (`admin_list_accounts`) · Edge Function (`send-announcement`) 은 linker-iOS 레포에서 관리한다.

## 배포

`main` 에 push 되면 `.github/workflows/deploy-pages.yml` 이 빌드해서 https://hyunjine.github.io/linker-admin/ 에 올린다.
레포 시크릿 `ADMIN_WEB_SUPABASE_URL` · `ADMIN_WEB_SUPABASE_ANON_KEY` · `ADMIN_WEB_ADMIN_UIDS` 가 필요하다.
