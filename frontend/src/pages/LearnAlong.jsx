import { Button, Eyebrow, wrap } from '../components/ui'

const images = `${import.meta.env.BASE_URL}images/`
const features = [
  ['↔', 'Copy Trading Concepts', 'Start with a hypothetical portfolio and explore how following a strategy changes your exposure.'],
  ['≋', 'Repeatable Scenarios', 'Change one assumption at a time and compare the outcomes under the same conditions.'],
  ['◇', 'Risk Management', 'Review concentration, potential losses, and the trade-offs behind a simulated decision.'],
]
const leadership = [
  ['Alexander Leo', 'CEO', 'alexander-leo.jpg'],
  ['Sarah Harris', 'CFO', 'sarah-harris.jpg'],
  ['Ryan Smith', 'CTO', 'ryan-smith.jpg'],
]

export default function LearnAlong() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest-dark text-center text-white">
        <img src={`${images}copy-trading-banner.webp`} alt="" width="1600" height="900"
          className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-forest-dark/75" aria-hidden="true" />
        <div className={`${wrap} py-16 md:py-24`}>
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-sage">Copy Trading</p>
          <h1 className="text-4xl md:text-6xl">About Us</h1>
          <p className="mx-auto mb-6 mt-4 max-w-xl text-white/90">Explore how following a portfolio strategy can affect allocation and risk. Use fictional examples and simulated USDT to compare decisions.</p>
          <Button to="/plan">Explore Plans</Button>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-12 md:py-16`}>
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10">
            <h2 className="text-3xl text-forest md:text-4xl">Our Story</h2>
            <p className="leading-relaxed">Following someone else’s portfolio can look simple. Understanding why it behaves the way it does takes practice. BridgeFunds gives learners a place to compare hypothetical strategies and review each decision using simulated USDT.</p>
            <ul className="divide-y divide-forest/15 md:row-start-2">
              {features.map(([icon, title, text]) => (
                <li key={title} className="flex gap-3 py-4 first:pt-0">
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-forest font-bold text-white">{icon}</span>
                  <div>
                    <h3 className="text-base text-forest">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <img src={`${images}copy-trading-story.webp`} alt="A laptop displaying a market chart beside printed graphs"
              width="1600" height="1067" loading="lazy" className="h-auto w-full rounded-xl md:row-start-2" />
          </div>
        </div>
      </section>

      <section className="border-t-8 border-forest bg-sage/40">
        <div className={`${wrap} py-12 md:py-16`}>
          <Eyebrow>Fictional profiles</Eyebrow>
          <h2 className="max-w-md text-3xl text-forest md:text-4xl">Meet Our Leadership Team</h2>
          <div className="mx-auto mt-7 grid max-w-4xl gap-5 sm:grid-cols-3">
            {leadership.map(([name, role, image]) => (
              <figure key={name} className="mx-auto w-full max-w-xs text-center">
                <img src={`${images}${image}`} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-xl object-cover object-top" />
                <figcaption className="mt-3">
                  <strong className="block text-forest">{name}</strong>
                  <span className="text-sm">{role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
