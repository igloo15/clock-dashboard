import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // File events can be missed when the project lives on a mounted Windows drive (for example, /mnt/d in WSL).
    watch: {
      usePolling: true,
    },
  },
})
