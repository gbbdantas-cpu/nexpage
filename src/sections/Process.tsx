import type { CSSProperties } from 'react'
import { useI18n } from '../i18n'

/** Six steps drawn as a staircase. */
export function Process() {
  const { t } = useI18n()
  return (
    <section id="process" className="process" aria-labelledby="process-title">
      <div className="process-head">
        <h2 id="process-title">{t.process.title}</h2>
        <p>{t.process.text}</p>
      </div>
      <ol className="stairs">
        {t.process.steps.map((s, i) => (
          <li key={s.name} style={{ '--step': i, '--below': 5 - i } as CSSProperties}>
            <span className="number" aria-hidden="true">0{i + 1}</span>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
