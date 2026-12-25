import { stagger, useInView, type Variants } from 'motion/react'
import * as m from 'motion/react-m'
import { Fragment, useRef, type ReactNode } from 'react'

export const EASE = [0.16, 1, 0.3, 1] as const
/** Counts as seen once it is a little above the bottom edge of the screen, and stays shown afterwards. */
export const SEEN = { once: true, margin: '0px 0px -12% 0px' } as const

/** Fades in while moving up a little. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}
const word: Variants = {
  hidden: { y: '115%' },
  shown: { y: '0%', transition: { duration: 0.6, ease: EASE } },
}
/** Starts its children one after the other. */
export const inTurn = (step: number, startDelay = 0): Variants => ({
  shown: { transition: { delayChildren: stagger(step, { startDelay }) } },
})

/** Each word comes up from behind the line it stands on. Screen readers get the sentence in one piece, from the aria-label of the heading. */
export function Words({ text }: { text: string }) {
  return text.split(' ').map((w, i) => (
    <Fragment key={`${i} ${w}`}>
      {i > 0 && ' '}
      <span className="word" aria-hidden="true"><m.span variants={word}>{w}</m.span></span>
    </Fragment>
  ))
}

/**
 * Shows the "hidden" and "shown" states above, in turn, the first time it is seen.
 * The state is passed down as a prop (not whileInView) so that text added later, by a change of language, is shown too.
 */
export function Group({ className, step = 0.08, children }: { className?: string; step?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, SEEN)
  return (
    <m.div ref={ref} className={className} initial="hidden" animate={seen ? 'shown' : 'hidden'} variants={inTurn(step)}>
      {children}
    </m.div>
  )
}

/** Section title, inside a Group. */
export function Title({ id, text }: { id: string; text: string }) {
  return <m.h2 id={id} aria-label={text} variants={inTurn(0.045)}><Words text={text} /></m.h2>
}
