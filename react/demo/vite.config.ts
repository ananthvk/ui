import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const src = (f: string) => fileURLToPath(new URL(`../src/${f}`, import.meta.url))
// One HTML file that works offline, with the open fonts inside it.
export default defineConfig({ plugins: [react(), viteSingleFile()], resolve: { alias: [{ find: '@ananthvk/ui/theme', replacement: src('theme.ts') }, { find: '@ananthvk/ui', replacement: src('index.ts') }] }, build: { chunkSizeWarningLimit: 6000 } })
