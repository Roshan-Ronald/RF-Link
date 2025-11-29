import { defineConfig } from 'vite'

// Load the ESM-only plugin dynamically to avoid require/ESM mismatch in some environments
export default async () => {
  const mod = await import('@vitejs/plugin-react')
  const react = mod && mod.default ? mod.default : mod
  return defineConfig({
    plugins: [react()]
  })
}