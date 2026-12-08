import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { card, pill } from '../components/ui'
import { api } from '../data/api'
import { usePortalText } from '../components/PortalChrome'
import { Feedback, field, useData } from './Portal'

const securityPath = '/account/2fa/'
const ticketsPath = '/account/support/'
const panel = `${card} mt-6 grid max-w-2xl gap-4 p-6`
const categories = { general: 'General', account: 'Account', wallet: 'Wallet', investments: 'Investments', technical: 'Technical' }
const statuses = { open: 'Open', in_progress: 'In Progress', resolved: 'Resolved', closed: 'Closed' }

function Message({ state }) {
  const { t } = usePortalText()
  return <>
    {state.error && <p role="alert">{state.error.message}</p>}
    {state.message && <p role="status">{t(state.message)}</p>}
  </>
}

function values(form) {
  return Object.fromEntries(new FormData(form))
}

function date(value, lang) {
  return new Date(value).toLocaleString(lang)
}

export function SecurityPage() {
  const { t } = usePortalText()
  const [version, setVersion] = useState(0)
  const [setup, setSetup] = useState(null)
  const [recovery, setRecovery] = useState([])
  const [state, setState] = useState({})
  const { data, error } = useData(securityPath, version)

  async function send(action, event) {
    event?.preventDefault()
    const form = event?.currentTarget
    setState({ busy: true })
    try {
      const result = await api(`${securityPath}${action}/`, { method: 'POST', data: form ? values(form) : {} })
      if (action === 'setup') {
        setSetup(result)
        setState({})
      } else {
        form.reset()
        setSetup(null)
        setRecovery(result.recovery_codes ?? [])
        setVersion(value => value + 1)
        setState({ message: result.enabled ? 'Two-factor authentication enabled.' : 'Two-factor authentication disabled.' })
      }
    } catch (error) {
      setState({ error })
    }
  }

  return <>
    <section className={panel}>
      <Feedback error={error} loading={!data}>
        {data && <p className="font-semibold">{t(data.enabled ? 'Two-factor authentication enabled.' : 'Two-factor authentication disabled.')}</p>}
        {data && !data.enabled && !setup && <button type="button" className={pill} disabled={state.busy} onClick={() => send('setup')}>{t('Set up authenticator')}</button>}
        {data && !data.enabled && setup && <>
          <p>{t('Scan this QR code with Google Authenticator or Microsoft Authenticator. You can also enter the setup key manually.')}</p>
          <img className="w-56 max-w-full rounded-lg bg-white p-2" width="224" height="224" src={setup.qr} alt={t('Authenticator enrollment QR code')} />
          <p className="break-all">{t('Setup key')} <code>{setup.manual_key}</code></p>
          <form className="grid gap-4" onSubmit={event => send('enable', event)}>
            <CodeInput />
            <button className={pill} disabled={state.busy}>{t('Enable 2FA')}</button>
          </form>
          <button type="button" className="text-left font-bold text-brand" disabled={state.busy} onClick={() => setSetup(null)}>{t('Cancel setup')}</button>
        </>}
        {data?.enabled && <form className="grid gap-4" onSubmit={event => send('disable', event)}>
          <label className="grid gap-2">{t('Current password')}
            <input className={field} name="password" type="password" autoComplete="current-password" required />
          </label>
          <CodeInput />
          <button className={pill} disabled={state.busy}>{t('Disable 2FA')}</button>
        </form>}
      </Feedback>
      <Message state={state} />
    </section>
    {recovery.length > 0 && <section className={panel}>
      <h2 className="text-xl">{t('Save your recovery codes')}</h2>
      <p>{t('Each code works once. Save them somewhere private before leaving this page.')}</p>
      <ul className="grid gap-2 sm:grid-cols-2">{recovery.map(code => <li key={code} className="break-all"><code>{code}</code></li>)}</ul>
    </section>}
  </>
}

function CodeInput() {
  const { t } = usePortalText()
  return <label className="grid gap-2">{t('Six-digit authenticator code')}
    <input className={field} name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required />
  </label>
}

