import { useInView } from 'motion/react'
import * as m from 'motion/react-m'
import { Fragment, useRef, type CSSProperties } from 'react'
import { useI18n } from '../i18n'
import { inTurn, rise, Words } from '../ui/motion'

/** One page seen from its edge, drawn from the spine at 0,0. Every page of the book is this line, scaled towards the spine. */
const PAGE = 'M0 0C20 -560 190 -1010 1000 -900'
const PAGES = 15

/** An open book in cross-section. Three pages at a time are being turned; the rest lie still. */
function Book() {
  const ref = useRef<SVGSVGElement>(null)
  const seen = useInView(ref)
  return (
    <svg ref={ref} className="book" data-paused={!seen || undefined} viewBox="0 0 2000 1160" preserveAspectRatio="none" aria-hidden="true">
      <g transform="translate(1000 1160)">
        {[1, -1].map((side) =>
          Array.from({ length: PAGES }, (_, i) => {
            const y = (i + 1) / PAGES
            return <path key={`${side} ${i}`} className="lying" d={PAGE} style={{ '--x': side, '--y': y, '--i': PAGES - i, strokeOpacity: 0.05 + 0.2 * y } as CSSProperties} />
          }),
        )}
        <g className="turning">
          {[0, 1, 2].map((k) => <path key={k} d={PAGE} style={{ '--k': k } as CSSProperties} />)}
        </g>
      </g>
    </svg>
  )
}

export function Hero() {
  const { t } = useI18n()
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <Book />
      <m.div className="wrap hero-text" initial="hidden" animate="shown" variants={inTurn(0.1, 0.1)}>
        <m.p className="label" variants={rise}>{t.hero.label}</m.p>
        <m.h1 id="hero-title" aria-label={t.hero.title.join(' ')} variants={inTurn(0.07)}>
          {t.hero.title.map((s, i) => (
            <Fragment key={i}>{i > 0 && ' '}<span className="sentence"><Words text={s} /></span></Fragment>
          ))}
        </m.h1>
        <m.p className="hero-lead" variants={rise}>{t.hero.text}</m.p>
        <m.div className="actions" variants={rise}>
          <a className="button" href="#projects">{t.hero.projects}</a>
          <a className="button solid" href="#contact">{t.hero.contact}</a>
        </m.div>
      </m.div>
    </section>
  )
}
