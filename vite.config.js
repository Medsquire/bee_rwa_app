import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  envPrefix: ['VITE_', 'web_apis', 'rest_apis'],
  server: {
    host: true,
    port: 3001,
    open: false
  }
})
