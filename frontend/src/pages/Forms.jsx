import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Brand from '../components/Brand'
import WhatsAppSupportLink from '../components/WhatsAppSupportLink'
import EmailCode, { EmailCodeActions, useEmailCode } from '../components/EmailCode'
import { usePortalText } from '../components/PortalChrome'
import { api } from '../data/api'
import { officeMapLink, site } from '../data/site'
import { Img, wrap } from '../components/ui'

const input = 'mt-2 w-full rounded-lg border border-ink/20 bg-white px-4 py-3 font-normal text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15'
export function Contact() {
  const [status, setStatus] = useState({})

  async function submit(event) {
    event.preventDefault()
    if (status.busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setStatus({ busy: true })
    try {
      const ticket = await api('/account/support/', {
        method: 'POST',
        data: { category: 'general', subject: fields.get('subject').trim(), message: fields.get('message').trim() },
      })
      form.reset()
      setStatus({ reference: ticket.reference })
    } catch (error) {
      setStatus(error.status === 401 ? { signIn: true } : { error: error.message })
    }
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-paper px-5 py-12 md:py-16">
        <div aria-hidden="true" className="absolute -right-16 -top-20 -z-10 size-56 rounded-full bg-sage md:size-80" />
        <div className="mx-auto max-w-2xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-forest">Contact</p>
          <h1 className="max-w-md text-4xl leading-tight text-forest md:text-5xl">Have questions about us?</h1>
          <p className="mt-4 max-w-lg">Send a message about BridgeFunds, your account, or a practice exercise. <Link to="/login?return=contact" className="font-semibold text-forest underline">Sign in</Link> to submit it and follow replies.</p>

          <WhatsAppSupportLink className="mt-5 inline-flex rounded-full border border-forest px-5 py-2.5 font-semibold text-forest hover:bg-sage" />

          <form onSubmit={submit} className="mt-8 grid gap-4">
            <label className="block max-w-md font-semibold text-ink">Subject
              <input name="subject" className={input} maxLength={160} required />
            </label>
            <label className="block font-semibold text-ink">Comment or message
              <textarea name="message" className={input} rows={5} maxLength={5000} required />
            </label>
            <button className="justify-self-start rounded-full bg-forest px-6 py-2.5 font-bold text-white hover:bg-forest-dark disabled:opacity-60" disabled={status.busy}>
              {status.busy ? 'Sending…' : 'Submit'}
            </button>
            {status.signIn && <p role="alert"><Link to="/login?return=contact" className="font-semibold text-forest underline">Sign in</Link> to submit your message.</p>}
            {status.error && <p role="alert">{status.error}</p>}
            {status.reference && <p role="status">Message submitted. <Link className="font-semibold text-forest underline" to={`/account/support/${status.reference}`}>View your ticket</Link>.</p>}
          </form>

          <div className="mt-8 border-b border-forest/30 pb-6 text-center">
            <h2 className="text-xl text-forest">Enquiry</h2>
            <div className="mt-2 grid gap-2">
              <a href={`mailto:${site.supportEmail}`} className="text-forest underline [overflow-wrap:anywhere]">{site.supportEmail}</a>
              <Link to="/account/support" className="text-forest underline">View existing support tickets</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="contact-map-label" className="bg-sage">
        <div className={`${wrap} py-10 md:py-14`}>
          <h2 id="contact-map-label" className="mb-6 text-3xl text-forest">Company locations</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {site.offices.map(({ city, address, neighborhood }) => (
              <article key={city} className="min-w-0 overflow-hidden rounded-2xl bg-white">
                <div className="px-5 py-4">
                  <h3 className="text-xl text-forest">{city}</h3>
                  <address className="mt-2 not-italic">{address}</address>
                  <p className="mt-1 text-sm text-ink/75">{neighborhood}</p>
                  <a href={officeMapLink(address)} target="_blank" rel="noopener noreferrer"
                    className="mt-3 inline-block font-semibold text-forest underline">Open {city} location in Google Maps</a>
                </div>
                <iframe title={`Map of the ${city} location`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=k&z=16&output=embed`}
                  className="block h-64 w-full border-0" />
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

// Login and register are full-screen pages without header or footer, as in the original.
function AuthField({ label, name, type, placeholder, optional, initialValue, autoComplete }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <label className="mt-5 block text-base font-bold text-ink">
      {label}
      <span className="relative block">
        <input className={`${input} ${isPassword ? 'pr-20' : ''}`} name={name} type={isPassword && show ? 'text' : type} placeholder={placeholder} required={!optional} defaultValue={initialValue} autoComplete={autoComplete} />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
            className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded px-2 py-1 text-sm font-bold text-brand hover:bg-sage/50">
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </span>
    </label>
  )
}

const perks = ['Compare investment scenarios', 'Review your wallet and investment history']

// Login and register are full-screen pages without header or footer, as in the original.
function AuthForm({ fields, action, endpoint, destination, recovery }) {
  const { t } = usePortalText()
  const [params] = useSearchParams()
  const [status, setStatus] = useState({})
  const [verificationRequired, setVerificationRequired] = useState(false)
  const email = useEmailCode()

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    if (event.nativeEvent.submitter?.value !== 'resend' && 'confirm_password' in data && data.password !== data.confirm_password) {
      setStatus({ error: 'Passwords do not match. Please try again.' })
      event.currentTarget.elements.namedItem('confirm_password')?.focus()
      return
    }
    if (data.referral?.trim()) {
      const referral = data.referral.trim()
      let code = referral
      if (/^(https?:\/\/|\/register[/?])/i.test(referral)) {
        try {
          const link = new URL(referral, window.location.origin)
          code = link.pathname.replace(/\/$/, '') === '/register' ? link.searchParams.get('ref')?.trim() : null
        } catch {
          code = null
        }
      }
      if (!code || code.length > 32 || /\s/.test(code)) {
        setStatus({ error: 'Enter a referral code or paste a complete BridgeFunds referral link.' })
        event.currentTarget.elements.namedItem('referral')?.focus()
        return
      }
      data.referral = code
    }
    setStatus({ busy: true })
    try {
      const result = await api(endpoint, { method: 'POST', data: email.fields(data, event.nativeEvent.submitter) })
      if (email.handleResponse(result)) {
        setStatus({})
        return
      }
      if (result.two_factor_required) {
        setVerificationRequired(true)
        setStatus({})
        return
      }
      window.location.replace(destination)
    } catch (error) {
      email.handleError(error)
      setStatus({ error: error.message })
    }
  }

  return <form className="mt-4" onSubmit={submit}>
    {params.get('expired') === '1' && endpoint === '/auth/login/' && <p role="status" className="rounded-lg bg-sage px-4 py-3 text-forest">
      Your session expired. Please sign in again.
    </p>}
    {params.get('password') === 'changed' && endpoint === '/auth/login/' && <p role="status" className="rounded-lg bg-sage px-4 py-3 text-forest">
      Password changed. Sign in with your new password.
    </p>}
    <fieldset hidden={Boolean(email.id)}>
    {fields.map(([label, name, type, autoComplete]) => <AuthField key={name} label={t(label)} name={name} type={type} autoComplete={autoComplete} placeholder={name === 'referral' ? 'Paste a code or referral link' : `Enter ${label.toLowerCase()}`} optional={name === 'referral'} initialValue={name === 'referral' ? params.get('ref') ?? '' : undefined} />)}
    </fieldset>
    {email.id && <EmailCode id={email.id} resent={email.resent} recovery={recovery} field={input} t={t} />}
    {recovery && email.id && <>
      <AuthField label={t('New password')} name="password" type="password" autoComplete="new-password" />
      <AuthField label={t('Confirm new password')} name="confirm_password" type="password" autoComplete="new-password" />
    </>}
    {verificationRequired && <AuthField label="Authenticator or recovery code" name="code" type="text" autoComplete="one-time-code" />}
    <button className="mt-6 w-full rounded-full bg-brand px-6 py-3 text-base font-bold text-white transition hover:bg-forest-dark" disabled={status.busy}>{t(email.id ? (recovery ? 'Reset password' : 'Verify email and register') : verificationRequired ? 'Verify and log in' : action)}</button>
    {email.id && <div className="mt-3"><EmailCodeActions resendAt={email.resendAt} busy={status.busy} t={t} onBack={() => { email.reset(); setStatus({}) }} /></div>}
    {status.error && <p role="alert" className="mt-4 rounded-lg bg-gold/15 px-4 py-3">{status.error}</p>}
  </form>
}

const AuthPage = ({ title, subtitle, action, fields, footer, endpoint, destination = '/dashboard', showWhatsApp = false, recovery = false, recoveryPath }) => (
  <main className="grid min-h-screen lg:grid-cols-2">
    <aside className="relative hidden overflow-hidden bg-forest text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
      <Img name="classroom" className="absolute inset-0 h-full opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-br from-forest-dark/90 via-forest/80 to-forest/60" />
      <Link to="/" className="relative"><Brand onDark /></Link>
      <div className="relative">
        <h2 className="max-w-md text-4xl leading-tight">Investment decisions with USDT.</h2>
        <ul className="mt-8 space-y-4 text-lg text-sage">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm" aria-hidden="true">✔</span>{perk}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative h-10" aria-hidden="true" />
    </aside>

    <section className="flex items-center justify-center bg-paper p-5 sm:p-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl sm:p-10 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
        <Link to="/" className="block text-center lg:hidden"><Brand /></Link>
        <h1 className="mt-6 text-center text-3xl text-ink lg:mt-0 lg:text-left lg:text-4xl">{title}</h1>
        <p className="mt-2 text-center text-base lg:text-left">{subtitle}</p>
        <AuthForm fields={fields} action={action} endpoint={endpoint} destination={destination} recovery={recovery} />
        {recoveryPath && <Link to={recoveryPath} className="mt-4 block text-center text-sm font-semibold text-forest underline lg:text-left">Forgot password?</Link>}
        <p className="mt-6 border-t border-ink/10 pt-6 text-center text-base lg:text-left">{footer}</p>
        {showWhatsApp && <WhatsAppSupportLink className="mt-3 block text-center text-sm font-bold text-forest underline underline-offset-4 lg:text-left" />}
        <Link to="/" className="mt-3 block text-center text-sm font-bold text-ink/70 hover:text-brand lg:text-left">← Return Home</Link>
      </div>
    </section>
  </main>
)

export function Login() {
  const [params] = useSearchParams()
  return (
  <AuthPage key="login" showWhatsApp recoveryPath="/forgot-password" destination={params.get('return') === 'contact' ? '/contact' : '/dashboard'} title="Welcome back" subtitle="Log in to your account." action="Login Now" endpoint="/auth/login/"
    fields={[[ 'Email or username', 'identifier', 'text', 'username'], ['Password', 'password', 'password', 'current-password']]}
    footer={<>Haven't an account? <Link to="/register" className="font-bold text-brand">Sign Up</Link></>} />
  )
}

export const StaffLogin = () => (
  <AuthPage key="staff-login" recoveryPath="/staff/forgot-password" title="Staff sign in" subtitle="Sign in with your authorized BridgeFunds staff account." action="Sign in" endpoint="/auth/login/"
    destination="/staff" fields={[[ 'Email or username', 'identifier', 'text', 'username'], ['Password', 'password', 'password', 'current-password']]}
    footer={<Link to="/login" className="font-bold text-brand">Go to member sign in</Link>} />
)

export function ForgotPassword({ staff = false }) {
  const signIn = staff ? '/staff/sign-in' : '/login'
  return <AuthPage recovery showWhatsApp={!staff} title="Reset your password"
    subtitle="Enter your account email to request a six-digit code." action="Email me a code"
    endpoint="/auth/password-reset/" destination={signIn + '?password=changed'}
    fields={[[ 'Email', 'email', 'email', 'email']]}
    footer={<Link to={signIn} className="font-bold text-brand">Back to sign in</Link>} />
}

export const Register = () => (
  <AuthPage key="register" showWhatsApp title="Create your account" subtitle="Sign up for BridgeFunds." action="Register" endpoint="/auth/register/"
    fields={[[ 'Name', 'first_name', 'text', 'given-name'], ['Username', 'username', 'text', 'username'], ['Email', 'email', 'email', 'email'], ['Password', 'password', 'password', 'new-password'], ['Confirm password', 'confirm_password', 'password', 'new-password'], ['Referral code or link (optional)', 'referral', 'text']]}
    footer={<>Have an account? <Link to="/login" className="font-bold text-brand">Login</Link></>} />
)
