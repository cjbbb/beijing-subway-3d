import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const entry = '南邵站实景漫游.html'
export default defineConfig({
  root: 'src/real',
  optimizeDeps: { entries: [entry] },
  server: { port: 5174, strictPort: true, open: '/' + entry },
  preview: { port: 4174, strictPort: true, open: '/' + entry },
  plugins: [viteSingleFile()],
  build: {
    target: 'esnext',
    outDir: '../../dist-real',
    emptyOutDir: false,
    rollupOptions: { input: 'src/real/' + entry },
  },
})
