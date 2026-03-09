// https://nuxt.com/docs/api/configuration/nuxt-config
import { pathToFileURL } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/google-fonts', '@nuxtjs/tailwindcss'],
  googleFonts: {
    families: {
      Inter: [400, 500, 600, 700],
      Roboto: [400, 500, 700],
      Outfit: [300, 400, 500, 600, 700],
    }
  },
  nitro: {
    externals: {
      external: ['xlsx', 'pdf-parse']
    },
    rollupConfig: {
      plugins: [
        {
          name: 'fix-xlsx-windows-path',
          resolveId(source: string) {
            // Only fix Windows paths for xlsx/cpexcel to avoid breaking Nitro internals
            if ((/^[A-Za-z]:[\\\/]/.test(source)) && /node_modules[\\\/]xlsx/i.test(source)) {
              return { id: pathToFileURL(source).href, external: true }
            }
            return null
          }
        }
      ]
    }
  }
})