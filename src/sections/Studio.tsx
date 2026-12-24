import large from '../assets/images/studio.webp'
import small from '../assets/images/studio-small.webp'
import { useI18n } from '../i18n'

export function Studio() {
  const { t } = useI18n()
  return (
    <section id="studio" className="studio" aria-labelledby="studio-title">
      <h2 id="studio-title">
        <span>{t.studio.title[0]}</span> <span>{t.studio.title[1]}</span>
      </h2>
      <img src={large} srcSet={`${small} 1000w, ${large} 2000w`} sizes="100vw" width={2000} height={900} alt="" fetchPriority="low" decoding="async" />
      <div className="studio-text">
        <p>{t.studio.text}</p>
        <dl>
          {t.studio.focus.map((f) => (
            <div key={f.name}>
              <dt>{f.name}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
