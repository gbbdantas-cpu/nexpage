import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { useLayoutEffect } from 'react'
import { useI18n } from './i18n'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { Services } from './sections/Services'
import { Footer } from './ui/Footer'
import { Header } from './ui/Header'

export function App() {
  const { t } = useI18n()
  // An address such as /#services: the browser looks for the section before it has been drawn.
  // After a reload or a step back it returns to the reading position by itself.
  useLayoutEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (visit?.type === 'navigate') document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    // "user": people who ask their device for less motion get fades only
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <a className="skip" href="#content">{t.ui.skip}</a>
        <Header />
        <main id="content" tabIndex={-1}>
          <Hero />
          <About />
          <Services />
          <Projects />
          <Contact />
        </main>
        <Footer />
      </LazyMotion>
    </MotionConfig>
  )
}
