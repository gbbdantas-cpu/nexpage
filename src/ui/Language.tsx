import { LANGS, useI18n } from '../i18n'

export function Language() {
  const { lang, setLang, t } = useI18n()
  return (
    <div className="language" role="group" aria-label={t.ui.language}>
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} title={l.name} aria-label={`${l.short}, ${l.name}`} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>
          <span className="line">{l.short}</span>
        </button>
      ))}
    </div>
  )
}
