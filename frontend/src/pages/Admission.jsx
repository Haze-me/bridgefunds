import { Button, Eyebrow, wrap } from '../components/ui'

const steps = [
  ['Recurring Investments', 'Explore how regular practice contributions can change a hypothetical portfolio over time.'],
  ['Portfolio Rebalancing', 'See how changing an allocation can bring a portfolio back toward its original target.'],
  ['Dividend Reinvesting', 'Learn how reinvesting a hypothetical payout can affect long-term results.'],
]

const topics = ['Investment fundamentals', 'Portfolio allocation', 'Risk awareness', 'Simulated wallets', 'Transaction history']
const images = `${import.meta.env.BASE_URL}images/`

export default function Admission() {
  return (
    <div className="bg-paper">
      <section className={`${wrap} py-12 md:py-16`}>
        <h1 className="max-w-2xl text-4xl leading-tight text-forest md:text-5xl">Ready to enroll?<br />We hope to meet you soon</h1>
        <p className="mt-4 max-w-xl leading-relaxed">Get familiar with investing at your own pace. BridgeFunds brings together educational scenarios and simulated USDT so you can explore strategies and review your decisions as you learn.</p>

        <div className="mt-9 border-t border-forest/50 pt-7">
          <Eyebrow>The process</Eyebrow>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(([name, text]) => (
              <article key={name} className="rounded-xl border border-forest/50 p-4">
                <h2 className="text-base text-forest">{name}</h2>
                <p className="mt-2 text-sm leading-relaxed">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-gradient-to-b from-white from-50% to-paper to-50%">
        <div className={`${wrap} grid items-start justify-items-center gap-6 sm:grid-cols-2 md:gap-14`}>
          <img src={`${images}programme-market-chart.jpg`} alt="Red and green candlesticks on a market chart" width="720" height="1280"
            loading="lazy" className="aspect-[4/3] w-full max-w-sm rounded-2xl object-cover sm:mt-4" />
          <img src={`${images}programme-investing-phone.webp`} alt="Illustrative investment chart displayed on a phone"
            loading="lazy" className="aspect-square w-full max-w-sm object-contain" />
        </div>
      </div>

      <section className={`${wrap} grid items-start gap-6 py-12 md:grid-cols-2 md:gap-14 md:py-16`}>
        <div>
          <h2 className="text-3xl text-forest md:text-4xl">Standards &amp; Safety</h2>
          <p className="my-4 max-w-md">BridgeFunds uses simulated balances and fictional scenarios for investment education. The platform accepts no real funds, and simulated outcomes have no cash value.</p>
          <Button>Get Started</Button>
        </div>
        <ul className="space-y-2 border-t border-forest/30 pt-4 text-sm">
          {topics.map(topic => (
            <li key={topic} className="flex items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-white" aria-hidden="true">✓</span>
              {topic}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
