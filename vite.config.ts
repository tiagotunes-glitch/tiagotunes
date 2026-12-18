import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { API_BASE_PATH, API_ORIGIN, LOCAL_PREFIX } from './proxy.ts'

const proxy = {
  [LOCAL_PREFIX]: {
    target: API_ORIGIN,
    changeOrigin: true,
    rewrite: (p: string) => p.replace(LOCAL_PREFIX, API_BASE_PATH),
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
})
