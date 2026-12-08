import PublicImage from '../components/PublicImage'
import { Link } from 'react-router-dom'
import { Button, Eyebrow, card, photo, wrap } from '../components/ui'

const steps = [
  ['Explore the plans', 'Compare the investment concepts and choose an area to practise.', '/plan', 'View Plans'],
  ['Register', 'Create an account with a username and email address.', '/register', 'Register'],
  ['Open your dashboard', 'Sign in to review your wallets and the active simulated plans.', '/login', 'Log in'],
]

export default function Enroll() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Simulation guide</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Start your first simulation</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Register</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Plans</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-14 md:py-20`}>
        <div className="text-center">
          <Eyebrow>Three steps</Eyebrow>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Set up your simulation account</h2>
          <p className="mx-auto mt-5 max-w-xl">Explore the plans, create an account, and sign in to get started.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          {steps.map(([name, text, to, cta], n) => (
            <article key={name} className={`${card} flex flex-col p-8`}>
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand font-display text-lg font-bold text-white">{n + 1}</span>
              <h3 className="text-xl text-ink">{name}</h3>
              <p className="mt-3 flex-1 text-base">{text}</p>
              <Link to={to} className="mt-6 font-bold text-brand hover:underline">{cta} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
          <PublicImage name="books" className={`aspect-[4/3] ${photo}`} />
          <div>
            <Eyebrow>Ready when you are</Eyebrow>
            <h2 className="text-3xl text-ink md:text-4xl">Review your simulated balance</h2>
            <p className="my-5">A simulated deposit is an exercise. It changes your wallet balance after staff confirmation.</p>
            <Button>Register</Button>
            <p className="mt-6 text-sm">Please read our <Link to="/important-disclosure" className="font-bold text-brand underline">Important Disclosure</Link> before using the simulation.</p>
          </div>
        </div>
      </section>
    </>
  )
}
