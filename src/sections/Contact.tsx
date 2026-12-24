import { useRef, useState, type FormEvent } from 'react'
import { formMode, site } from '../config/site'
import { fill, useI18n } from '../i18n'
import { Icon, type IconName } from '../ui/Icon'
import { SERVICES, type ServiceId } from './Expertise'

export type Service = ServiceId | 'other' | ''
type Text = 'name' | 'email' | 'company' | 'message'
type Required = 'name' | 'email' | 'service' | 'message'
type Status = 'idle' | 'sending' | 'sent' | 'opened' | 'failed' | 'busy' | 'rejected' | 'unconnected' | 'copied' | 'copyFailed'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const REQUIRED: Required[] = ['name', 'email', 'service', 'message']
const EMPTY: Record<Text, string> = { name: '', email: '', company: '', message: '' }
const LOOK: Partial<Record<Status, [IconName, string]>> = { sent: ['check', 'good'], copied: ['check', 'good'], opened: ['mail', ''] }

/** Which fields the form service refused. Formspree answers { errors: [{ field, message, code }] }. */
async function refused(res: Response): Promise<Required[]> {
  const body = (await res.json().catch(() => null)) as { errors?: { field?: string }[] } | null
  return REQUIRED.filter((k) => body?.errors?.some?.((e) => e.field === k))
}

export function Contact({ service, setService }: { service: Service; setService: (s: Service) => void }) {
  const { t, lang } = useI18n()
  const c = t.contact
  const form = useRef<HTMLFormElement>(null)
  const trap = useRef<HTMLInputElement>(null)
  // A second press can arrive before the button is drawn as disabled, so the lock cannot live in state
  const sending = useRef(false)
  const [v, setV] = useState(EMPTY)
  const [bad, setBad] = useState<Partial<Record<Required, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [answerTo, setAnswerTo] = useState('')

  const all = { ...v, service }
  const serviceName = service === '' ? '' : service === 'other' ? c.other : t.expertise.items[service].name
  const wrong = (k: Required, x: string) => (k === 'email' ? !EMAIL.test(x.trim()) : !x.trim())

  const change = (k: Text | 'service') => (e: { target: { value: string } }) => {
    const x = e.target.value
    if (k === 'service') setService(x as Service)
    else setV({ ...v, [k]: x })
    // A marked field clears as soon as it is right
    if (k !== 'company' && bad[k] && !wrong(k, x)) setBad({ ...bad, [k]: false })
    if (status !== 'sending') setStatus('idle')
  }
  const mark = (fields: Required[]) => {
    setBad(Object.fromEntries(fields.map((k) => [k, true])))
    if (fields[0]) form.current?.querySelector<HTMLElement>(`[name="${fields[0]}"]`)?.focus()
  }
  const valid = () => {
    const missing = REQUIRED.filter((k) => wrong(k, all[k]))
    mark(missing)
    return missing.length === 0
  }

  const subject = fill(c.subject, { service: serviceName })
  const text = () =>
    [[c.name, v.name], [c.email, v.email], [c.company, v.company], [c.service, serviceName]]
      .filter(([, x]) => x.trim())
      .map(([k, x]) => `${k}: ${x.trim()}`)
      .join('\n') + `\n\n${v.message.trim()}\n`

  const copy = async () => {
    if (!valid()) return
    try {
      await navigator.clipboard.writeText(text())
      setStatus('copied')
    } catch {
      setStatus('copyFailed')
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending.current || !valid()) return
    if (formMode === 'none') return setStatus('unconnected')
    if (formMode === 'mail') {
      // Hands the text to the visitor's own email app. This page cannot know whether it was sent, so it never says so.
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text().replace(/\n/g, '\r\n'))}`
      return setStatus('opened')
    }
    // Only an automatic form filler finds this field. Nothing is sent, and nothing is claimed.
    if (trap.current?.value) return setStatus('failed')

    sending.current = true
    setStatus('sending')
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), 15000)
    try {
      const res = await fetch(site.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: v.name.trim(), email: v.email.trim(), company: v.company.trim(), service: serviceName, message: v.message.trim(), language: lang, subject }),
        signal: stop.signal,
      })
      if (res.ok) {
        setAnswerTo(v.email.trim())
        setV(EMPTY)
        setService('')
        setStatus('sent')
      } else if (res.status === 429) setStatus('busy')
      else {
        const fields = await refused(res)
        mark(fields)
        setStatus(fields.length ? 'rejected' : 'failed')
      }
    } catch {
      setStatus('failed')
    } finally {
      clearTimeout(timer)
      sending.current = false
    }
  }

  const field = (k: Text) => ({ id: `f-${k}`, name: k, value: v[k], onChange: change(k), placeholder: c.hints[k] })
  const need = (k: Required) => ({ 'aria-required': true, 'aria-invalid': !!bad[k], 'aria-describedby': bad[k] ? `e-${k}` : undefined })
  const error = (k: Required) => bad[k] && <p className="error" id={`e-${k}`}>{c.errors[k]}</p>
  const note = status === 'idle' || status === 'sending' ? '' : fill(c.status[status], { email: answerTo })
  const [icon, look] = LOOK[status] ?? ['alert', 'bad']
  const canCopy = ['opened', 'failed', 'busy', 'unconnected'].includes(status)

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-text">
        <h2 id="contact-title">{c.title}</h2>
        <p>{c.intro}</p>
        {site.email && <a className="contact-mail" href={`mailto:${site.email}`}>{site.email}</a>}
      </div>
      {/* The white page the whole site leads to */}
      <form ref={form} className="sheet" noValidate onSubmit={submit} aria-labelledby="contact-title" aria-busy={status === 'sending'}>
        <div className="field">
          <label htmlFor="f-name">{c.name}</label>
          <input {...field('name')} {...need('name')} autoComplete="name" maxLength={80} />
          {error('name')}
        </div>
        <div className="field">
          <label htmlFor="f-email">{c.email}</label>
          <input {...field('email')} {...need('email')} type="email" autoComplete="email" maxLength={120} />
          {error('email')}
        </div>
        <div className="field">
          <label htmlFor="f-company">{c.company} <span>{c.optional}</span></label>
          <input {...field('company')} autoComplete="organization" maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="f-service">{c.service}</label>
          <span className="select">
            <select id="f-service" name="service" value={service} onChange={change('service')} data-empty={service === '' || undefined} {...need('service')}>
              <option value="" disabled>{c.choose}</option>
              {SERVICES.map(([id]) => <option key={id} value={id}>{t.expertise.items[id].name}</option>)}
              <option value="other">{c.other}</option>
            </select>
            <Icon name="down" />
          </span>
          {error('service')}
        </div>
        <div className="field wide">
          <label htmlFor="f-message">{c.message}</label>
          <textarea {...field('message')} {...need('message')} rows={5} maxLength={3000} />
          {error('message')}
        </div>
        <div className="trap" aria-hidden="true">
          <input ref={trap} type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        <div className="wide send">
          <p className="how">{c.how[formMode]}</p>
          <button className="button black" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? c.sending : c.submit}
          </button>
        </div>
        <div className="wide" role="status" aria-live="polite" data-kind={status}>
          {note && (
            <div className={`notice ${look}`}>
              <Icon name={icon} size={24} />
              <p>{note}</p>
              {canCopy && <button className="button" type="button" onClick={copy}>{c.copy}</button>}
              {status === 'copyFailed' && <textarea readOnly rows={7} value={text()} aria-label={c.message} onFocus={(e) => e.target.select()} />}
            </div>
          )}
        </div>
      </form>
    </section>
  )
}