export function SupportPage({ createOnly = false }) {
  const { lang, t } = usePortalText()
  const [page, setPage] = useState(1)
  const [state, setState] = useState({})
  const { data, error } = useData(`${ticketsPath}?page=${page}`)
  const navigate = useNavigate()

  async function create(event) {
    event.preventDefault()
    setState({ busy: true })
    try {
      const ticket = await api(ticketsPath, { method: 'POST', data: values(event.currentTarget) })
      navigate(`${ticketsPath}${ticket.reference}`)
    } catch (error) {
      setState({ error })
    }
  }

  return <>
    {createOnly ? <form className={panel} onSubmit={create}>
      <h2 className="text-xl">{t('Open a ticket')}</h2>
      <label className="grid gap-2">{t('Subject')}<input className={field} name="subject" maxLength={160} required /></label>
      <label className="grid gap-2">{t('Category')}
        <select className={field} name="category" required defaultValue="">
          <option value="">{t('Choose a category')}</option>
          {Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
        </select>
      </label>
      <MessageInput label="Message" />
      <button className={pill} disabled={state.busy}>{t('Submit ticket')}</button>
      <Message state={state} />
      <Link to="/account/support" className="font-bold text-brand underline">{t('Back to tickets')}</Link>
    </form> : <>
    <div className="flex justify-end"><Link to="/account/support/new" className={pill}>{t('Open a ticket')}</Link></div>
    <section className={panel}>
      <h2 className="text-xl">{t('Your tickets')}</h2>
      <Feedback error={error} loading={!data}>
        {data?.results.length === 0 && <p>{t('No tickets yet.')}</p>}
        {data?.results.map(ticket => <div key={ticket.reference} className="border-b border-ink/10 pb-3">
          <Link to={ticket.reference} className="font-bold text-brand underline">{ticket.subject}</Link>
          <p className="break-all text-sm">{ticket.reference}</p>
          <p>{t(statuses[ticket.status])} · {t('Updated')} {date(ticket.updated_at, lang)}</p>
        </div>)}
        {(data?.previous || data?.next) && <div className="flex flex-wrap gap-3">
          <button className={field} disabled={!data.previous} onClick={() => setPage(page - 1)}>{t('Previous')}</button>
          <button className={field} disabled={!data.next} onClick={() => setPage(page + 1)}>{t('Next')}</button>
        </div>}
      </Feedback>
    </section>
    </>}
  </>
}

function MessageInput({ label }) {
  const { t } = usePortalText()
  return <label className="grid gap-2">{t(label)}<textarea className={field} name="message" rows={5} maxLength={5000} required /></label>
}

export function TicketPage() {
  const { lang, t } = usePortalText()
  const { reference } = useParams()
  const path = `${ticketsPath}${encodeURIComponent(reference)}/`
  const [version, setVersion] = useState(0)
  const [state, setState] = useState({})
  const { data, error } = useData(path, version)

  async function reply(event) {
    event.preventDefault()
    const form = event.currentTarget
    setState({ busy: true })
    try {
      await api(`${path}reply/`, { method: 'POST', data: values(form) })
      form.reset()
      setVersion(value => value + 1)
      setState({ message: 'Reply sent.' })
    } catch (error) {
      setState({ error })
    }
  }

  return <>
    <Link to="/account/support" className="font-bold text-brand underline">{t('Back to tickets')}</Link>
    <Feedback error={error} loading={!data}>
      {data && <section className={panel}>
        <h2 className="break-words text-3xl">{data.subject}</h2>
        <p className="break-all">{data.reference}</p>
        <p>{t(categories[data.category] ?? 'Support chat')} · {t(statuses[data.status])}</p>
        <p className="text-sm">{t('Opened')} {date(data.created_at, lang)} · {t('Updated')} {date(data.updated_at, lang)}</p>
        <article className="rounded-lg bg-sage p-4">
          <h2 className="text-lg">{t('Original message')}</h2>
          <p className="whitespace-pre-wrap break-words">{data.message}</p>
        </article>
        {data.replies.map((item, index) => <article key={index} className="rounded-lg border border-ink/15 p-4">
          <p className="font-bold">{t(item.from_staff ? 'Support team' : 'You')} <span className="text-sm font-normal">{date(item.created_at, lang)}</span></p>
          <p className="whitespace-pre-wrap break-words">{item.message}</p>
        </article>)}
        {data.status !== 'closed' && <form className="grid gap-4" onSubmit={reply}>
          <MessageInput label="Reply" />
          <button className={pill} disabled={state.busy}>{t('Send reply')}</button>
        </form>}
        <Message state={state} />
      </section>}
    </Feedback>
  </>
}
