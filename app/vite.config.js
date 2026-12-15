import {defineConfig} from 'vite'

export default defineConfig(({mode}) => ({
  base: mode === 'pages' ? '/lagerkoller/' : '/',
  esbuild: {jsx: 'automatic'},
  build: {chunkSizeWarningLimit: 850}
}))
