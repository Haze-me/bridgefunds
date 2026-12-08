import { Link } from 'react-router-dom'
import { Button, Eyebrow, card, tile, wrap } from '../components/ui'
import Brand from '../components/Brand'

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'h-6 w-6 text-brand' }
const requirements = [
  [<svg {...svg}><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z" /><path d="M4 19a2 2 0 0 1 2-2h12" /></svg>, 'Review your activity', 'Check your investment, wallet, and transaction records for the exercise.'],
  [<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.8L16 9.5" /></svg>, 'Summarize the outcome', 'Record the objective, key assumptions, and simulated results.'],
  [<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>, 'Educational record', 'The example illustrates a personal practice record. It carries no accreditation or professional licence.'],
]

// A fictional example of a personal simulation record.
function SampleCertificate() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-3 -rotate-2 rounded-3xl bg-sage" aria-hidden="true" />
      <div className="relative rounded-2xl bg-white p-3 shadow-xl">
       <div className="rounded-xl border-2 border-gold/70 p-7 text-center sm:p-9">
        <Brand />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-ink/70">Simulation Completion</p>
        <p className="mt-6 text-sm">Practice record for</p>
        <p className="mt-2 border-b border-ink/20 pb-2 font-display text-2xl font-bold text-ink">Learner Name</p>
        <p className="mt-4 text-sm">Scenario reviewed</p>
        <p className="mt-2 font-display text-lg font-bold text-ink">Portfolio Scenario</p>
        <div className="mt-8 flex items-end justify-between gap-4 text-xs text-ink/70">
          <span className="flex-1 border-t border-ink/20 pt-2">Date</span>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-gold ring-2 ring-gold/60" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m5 12 4.5 4.5L19 7" /></svg>
          </span>
          <span className="flex-1 border-t border-ink/20 pt-2">Exercise</span>
        </div>
       </div>
      </div>
      <figcaption className="relative mt-5 text-center text-sm">Illustrative record. Use the portal history to review your own simulation activity.</figcaption>
    </figure>
  )
}

export default function Certificate() {
  return (
    <>
      <section className="bg-gradient-to-br from-forest to-forest-dark text-white">
        <div className={`${wrap} py-14 md:py-24`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Recognition</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-5xl">Simulation Completion</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/75">An example of how to record and review a completed investment exercise.</p>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <Eyebrow>What to know</Eyebrow>
          <h2 className="text-3xl text-ink md:text-4xl">What to record after an exercise</h2>
          <ol className="mt-8 space-y-4">
            {requirements.map(([icon, name, text]) => (
              <li key={name} className={`${card} flex items-center gap-5 p-5`}>
                <span className={`${tile} h-14 w-14 text-2xl`} aria-hidden="true">{icon}</span>
                <div><h3 className="text-lg text-ink">{name}</h3><p className="mt-1 text-base">{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <SampleCertificate />
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-14 text-center md:py-20`}>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Ready to try an exercise?</h2>
          <p className="mx-auto my-5 max-w-lg">Explore the simulation plans and choose a concept you want to practise.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button to="/plan">View Plans</Button>
            <Link to="/important-disclosure" className="rounded-full border-2 border-ink px-8 py-3 font-bold text-ink transition hover:bg-forest hover:text-white">Important Disclosure</Link>
          </div>
        </div>
      </section>
    </>
  )
}
