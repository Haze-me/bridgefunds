import PublicImage from '../components/PublicImage'
import { Link } from 'react-router-dom'
import { Button, Eyebrow, card, photo, wrap } from '../components/ui'

const steps = [
  ['Explore simulation plans', 'Choose an investment concept you want to practise.'],
  ['Create your account', 'Register with a username and email address.'],
  ['Open your dashboard', 'Review your simulated wallets and explore an investment scenario.'],
]
const standards = ['Hypothetical scenarios', 'Simulated balances', 'Portfolio allocation', 'Risk awareness', 'Transaction history']

export default function Admission() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Getting started</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Get started with<br />simulated investing</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">Use simulated USDT to practise investment decisions. The platform does not accept real funds.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Register</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Plans</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-14 md:py-20`}>
        <div className="text-center">
          <Eyebrow>The process</Eyebrow>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Three simple steps to get started</h2>
        </div>
        <div className="relative mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          <div className="absolute left-[16%] right-[16%] top-14 hidden border-t-2 border-dashed border-sage md:block" aria-hidden="true" />
          {steps.map(([name, text], n) => (
            <article key={name} className={`${card} relative p-8 text-center`}>
              <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand font-display text-lg font-bold text-white ring-8 ring-white">{n + 1}</span>
              <h3 className="text-xl text-ink">{name}</h3>
              <p className="mt-3 text-base">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
          <PublicImage name="books" className={`aspect-[4/3] ${photo}`} />
          <div className="rounded-3xl bg-gradient-to-br from-sage/60 to-sage px-6 pt-10">
            <PublicImage name="Portal on mobile" className="mx-auto aspect-[3/4] max-w-[15rem]" />
          </div>
        </div>
      </section>

      <section className={`${wrap} grid gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>What to expect</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">What the simulation includes</h2>
          <p className="my-6">Expect fictional plan terms, simulated wallet balances, and a record of your account activity.</p>
          <Button>Get Started</Button>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {standards.map((item) => (
            <li key={item} className={`${card} flex items-center gap-3 p-5 font-bold text-ink`}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage text-sm text-brand" aria-hidden="true">✔</span>{item}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready when you are</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Create your account to open the dashboard and explore your first scenario.</p>
          <Link to="/register" className="mt-8 inline-block rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Create your account</Link>
        </div>
      </section>
    </>
  )
}
