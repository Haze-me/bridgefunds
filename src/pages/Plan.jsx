import { Link } from 'react-router-dom'
import { Eyebrow, Img, Pricing, card, wrap } from '../components/ui'

const steps = [
  ['Choose a package', 'Compare the packages above and pick the one that fits your goals.'],
  ['Create your account', 'Register with your name and email to get started.'],
  ['Start learning', 'Begin your first lesson and study at your own pace.'],
]

export default function Plan() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <Img name="classroom" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-36`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Packages</p>
          <h1 className="max-w-2xl text-4xl leading-tight md:text-6xl">Practical Learning Made Simple With Guided Lessons</h1>
          <p className="mt-6 max-w-md text-lg text-white/80">Follow clear steps and practise as you go.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Register</Link>
            <Link to="/login" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Login</Link>
          </div>
        </div>
      </section>

      <Pricing />

      <section className="bg-white">
        <div className={`${wrap} py-14 text-center md:py-20`}>
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">From choosing a package to your first lesson</h2>
          <div className="mt-12 grid gap-6 text-left md:grid-cols-3 md:gap-8">
            {steps.map(([name, text], n) => (
              <article key={name} className={`${card} bg-paper p-8`}>
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand font-display text-lg font-bold text-white">{n + 1}</span>
                <h3 className="text-xl text-ink">{name}</h3>
                <p className="mt-3 text-base">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready to pick your package?</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Create your account to enroll, or get in touch if you have questions.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Register Now</Link>
            <Link to="/contact" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Contact us</Link>
          </div>
          <p className="mt-8 text-sm text-white/60">Please read our <Link to="/important-disclosure" className="underline hover:text-white">Important Disclosure</Link> before enrolling.</p>
        </div>
      </section>
    </>
  )
}
