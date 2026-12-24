import type { Project, Text } from '../data/projects'
import { fill, useI18n } from '../i18n'
import { Icon } from '../ui/Icon'

/** One project as an open spread. The picture changes sides from one project to the next. */
export function ProjectSpread({ project: p }: { project: Project }) {
  const { t, lang } = useI18n()
  const read = (x: Text) => (typeof x === 'string' ? x : x[lang])
  return (
    <article className="spread project" aria-labelledby={`project-${p.id}`}>
      <img src={p.image} alt={fill(t.work.shot, { name: p.name })} width={1600} height={1200} loading="lazy" decoding="async" />
      <div className="page">
        <h3 id={`project-${p.id}`}>{p.name}</h3>
        <p className="category">{read(p.category)}</p>
        <p>{read(p.description)}</p>
        <ul className="technologies" aria-label={t.work.technologies}>
          {p.technologies.map((x) => <li key={x}>{x}</li>)}
        </ul>
        {p.details && p.details.length > 0 && (
          <details>
            <summary>{t.work.details}<Icon name="down" size={18} /></summary>
            {p.details.map((x, i) => <p key={i}>{read(x)}</p>)}
          </details>
        )}
        {p.url && (
          <a className="button" href={p.url} target="_blank" rel="noopener" aria-describedby={`project-${p.id}`}>
            {t.work.visit}<span className="sr-only"> ({t.work.newTab})</span><Icon name="external" />
          </a>
        )}
      </div>
    </article>
  )
}
