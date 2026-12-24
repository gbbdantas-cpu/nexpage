import { projects } from '../data/projects'
import { useI18n } from '../i18n'
import { ProjectSpread } from './ProjectSpread'

/** Work is shown as open spreads: a picture page beside a text page. Until there is some, an empty layout holds the place. */
export function Work() {
  const { t } = useI18n()
  const empty = projects.length === 0
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className={empty ? 'spread opening' : 'work-head'}>
        <div className="page">
          <h2 id="work-title">{t.work.title}</h2>
          {empty && (
            <div className="layout">
              <svg className="picture-box" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                <path d="M0 0H100V100H0ZL100 100M100 0 0 100" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          )}
        </div>
        {empty && (
          <div className="page statement">
            <p>{t.work.empty}</p>
            <p>{t.work.emptyText}</p>
          </div>
        )}
      </div>
      {projects.map((p) => <ProjectSpread key={p.id} project={p} />)}
    </section>
  )
}
