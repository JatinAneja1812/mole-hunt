import { defineConfig } from 'vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vite.dev/config/
export default defineConfig({
  base: '/mole-hunt/',
  devtools: false,
  server: {
    host: true,
    // keep your existing https/plugin settings here
  },
    plugins: [basicSsl()],
})
