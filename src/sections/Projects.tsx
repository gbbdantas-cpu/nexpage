import { useRef, useState } from 'react'
import * as m from 'motion/react-m'
import { projects } from '../data/projects'
import { useI18n } from '../i18n'
import { Icon } from '../ui/Icon'
import { EASE, Group, rise, Title } from '../ui/motion'

export function Projects() {
  const { t, lang } = useI18n()
  const [index, select] = useState(0)
  const [direction, setDirection] = useState(1)
  const start = useRef<[number, number] | null>(null)
  const count = projects.length
  const project = projects[index]
  const labels = {
    en: ['Previous project', 'Next project'],
    'pt-BR': ['Projeto anterior', 'Próximo projeto'],
    'fr-CA': ['Projet précédent', 'Projet suivant'],
  }[lang]
  function move(delta: number) {
    if (count < 2) return
    setDirection(delta)
    select(i => (i + delta + count) % count)
  }
  return (
    <section id="projects" className="wrap section" aria-labelledby="projects-title">
      <Group><Title id="projects-title" text={t.projects.title} /></Group>
      <Group className="pile" step={0.07}>
        <m.div className="blank showcase" variants={rise}
          onKeyDown={e => {
            if (e.key === 'ArrowLeft') move(-1)
            if (e.key === 'ArrowRight') move(1)
          }}
          onTouchStart={e => { start.current = [e.touches[0].clientX, e.touches[0].clientY] }}
          onTouchEnd={e => {
            if (!start.current) return
            const dx = e.changedTouches[0].clientX - start.current[0]
            const dy = e.changedTouches[0].clientY - start.current[1]
            start.current = null
            if (Math.abs(dx) > Math.max(48, Math.abs(dy)*1.4)) move(dx < 0 ? 1 : -1)
          }}>
          {[-1,1].map((d,i) => <button key={d} type="button" disabled={count < 2}
            className={i ? 'switch-site right' : 'switch-site left'} aria-label={labels[i]} onClick={() => move(d)}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d={i ? 'M4 12h16m-7-7 7 7-7 7' : 'M20 12H4m7-7-7 7 7 7'} />
            </svg>
          </button>)}
          <div aria-live="polite" aria-atomic="true">
            <div key={project?.id} className={direction > 0 ? 'slide-site' : 'slide-site reverse'}>
              {project?.image && <a className="site-cover" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={project.name + ' — ' + t.projects.visit}>
                <img src={project.image} alt={project.name} width="1280" height="800" loading="lazy" />
              </a>}
              <div className="site-title">
              <h3>{project?.name ?? t.projects.empty}</h3>
              {project?.url ? <a className="visit" href={project.url} target="_blank" rel="noopener noreferrer">
                <span className="line">{t.projects.visit}</span><Icon name="out" size={18} />
                <span className="sr-only"> ({project.name}, {t.projects.newTab})</span>
              </a> : <p>{project ? project.name : t.projects.emptyText}</p>}
              </div>
            </div>
          </div>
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
    </section>
  )
}

