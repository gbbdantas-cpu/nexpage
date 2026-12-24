import { useI18n, type Dict } from '../i18n'
import { Icon, type IconName } from '../ui/Icon'

export type ServiceId = keyof Dict['expertise']['items']
export const SERVICES: [ServiceId, IconName][] = [
  ['development', 'code'],
  ['design', 'layers'],
  ['ecommerce', 'bag'],
  ['landing', 'page'],
  ['hosting', 'server'],
  ['solutions', 'add'],
]

/** Each row leads to the form with its service already chosen. */
export function Expertise({ onChoose }: { onChoose: (id: ServiceId) => void }) {
  const { t } = useI18n()
  return (
    <section id="expertise" className="expertise" aria-labelledby="expertise-title">
      <div className="expertise-head">
        <h2 id="expertise-title">{t.expertise.title}</h2>
        <p>{t.expertise.text}</p>
      </div>
      <ol className="rows">
        {SERVICES.map(([id, icon], i) => {
          const s = t.expertise.items[id]
          return (
            <li key={id}>
              <span className="number" aria-hidden="true">0{i + 1}</span>
              <Icon name={icon} size={24} />
              <h3 id={`service-${id}`}>{s.name}</h3>
              <p>{s.text}</p>
              <a href="#contact" aria-describedby={`service-${id}`} onClick={() => onChoose(id)}>{s.link}<Icon name="arrow" /></a>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
