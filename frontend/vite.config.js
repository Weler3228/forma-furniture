import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'forma-social-preview',
      apply: 'build',
      transformIndexHtml(html) {
        // Link previews may read the original HTML without running React.
        if (!productionDomain) return html
        const origin = new URL('https://' + productionDomain).origin
        return html.replace('content="/images/room.jpg"', `content="${origin}/images/room.jpg"`)
      },
    },
  ],
})
