import large from '../assets/images/hero.webp'
import small from '../assets/images/hero-small.webp'
import { useI18n } from '../i18n'
import { Icon } from '../ui/Icon'

export function Hero() {
  const { t } = useI18n()
  return (
    <section id="home" className="hero" aria-labelledby="home-title">
      <div className="hero-text">
        <p className="hero-label">{t.hero.label}</p>
        <h1 id="home-title">{t.hero.title}</h1>
        <div className="hero-foot">
          <p>{t.hero.text}</p>
          <div className="buttons">
            <a className="button" href="#expertise">{t.hero.explore}</a>
            <a className="button white" href="#contact">{t.hero.start}<Icon name="arrow" /></a>
          </div>
        </div>
      </div>
      <img className="hero-picture" src={large} srcSet={`${small} 700w, ${large} 1400w`} sizes="(max-width: 999px) 100vw, 42vw" width={1400} height={1720} alt="" fetchPriority="high" />
    </section>
  )
}
