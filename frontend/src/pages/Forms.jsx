import PublicImage from '../components/PublicImage'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Brand from '../components/Brand'
import { api } from '../data/api'
import { Img, wrap } from '../components/ui'

const input = 'mt-2 w-full rounded-lg border border-ink/20 bg-white px-4 py-3 font-normal text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15'
export function Contact() {
  const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'h-5 w-5' }
  const info = [
    [<svg {...svg}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>, 'Account', 'Sign in', '/login'],
    [<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M12 8v4m0 4h.01" /></svg>, 'Simulation rules', 'Read the important disclosure', '/important-disclosure'],
  ]
  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/50" />
        <div className={`${wrap} relative pb-20 pt-12 md:pb-28 md:pt-20`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Contact</p>
          <h1 className="max-w-2xl text-4xl leading-tight md:text-6xl">How can we help?</h1>
          <p className="mt-6 max-w-xl text-lg text-white/80">Find help with your account, simulated USDT wallets, or investment plans.</p>
        </div>
      </section>

      <section className={`${wrap} relative -mt-8 pb-14 md:-mt-12 md:pb-20`}>
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="p-6 sm:p-10">
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-brand">Account support</p>
            <h2 className="text-2xl text-ink md:text-3xl">Open a support ticket</h2>
            <p className="mt-3 text-base">Sign in and go to Account → Support Ticket to send a message and follow the conversation.</p>
            <Link to="/account/support" className="mt-6 block rounded-full bg-brand px-6 py-3 text-center font-bold text-white transition hover:bg-forest-dark sm:inline-block">Go to Support</Link>
          </div>

          <aside className="bg-gradient-to-br from-forest-dark to-forest p-6 text-white sm:p-10">
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-gold">Enquiries</p>
            <h2 className="text-2xl md:text-3xl">Useful links</h2>
            <p className="mt-3 text-base text-sage">Access your account or review how the simulation works.</p>
            <div className="my-6 h-px bg-white/15" />
            <div className="space-y-6">
              {info.map(([icon, name, value, href]) => (
                <div key={name} className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold ring-1 ring-white/15" aria-hidden="true">{icon}</span>
                  <div className="min-w-0 text-base">
                    <p className="text-sm font-bold uppercase tracking-wide text-white/70">{name}</p>
                    <Link to={href} className="break-words font-semibold text-white underline-offset-4 hover:underline">{value}</Link>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 text-center shadow-sm sm:p-8">
          <h3 className="text-xl text-ink">New to the simulation?</h3>
          <p className="mt-2 text-base">Read the simulation guide or explore the investment plan topics.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/how-to-enroll" className="rounded-full bg-forest px-7 py-2.5 text-base font-bold text-white transition hover:bg-forest-dark">Simulation Guide</Link>
            <Link to="/plan" className="rounded-full border-2 border-ink px-7 py-2.5 text-base font-bold text-ink transition hover:bg-forest hover:text-white">View Investment Plans</Link>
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

const perks = ['Practise with simulated USDT', 'Compare investment scenarios', 'Review your wallet and investment history']

// Login and register are full-screen pages without header or footer, as in the original.
function AuthForm({ fields, action, endpoint, destination }) {
  const [params] = useSearchParams()
  const [status, setStatus] = useState({})
  const [verificationRequired, setVerificationRequired] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setStatus({ busy: true })
    try {
      const result = await api(endpoint, { method: 'POST', data })
      if (result.two_factor_required) {
        setVerificationRequired(true)
        setStatus({})
        return
      }
      window.location.replace(destination)
    } catch (error) {
      setStatus({ error: error.message })
    }
  }

  return <form className="mt-4" onSubmit={submit}>
    {fields.map(([label, name, type, autoComplete]) => <AuthField key={name} label={label} name={name} type={type} autoComplete={autoComplete} placeholder={`Enter ${label.toLowerCase()}`} optional={name === 'referral'} initialValue={name === 'referral' ? params.get('ref') ?? '' : undefined} />)}
    {verificationRequired && <AuthField label="Authenticator or recovery code" name="code" type="text" autoComplete="one-time-code" />}
    <button className="mt-6 w-full rounded-full bg-brand px-6 py-3 text-base font-bold text-white transition hover:bg-forest-dark" disabled={status.busy}>{verificationRequired ? 'Verify and log in' : action}</button>
    {status.error && <p role="alert" className="mt-4 rounded-lg bg-gold/15 px-4 py-3">{status.error}</p>}
  </form>
}

const AuthPage = ({ title, subtitle, action, fields, footer, endpoint, destination = '/dashboard' }) => (
  <main className="grid min-h-screen lg:grid-cols-2">
    <aside className="relative hidden overflow-hidden bg-forest text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
      <Img name="classroom" className="absolute inset-0 h-full opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-br from-forest-dark/90 via-forest/80 to-forest/60" />
      <Link to="/" className="relative"><Brand onDark /></Link>
      <div className="relative">
        <h2 className="max-w-md text-4xl leading-tight">Practise investment decisions with simulated USDT.</h2>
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
        <AuthForm fields={fields} action={action} endpoint={endpoint} destination={destination} />
        <p className="mt-6 border-t border-ink/10 pt-6 text-center text-base lg:text-left">{footer}</p>
        <Link to="/" className="mt-3 block text-center text-sm font-bold text-ink/70 hover:text-brand lg:text-left">← Return Home</Link>
      </div>
    </section>
  </main>
)

export const Login = () => (
  <AuthPage key="login" title="Welcome back" subtitle="Log in to your simulation account." action="Login Now" endpoint="/auth/login/"
    fields={[[ 'Email or username', 'identifier', 'text', 'username'], ['Password', 'password', 'password', 'current-password']]}
    footer={<>Haven't an account? <Link to="/register" className="font-bold text-brand">Sign Up</Link></>} />
)

export const StaffLogin = () => (
  <AuthPage key="staff-login" title="Staff sign in" subtitle="Sign in with your authorized BridgeFunds staff account." action="Sign in" endpoint="/auth/login/"
    destination="/staff" fields={[[ 'Email or username', 'identifier', 'text', 'username'], ['Password', 'password', 'password', 'current-password']]}
    footer={<Link to="/login" className="font-bold text-brand">Go to member sign in</Link>} />
)

export const Register = () => (
  <AuthPage key="register" title="Create your account" subtitle="Sign up for BridgeFunds’s educational simulation." action="Register" endpoint="/auth/register/"
    fields={[[ 'Name', 'first_name', 'text', 'given-name'], ['Username', 'username', 'text', 'username'], ['Email', 'email', 'email', 'email'], ['Password', 'password', 'password', 'new-password'], ['Referral code (optional)', 'referral', 'text']]}
    footer={<>Have an account? <Link to="/login" className="font-bold text-brand">Login</Link></>} />
)
