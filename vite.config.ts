import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 프로젝트 사이트 경로 (https://hyunjine.github.io/linker-admin/).
  base: '/linker-admin/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  // send-announcement Edge Function 의 CORS 허용 Origin 이 localhost:3000 · 8080 뿐이라
  // 로컬 서버 포트를 3000 으로 고정한다 (다른 포트면 발송 요청이 CORS 로 막힘).
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
})
