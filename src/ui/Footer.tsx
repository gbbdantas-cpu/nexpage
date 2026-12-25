import { site } from '../config/site'
import { useI18n } from '../i18n'
import { MENU } from '../sections/sections'
import { Logo } from './Logo'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="footer">
      <div className="wrap footer-rows">
        <a className="home" href="#home"><Logo /></a>
        <nav aria-label={t.ui.footer}>
          <ul>
            {[...MENU, 'contact' as const].map((id) => <li key={id}><a href={`#${id}`}><span className="line">{t.nav[id]}</span></a></li>)}
          </ul>
        </nav>
        <p>Copyright © 2026 NexPage</p>
        {site.email && <a className="footer-mail" href={`mailto:${site.email}`}><span className="line">{site.email}</span></a>}
      </div>
    </footer>
  )
}
