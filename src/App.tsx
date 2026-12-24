import { useState } from 'react'
import { useI18n } from './i18n'
import { Contact, type Service } from './sections/Contact'
import { Expertise } from './sections/Expertise'
import { Hero } from './sections/Hero'
import { Process } from './sections/Process'
import { Studio } from './sections/Studio'
import { Work } from './sections/Work'
import { Footer } from './ui/Footer'
import { Header } from './ui/Header'

export function App() {
  const { t } = useI18n()
  const [service, setService] = useState<Service>('')
  return (
    <>
      <a className="skip" href="#content">{t.ui.skip}</a>
      <Header />
      <main id="content" tabIndex={-1}>
        <Hero />
        <Expertise onChoose={setService} />
        <Work />
        <Process />
        <Studio />
        <Contact service={service} setService={setService} />
      </main>
      <Footer />
    </>
  )
}
