import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the project from /subsentry/, local dev from /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/subsentry/' : '/',
  plugins: [react()],
}))
