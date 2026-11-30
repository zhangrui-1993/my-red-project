import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 整站挂在 /ancient-soul-test 路由下：静态资源按根路径发布，
// 若需要部署到子目录，把 base 改成 '/ancient-soul-test/' 即可（头像路径会自动跟随）。
export default defineConfig({
  base: '/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5178,
  },
})
