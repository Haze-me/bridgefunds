import PublicImage from '../components/PublicImage'
import { Link } from 'react-router-dom'
import { Button, Eyebrow, wrap } from '../components/ui'

const points = [
  ['◇', 'Sustainable investing', 'Explore how environmental and social factors can inform research.'],
  ['✓', 'Corporate sustainability', 'Consider how a company’s business practices can affect its long-term risks.'],
  ['◎', 'Active ownership', 'Learn how shareholders can use voting and engagement to influence company decisions.'],
]
const rows = [
  ['program-stocks.jpg', 'A diversified mix of stocks and crypto', 'Explore how spreading exposure across different assets can change a portfolio’s risk. Diversification still leaves room for losses.', 'A stock market chart with a red downward trend', '/plan', 'Explore Plans'],
  ['program-companies.jpg', 'Learn how funds invest in companies', 'See how a fund can hold shares in many companies and how those holdings shape its exposure.', 'An investing illustration with a globe and stacks of coins'],
  ['program-compounding.jpg', 'Understand the power of compounding', 'Use hypothetical examples to see how time, rates, and reinvestment can affect an outcome.', 'An illustration of a compound interest calculator', '/plan', 'Explore Plans'],
  ['business-protection.jpg', 'Security & Protection', 'Enable two-factor authentication to add a verification step at sign-in. All BridgeFunds balances use simulated USDT and have no cash value.', 'A shield inside a safe in front of market chart graphics', '/important-disclosure', 'Read the Disclosure'],
]

export default function Program() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Investment education</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Explore how investment decisions work</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Register</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Plans</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>The trading world</Eyebrow>
          <h2 className="text-4xl text-forest">Build a more informed approach</h2>
          <p className="my-5">Investment decisions start with understanding what you own, how companies operate, and where risk comes from. BridgeFunds gives you room to explore these ideas with simulated USDT.</p>
          <Button to="/plan">Explore Plans</Button>
        </div>
        <div className="space-y-4">
          {points.map(([icon, name, text]) => (
            <div key={name} className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest text-xl text-white" aria-hidden="true">{icon}</span>
              <div><h3 className="text-lg text-forest">{name}</h3><p className="mt-1 text-sm">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <div className={`${wrap} pb-14 md:pb-20`}>
        <div className="ml-auto max-w-3xl divide-y divide-forest/20">
          {rows.map(([image, name, text, alt, to, action]) => (
            <section key={name} className="grid items-center gap-6 py-7 sm:grid-cols-2 md:gap-10 md:py-9">
              <div>
                <h2 className="text-2xl text-forest md:text-3xl">{name}</h2>
                <p className="mt-3 leading-relaxed">{text}</p>
                {action && <div className="mt-5"><Button to={to}>{action}</Button></div>}
              </div>
              <PublicImage src={`${import.meta.env.BASE_URL}images/${image}`} alt={alt}
                className="mx-auto max-w-[15rem] rounded-xl" />
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
