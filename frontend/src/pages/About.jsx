import PublicImage from '../components/PublicImage'
import { Button, Eyebrow, card, photo, tile, wrap } from '../components/ui'

const strengths = [
  ['Independent thinking', 'Compare different portfolio choices and explain what drives the outcome.'],
  ['Repeatable practice', 'Run a scenario again after changing a single assumption.'],
  ['Clear assumptions', 'Review the objective, starting balance, and conditions up front.'],
  ['Reflection after each scenario', 'Review what changed and what the model left out.'],
]

export default function About() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">About us</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">About BridgeFunds’s investment simulation</h1>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-20`}>
        <div className="relative">
          <div className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-2xl bg-sage md:block" aria-hidden="true" />
          <PublicImage name="classroom" className={`relative aspect-[4/5] ${photo}`} />
        </div>
        <div>
          <Eyebrow>Who we are</Eyebrow>
          <h2 className="text-3xl text-ink md:text-4xl">A place to practise investment decisions</h2>
          <p className="mt-6">BridgeFunds is an educational platform for practising with simulated USDT.</p>
          <p className="mt-4">Use hypothetical balances and transactions to see how investment decisions fit together.</p>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-14 text-center md:py-20`}>
          <Eyebrow>Our approach</Eyebrow>
          <h2 className="mx-auto max-w-2xl text-4xl text-ink md:text-5xl">Four habits to build as you practise</h2>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 text-left md:grid-cols-2">
            {strengths.map(([name, text], n) => (
              <div key={name} className={`${card} flex gap-5 bg-paper p-7`}>
                <span className="font-display text-3xl font-bold text-gold/70">{String(n + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-xl text-ink">{name}</h3>
                  <p className="mt-2 text-base">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-12 md:grid-cols-5 md:gap-14 md:py-20`}>
        <div className="md:col-span-2">
          <Eyebrow>What we stand for</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Why simulation matters</h2>
          <p className="mt-5">A simulation gives you room to make mistakes without putting real money at risk.</p>
        </div>
        <blockquote className="rounded-3xl bg-gradient-to-br from-forest-dark to-forest p-8 text-white shadow-xl md:col-span-3 md:p-12">
          <span className="font-display text-7xl leading-none text-gold" aria-hidden="true">“</span>
          <p className="font-display text-2xl leading-snug md:text-3xl">Write down what you expect before running a scenario. Then compare your expectation with the result.</p>
          <footer className="mt-6 font-bold text-sage">BridgeFunds practice prompt</footer>
        </blockquote>
      </section>

      <section className={`${wrap} grid gap-6 pb-12 md:grid-cols-2 md:gap-8 md:pb-20`}>
        {[['🎯', 'Vision', 'Make the basics of portfolio decisions easier to understand.'], ['🧭', 'Mission', 'Help people explore allocation, risk, and outcomes using fictional scenarios.']].map(([icon, name, text]) => (
          <div key={name} className={`${card} p-8 md:p-10`}>
            <span className={`${tile} mb-5 h-14 w-14 text-2xl`} aria-hidden="true">{icon}</span>
            <h2 className="text-3xl text-ink md:text-4xl">{name}</h2>
            <p className="mt-4">{text}</p>
          </div>
        ))}
      </section>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="text-4xl md:text-5xl">Practise without risking real funds</h2>
          <p className="mx-auto mt-5 max-w-2xl text-white/75">Simulated USDT balances have no cash value. The platform does not accept real funds.</p>
        </div>
      </section>

      <section className={`${wrap} py-12 md:py-20`}>
        <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-sm md:p-12">
          <h3 className="text-3xl text-ink">How to get started</h3>
          <p className="my-5">Have a question about registration, login, or the simulation?</p>
          <Button to="/contact">Contact support</Button>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 pb-12 md:grid-cols-2 md:gap-16 md:pb-20`}>
        <div>
          <Eyebrow>For everyone</Eyebrow>
          <h2 className="text-4xl text-ink">Choose a starting point that suits you</h2>
          <p className="mt-5">Start with a single position or compare a portfolio with several holdings.</p>
        </div>
        <PublicImage name="books" className={`aspect-[4/3] ${photo}`} />
      </section>

      <section className={`${wrap} grid items-center gap-10 pb-14 md:grid-cols-2 md:gap-16 md:pb-24`}>
        <PublicImage name="study" className={`aspect-[4/3] ${photo}`} />
        <div>
          <Eyebrow>For beginners</Eyebrow>
          <h2 className="text-4xl text-ink">Start with one simple scenario</h2>
          <p className="my-5">Choose a hypothetical objective and follow how the simulated portfolio changes.</p>
          <Button to="/plan">Preview simulation plans</Button>
        </div>
      </section>
    </>
  )
}
