import { site } from '../config/site'
import { useI18n } from '../i18n'
import { MENU } from '../sections/sections'
import { Wordmark } from './Brand'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="footer">
      <div className="footer-line">
        <nav aria-label={t.ui.footer}>
          <ul>
            {MENU.map((id) => <li key={id}><a href={`#${id}`}>{t.nav[id]}</a></li>)}
          </ul>
        </nav>
        {site.email && <a className="footer-mail" href={`mailto:${site.email}`}>{site.email}</a>}
        <p>© 2026 NexPage. {t.footer.rights}</p>
      </div>
      <Wordmark className="footer-mark" />
    </footer>
  )
}
