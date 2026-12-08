import PublicImage from '../components/PublicImage'
import { Link } from 'react-router-dom'
import { Eyebrow, card, photo, tile, wrap } from '../components/ui'

const features = [
  ['📦', 'Learn Along', 'Start from a hypothetical portfolio, then make one change at a time.'],
  ['💻', 'Repeatable Scenarios', 'Change one assumption and run the exercise again to compare outcomes.'],
  ['🎵', 'Transaction Review', 'Trace how simulated transactions affected the portfolio and wallet balances.'],
]
const scenarios = [['Portfolio Allocation', 'Compare holdings and weights'], ['Market Conditions', 'Test a change in assumptions'], ['Outcome Review', 'Trace the simulated result']]

export default function LearnAlong() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Scenario walkthrough</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Follow a hypothetical portfolio</h1>
          <p className="mt-6 max-w-xl text-lg text-white/80">See how a simulated portfolio responds when you change its allocation or assumptions.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Register</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Plans</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>Start with a baseline</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Build a comparison you can explain</h2>
          <p className="mt-6">Write down the initial allocation and objective. Use the same starting point when comparing simulated outcomes.</p>
        </div>
        <PublicImage name="study" className={`aspect-[4/3] ${photo}`} />
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-14 md:py-20`}>
          <div className="text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Three steps for a repeatable exercise</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
            {features.map(([icon, name, text]) => (
              <div key={name} className={`${card} bg-paper p-8 text-center`}>
                <span className={`${tile} mx-auto mb-5 h-16 w-16 text-3xl`} aria-hidden="true">{icon}</span>
                <h3 className="text-xl text-ink">{name}</h3>
                <p className="mt-3 text-base">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} py-14 md:py-20`}>
        <div className="text-center">
          <Eyebrow>Practice topics</Eyebrow>
          <h2 className="mx-auto max-w-xl text-4xl text-ink md:text-5xl">Three scenarios to explore</h2>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3 md:gap-8">
          {scenarios.map(([name, focus]) => (
            <figure key={name} className={`${card} overflow-hidden text-center`}>
              <PublicImage name="tutor" className="aspect-[4/5]" />
              <figcaption className="py-5"><strong className="text-ink">{name}</strong><br />{focus}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready to compare two scenarios?</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Create an account to explore simulated investments and review the activity in your portal.</p>
          <Link to="/register" className="mt-8 inline-block rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Register</Link>
        </div>
      </section>
    </>
  )
}
