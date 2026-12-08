import PublicImage from '../components/PublicImage'
import { Button, Eyebrow, card, photo, wrap } from '../components/ui'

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
          <PublicImage src={`${import.meta.env.BASE_URL}images/about-speaker.jpg`}
            alt="A speaker addressing an audience from a podium"
            className={`relative aspect-[4/5] object-top ${photo}`} />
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

      <section className={`${wrap} grid items-center gap-7 py-12 md:grid-cols-[1fr_1.1fr_1fr] md:py-20`}>
        <div>
          <h2 className="text-3xl text-ink md:text-4xl">What We Believe</h2>
          <p className="mt-4">Everyone should have a chance to learn how investing works. A practice environment gives learners time to ask questions, compare strategies, and see what happens when they change a decision.</p>
        </div>
        <PublicImage src={`${import.meta.env.BASE_URL}images/about-beliefs.jpg`}
          alt="A smiling woman in a navy blazer"
          className="mx-auto aspect-[2/3] max-w-[18rem] rounded-xl" />
        <blockquote className="text-ink">
          <span className="font-display text-5xl leading-none text-forest" aria-hidden="true">“</span>
          <p className="text-lg leading-relaxed">Write down what you expect before running a scenario. Then compare your expectation with the result.</p>
          <footer className="mt-4 text-sm font-bold text-forest">BridgeFunds practice prompt</footer>
        </blockquote>
      </section>

      <section aria-label="Our vision and mission" className="mx-auto max-w-3xl px-5 pb-12 md:pb-20">
        {[
          ['Our Vision', 'We want investment education to feel accessible to people of all experience levels. We envision a place where learners can take their time, question their assumptions, and build confidence in how they evaluate investment choices.'],
          ['Our Mission', 'We help people learn by practising with simulated USDT. Through guided scenarios, learners can compare allocations, understand risk and fees, and trace how their decisions affect a hypothetical portfolio without putting real money at risk.'],
        ].map(([name, text]) => (
          <div key={name} className="grid gap-3 border-b border-forest/40 py-7 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-9">
            <h2 className="text-sm font-bold uppercase tracking-widest text-forest">{name}</h2>
            <p className="text-lg leading-relaxed text-ink md:text-xl">{text}</p>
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

      <section className="bg-sage/35 px-5 py-14 md:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-sm font-bold uppercase tracking-widest text-forest">Financial education for every stage of life</h2>
          <figure className="relative mt-7 grid items-end sm:mt-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-8 rounded-2xl border border-forest/40 bg-white" />
            <img src={`${import.meta.env.BASE_URL}images/about-financial-education.jpg`}
              alt="A woman wearing a burgundy blazer" width="411" height="617" loading="lazy"
              className="relative mx-auto w-full max-w-56 rounded-xl sm:mb-px sm:ml-px" />
            <div className="relative self-center p-7 sm:p-9 sm:pt-14">
              <span className="text-5xl leading-none text-forest" aria-hidden="true">“</span>
              <blockquote className="text-lg leading-relaxed text-ink">
                <p>Planning for the future starts with understanding your choices. By comparing strategies and reviewing the results, you can build the confidence to ask better questions about investing.</p>
              </blockquote>
              <figcaption className="mt-4 text-sm font-bold text-forest">BridgeFunds education team</figcaption>
            </div>
          </figure>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-forest-dark text-center text-white">
        <img src={`${import.meta.env.BASE_URL}images/about-family-learning.webp`} alt="" loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[65%_center]" />
        <div className="absolute inset-0 -z-10 bg-forest-dark/60" aria-hidden="true" />
        <div className="mx-auto max-w-2xl px-5 py-16 md:py-24">
          <h2 className="text-3xl md:text-5xl">Help the next generation learn about money</h2>
          <p className="mx-auto my-5 max-w-xl">Parents and guardians can explore simple investment concepts with their children using fictional examples and simulated USDT.</p>
          <Button to="/how-to-enroll">Explore family learning</Button>
        </div>
      </section>
    </>
  )
}
