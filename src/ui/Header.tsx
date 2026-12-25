import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { MENU, useSection } from '../sections/sections'
import { Language } from './Language'
import { Logo } from './Logo'
import { EASE, inTurn, rise } from './motion'

export function Header() {
  const { t } = useI18n()
  const here = useSection()
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const check = () => setScrolled(scrollY > 8)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])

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
    // The menu only exists on narrow screens. Same width as in the stylesheet.
    const wide = matchMedia('(min-width: 860px)')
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

  const folded = still ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }
  const unfolded = still ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }

  return (
    <header className="header" ref={header} data-line={scrolled || open || undefined}>
      <div className="wrap header-row">
        <a className="home" href="#home" onClick={() => setOpen(false)}><Logo /></a>
        <nav className="nav" aria-label={t.ui.main}>
          <ul>
            {MENU.map((id) => (
              <li key={id}><a href={`#${id}`} aria-current={here === id ? 'true' : undefined}><span className="line">{t.nav[id]}</span></a></li>
            ))}
          </ul>
        </nav>
        <div className="header-end">
          <Language />
          <a className="button small" href="#contact">{t.nav.contact}</a>
          <button ref={toggle} className="toggle" type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? t.ui.close : t.ui.open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && <m.div key="shade" className="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onPointerDown={() => setOpen(false)} />}
        {open && (
          <m.nav
            key="menu"
            id="menu"
            className="menu"
            aria-label={t.ui.main}
            initial={folded}
            animate={{ ...unfolded, transition: { duration: 0.4, ease: EASE } }}
            exit={{ ...folded, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
          >
            <m.ul className="wrap" initial="hidden" animate="shown" variants={inTurn(0.045, 0.06)}>
              {[...MENU, 'contact' as const].map((id) => (
                <m.li key={id} variants={rise}><a href={`#${id}`} aria-current={here === id ? 'true' : undefined} onClick={() => setOpen(false)}>{t.nav[id]}</a></m.li>
              ))}
            </m.ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
