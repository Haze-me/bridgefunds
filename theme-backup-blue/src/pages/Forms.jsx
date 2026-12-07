// Demo forms: nothing is sent or stored. Connect them to your backend later.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Img, wrap } from '../components/ui'
import { site } from '../data/site'

const input = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 font-normal text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15'
const submit = 'mt-6 w-full rounded-full bg-brand px-8 py-3 font-bold text-white transition hover:bg-blue-700 sm:w-auto'

function DemoForm({ children, className }) {
  const [sent, setSent] = useState(false)
  return (
    <form className={className} onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
      {children}
      {sent && <p role="status" className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-base text-amber-800">Demo only: nothing was sent.</p>}
    </form>
  )
}

const Field = ({ label, type = 'text', className = '', placeholder }) => (
  <label className={`mt-5 block text-base font-bold text-ink ${className}`}>
    {label}
    {type === 'textarea'
      ? <textarea className={input} rows="5" required />
      : <input className={input} type={type} placeholder={placeholder} required />}
  </label>
)

const Select = ({ label, options }) => (
  <label className="mt-5 block text-base font-bold text-ink">
    {label}
    <select className={input} defaultValue="" required>
      <option value="" disabled>Choose a topic</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  </label>
)

export function Contact() {
  const info = [['✉', 'Email', site.email], ['📞', 'Phone', site.phone], ['📍', 'Address', site.address]]
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <Img name="classroom" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 to-black/50" />
        <div className={`${wrap} relative pb-28 pt-16 md:pb-36 md:pt-24`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-300">Contact</p>
          <h1 className="max-w-2xl text-4xl leading-tight md:text-6xl">Have questions about us?</h1>
          <p className="mt-6 max-w-xl text-lg text-slate-200">Fill out the form with your name, email address and a brief message, and we will get back to you.</p>
        </div>
      </section>

      <section className={`${wrap} -mt-16 pb-14 md:-mt-24 md:pb-20`}>
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-[3fr_2fr]">
          <DemoForm className="p-6 sm:p-10">
            <h2 className="text-2xl text-ink">Send us a message</h2>
            <div className="grid gap-x-5 sm:grid-cols-2">
              <Field label="First name" /><Field label="Last name" />
            </div>
            <Field label="Email" type="email" />
            <Select label="Topic" options={['Enrolment', 'Packages', 'Business account', 'Something else']} />
            <Field label="Comment or Message" type="textarea" />
            <button className={submit}>Submit</button>
          </DemoForm>

          <aside className="bg-gradient-to-br from-[#0b1b52] to-brand p-6 text-white sm:p-10">
            <h2 className="text-2xl">Enquiry</h2>
            <p className="mt-3 text-base text-blue-100">Drop us a mail, or reach us any of these ways.</p>
            <div className="mt-8 space-y-6">
              {info.map(([icon, name, value]) => (
                <div key={name} className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl" aria-hidden="true">{icon}</span>
                  <div className="min-w-0 text-base"><p className="font-bold">{name}</p><p className="break-words text-blue-100">{value}</p></div>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <h3 className="text-xl text-ink">Looking for answers about enrolling?</h3>
          <p className="mt-2 text-base">See how enrolment works, or compare the tutorial packages.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/how-to-enroll" className="rounded-full bg-ink px-7 py-2.5 text-base font-bold text-white transition hover:bg-brand">How to Enroll</Link>
            <Link to="/plan" className="rounded-full border-2 border-ink px-7 py-2.5 text-base font-bold text-ink transition hover:bg-ink hover:text-white">View Packages</Link>
          </div>
        </div>
      </section>
    </>
  )
}

// Login and register are full-screen pages without header or footer, as in the original.
function AuthField({ label, type, placeholder }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <label className="mt-5 block text-base font-bold text-ink">
      {label}
      <span className="relative block">
        <input className={`${input} ${isPassword ? 'pr-20' : ''}`} type={isPassword && show ? 'text' : type} placeholder={placeholder} required />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
            className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded px-2 py-1 text-sm font-bold text-brand hover:bg-blue-50">
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </span>
    </label>
  )
}

const perks = ['Guided lessons for every level', 'Practice files to work through', 'Study at the pace that suits you']

// Login and register are full-screen pages without header or footer, as in the original.
const AuthPage = ({ title, subtitle, action, fields, footer }) => (
  <main className="grid min-h-screen lg:grid-cols-2">
    <aside className="relative hidden overflow-hidden bg-ink text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
      <Img name="classroom" className="absolute inset-0 h-full opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b1b52]/90 via-[#0b1b52]/70 to-brand/60" />
      <Link to="/" className="relative font-display text-2xl font-bold uppercase tracking-wide">▲ {site.name}</Link>
      <div className="relative">
        <h2 className="max-w-md text-4xl leading-tight">Unlock new skills. Learn with confidence.</h2>
        <ul className="mt-8 space-y-4 text-lg text-blue-100">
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
        <Link to="/" className="block text-center font-display text-2xl font-bold uppercase tracking-wide text-brand lg:hidden">▲ {site.name}</Link>
        <h1 className="mt-6 text-center text-3xl text-ink lg:mt-0 lg:text-left lg:text-4xl">{title}</h1>
        <p className="mt-2 text-center text-base lg:text-left">{subtitle}</p>
        <DemoForm className="mt-4">
          {fields.map(([label, type]) => <AuthField key={label} label={label} type={type} placeholder={`Enter ${label.toLowerCase()}`} />)}
          <button className="mt-6 w-full rounded-full bg-brand px-6 py-3 text-base font-bold text-white transition hover:bg-blue-700">{action}</button>
        </DemoForm>
        <p className="mt-6 border-t border-slate-200 pt-6 text-center text-base lg:text-left">{footer}</p>
        <Link to="/" className="mt-3 block text-center text-sm font-bold text-slate-500 hover:text-brand lg:text-left">← Return Home</Link>
      </div>
    </section>
  </main>
)

export const Login = () => (
  <AuthPage key="login" title="Welcome back" subtitle="Log in to continue your lessons." action="Login Now"
    fields={[['Email', 'email'], ['Password', 'password']]}
    footer={<>Haven't an account? <Link to="/register" className="font-bold text-brand">Sign Up</Link></>} />
)

export const Register = () => (
  <AuthPage key="register" title="Create your account" subtitle="Sign up to start learning with HazeMobile." action="Register"
    fields={[['Full name', 'text'], ['Email', 'email'], ['Password', 'password']]}
    footer={<>Have an account? <Link to="/login" className="font-bold text-brand">Login</Link></>} />
)
