import { useInView } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef, type CSSProperties } from 'react'
import { useI18n } from '../i18n'
import { Group, rise, SEEN, Title } from '../ui/motion'

const HALF = 16

/** The logo, drawn slowly: every position of a page as it is turned from the left edge to the right one. */
function TurningPage() {
  const ref = useRef<SVGSVGElement>(null)
  const seen = useInView(ref, { ...SEEN, amount: 0.35 })
  return (
    <svg ref={ref} className="turning-page" data-seen={seen || undefined} viewBox="-1 -1 402 402" aria-hidden="true">
      {Array.from({ length: 2 * HALF + 1 }, (_, i) => {
        const turned = i / HALF
        const edge = i % HALF === 0
        const d = turned <= 1 ? `M0 0L${400 * turned} 400` : `M${400 * (turned - 1)} 0L400 400`
        return <path key={i} d={d} style={{ '--i': i, '--o': edge ? 1 : 0.14 + 0.34 * (1 - Math.abs(turned - 1)), strokeWidth: edge ? 1.75 : 1 } as CSSProperties} />
      })}
    </svg>
  )
}

export function About() {
  const { t } = useI18n()
  return (
    <section id="about" className="wrap section about" aria-labelledby="about-title">
      <Group className="about-text">
        <Title id="about-title" text={t.about.title} />
        <m.p className="lead" variants={rise}>{t.about.lead}</m.p>
        <m.p variants={rise}>{t.about.text}</m.p>
      </Group>
      <TurningPage />
    </section>
  )
}
