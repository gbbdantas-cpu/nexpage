import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { MENU, useSection } from '../sections/sections'
import { Wordmark } from './Brand'
import { Icon } from './Icon'
import { Language } from './Language'

export function Header() {
  const { t } = useI18n()
  const here = useSection()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    // The menu only exists on narrow screens
    const wide = matchMedia('(min-width: 1180px)')
    const close = () => setOpen(false)
    addEventListener('keydown', key)
    addEventListener('pointerdown', outside)
    addEventListener('focusin', outside)
    wide.addEventListener('change', close)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', outside)
      removeEventListener('focusin', outside)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <header className="header" ref={header}>
      <a className="home" href="#home" aria-label="NexPage" onClick={() => setOpen(false)}><Wordmark /></a>
      <nav id="menu" className="nav" data-open={open || undefined} aria-label={t.ui.main}>
        <ul>
          {MENU.map((id) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={here === id ? 'true' : undefined} onClick={() => setOpen(false)}>{t.nav[id]}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="header-end">
        <Language />
        <a className="start" href="#contact">{t.hero.start}</a>
        <button ref={toggle} className="toggle" type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? t.ui.close : t.ui.open} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} size={24} />
        </button>
      </div>
    </header>
  )
}
