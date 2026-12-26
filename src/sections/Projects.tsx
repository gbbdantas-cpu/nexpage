import * as m from 'motion/react-m'
import { projects, type Project, type Text } from '../data/projects'
import { fill, useI18n } from '../i18n'
import { Icon } from '../ui/Icon'
import { EASE, Group, rise, Title } from '../ui/motion'

/** One finished website. Comes from src/data/projects.ts. */
function ProjectCard({ project: p }: { project: Project }) {
  const { t, lang } = useI18n()
  const text = (x: Text) => (typeof x === 'string' ? x : x[lang])
  return (
    <Group className="project">
      <m.div className="shot" variants={rise}>
        <img src={p.image} alt={fill(t.projects.shot, { name: p.name })} width={1600} height={1000} loading="lazy" decoding="async" />
      </m.div>
      <m.div className="project-text" variants={rise}>
        <h3>{p.name}</h3>
        <p className="category">{text(p.category)}</p>
        <p>{text(p.description)}</p>
        <p className="made-with">{p.technologies.join(', ')}</p>
        {p.url && (
          <a className="visit" href={p.id === 'jj-pizza-express' ? p.url + '?lang=' + lang : p.url} target="_blank" rel="noopener">
            <span className="line">{p.id === 'jj-pizza-express' ? { en: 'View demo', 'pt-BR': 'Ver demonstração', 'fr-CA': 'Voir la démo' }[lang] : t.projects.visit}</span><Icon name="out" size={18} /><span className="sr-only"> ({p.name}, {t.projects.newTab})</span>
          </a>
        )}
      </m.div>
    </Group>
  )
}

/** Shown until there is a first project: a pile of blank pages. The ones behind slide out as it comes into view. */
function Blank() {
  const { t } = useI18n()
  return (
    <Group className="pile" step={0.07}>
      <m.div className="blank" variants={rise}>
        <h3>{t.projects.empty}</h3>
        <p>{t.projects.emptyText}</p>
      </m.div>
      {[1, 2, 3, 4].map((i) => (
        <m.span
          key={i}
          className="sheet"
          aria-hidden="true"
          style={{ zIndex: -i, borderColor: `rgb(255 255 255 / ${0.18 - 0.035 * i})` }}
          variants={{
            hidden: { opacity: 0, x: 0, y: 0 },
            shown: { opacity: 1, x: `calc(var(--step) * ${i})`, y: `calc(var(--step) * ${-i})`, transition: { duration: 0.6, ease: EASE } },
          }}
        />
      ))}
    </Group>
  )
}

export function Projects() {
  const { t } = useI18n()
  return (
    <section id="projects" className="wrap section" aria-labelledby="projects-title">
      <Group><Title id="projects-title" text={t.projects.title} /></Group>
      {projects.length ? <div className="gallery">{projects.map((p) => <ProjectCard key={p.id} project={p} />)}</div> : <Blank />}
    </section>
  )
}

