import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  if (command === 'build' && !env.VITE_CONTACT_EMAIL && !env.VITE_FORM_ENDPOINT) {
    console.warn(
      '\n[nexpage] Neither VITE_FORM_ENDPOINT nor VITE_CONTACT_EMAIL is set, so the contact form cannot send anything. See README, "Contact form".\n',
    )
  }
  return {
    // Relative base: the same build works at user.github.io/repo/, user.github.io/ and a custom domain.
    base: './',
    plugins: [
      react(),
      {
        name: 'nexpage-metadata',
        // Social networks only accept absolute image addresses, so the tag is complete when VITE_SITE_URL is known
        transformIndexHtml: () => {
          const site = env.VITE_SITE_URL ? env.VITE_SITE_URL.replace(/\/?$/, '/') : ''
          const meta = (property: string, content: string) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' as const })
          return [
            meta('og:image', `${site || './'}og.jpg`),
            meta('og:image:width', '1200'),
            meta('og:image:height', '630'),
            meta('og:image:alt', 'NexPage. We design. We develop.'),
            ...(site
              ? [
                  meta('og:url', site),
                  { tag: 'link', attrs: { rel: 'canonical', href: site }, injectTo: 'head' as const },
                  ...[['x-default', ''], ['en', ''], ['pt-BR', '?lang=pt-BR'], ['fr-CA', '?lang=fr-CA']].map(([hreflang, query]) => ({
                    tag: 'link', attrs: { rel: 'alternate', hreflang, href: site + query }, injectTo: 'head' as const,
                  })),
                  {
                    tag: 'script',
                    attrs: { type: 'application/ld+json' },
                    children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'NexPage', url: site, logo: `${site}apple-touch-icon.png` }),
                    injectTo: 'head' as const,
                  },
                ]
              : []),
          ]
        },
      },
    ],
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
      // Publishes the licence texts of the bundled libraries next to the site
      license: { fileName: 'licenses/libraries.md' },
    },
  }
})
