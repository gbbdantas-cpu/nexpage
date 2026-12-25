import { useInView } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { useI18n } from '../i18n'
import { ServiceIcon } from '../ui/Icon'
import { EASE, Group, SEEN, Title } from '../ui/motion'

export const SERVICES = ['design', 'development', 'ecommerce', 'hosting'] as const
export type ServiceId = (typeof SERVICES)[number]

function Card({ id, turn }: { id: ServiceId; turn: number }) {
  const { t } = useI18n()
  const ref = useRef<HTMLLIElement>(null)
  const seen = useInView(ref, SEEN)
  return (
    <m.li ref={ref} className="card" initial={{ opacity: 0, y: 28 }} animate={seen ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.55, ease: EASE, delay: turn * 0.09 }}>
      <svg className="fold" viewBox="0 0 40 40" aria-hidden="true"><path className="cut" d="M0 0h40v40z" /><path d="M0 0v32a8 8 0 0 0 8 8h32z" /></svg>
      <ServiceIcon name={id} />
      <h3>{t.services.items[id].name}</h3>
      <p>{t.services.items[id].text}</p>
    </m.li>
  )
}

export function Services() {
  const { t } = useI18n()
  return (
    <section id="services" className="wrap section" aria-labelledby="services-title">
      <Group><Title id="services-title" text={t.services.title} /></Group>
      <ul className="cards">{SERVICES.map((id, i) => <Card key={id} id={id} turn={i} />)}</ul>
    </section>
  )
}
