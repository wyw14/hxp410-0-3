import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 41003,
    proxy: {
      '/api': {
        target: 'http://localhost:41103',
        changeOrigin: true
      }
    }
  }
})

