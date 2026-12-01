import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// O front chama "/api/..." e o Vite repassa ao backend (evita problemas de CORS).
// Se o seu backend usa outra porta, troque o "target".
const proxy = {
  '/api': { target: 'http://localhost:8080', changeOrigin: true },
}

export default defineConfig({
  plugins: [react()],
  base: './',
  server: { proxy },
  preview: { proxy },
})
