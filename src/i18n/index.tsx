import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { en, type Dict } from './en'
import { frCA } from './fr-CA'
import { ptBR } from './pt-BR'

export const LANGS = [
  { code: 'en', name: 'English', short: 'EN', dict: en },
  { code: 'pt-BR', name: 'Português', short: 'PT', dict: ptBR },
  { code: 'fr-CA', name: 'Français', short: 'FR', dict: frCA },
] as const
export type Lang = (typeof LANGS)[number]['code']
export type { Dict }

const KEY = 'nexpage:lang'
const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v)

function initial(): Lang {
  const q = new URLSearchParams(location.search).get('lang')
  if (isLang(q)) return q
  try {
    const saved = localStorage.getItem(KEY)
    if (isLang(saved)) return saved
  } catch {
    /* storage can be blocked; English is the default */
  }
  return 'en'
}

const Ctx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({ lang: 'en', t: en, setLang: () => {} })

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(initial)
  const t = LANGS.find((l) => l.code === lang)!.dict as Dict
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
    // Each language has its own address for search engines. The tags are written in vite.config.ts.
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = document.querySelector<HTMLLinkElement>(`link[hreflang="${lang}"]`)!.href
  }, [lang, t])
  const value = useMemo(
    () => ({
      lang,
      t,
      setLang: (l: Lang) => {
        set(l)
        // An address such as ?lang=pt-BR follows the choice, or a reload would undo it
        const url = new URL(location.href)
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', l)
          history.replaceState(history.state, '', url)
        }
        try {
          localStorage.setItem(KEY, l)
        } catch {
          /* the choice still applies to this visit */
        }
      },
    }),
    [lang, t],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useI18n = () => useContext(Ctx)
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
