import PublicImage from '../components/PublicImage'
import { Link } from 'react-router-dom'
import { Button, Eyebrow, card, photo, tile, wrap } from '../components/ui'

const benefits = [
  ['★', 'Compare approaches', 'Discuss how each participant allocated their hypothetical portfolio.'],
  ['👤', 'Use a shared example', 'Start with one fictional scenario so the group can compare decisions under the same conditions.'],
  ['✉', 'Review outcomes together', 'Discuss which assumptions affected the simulated result.'],
]
const rows = [
  ['study', 'Individual accounts', 'Each participant can practise from their own BridgeFunds account and view their own simulated balances.'],
  ['coding', 'Account protection', 'Optional two-factor authentication is available under Account settings.'],
  ['classroom', 'Get help', 'Signed-in users can use support chat or open a support ticket.'],
  ['books', 'Fictional data only', 'Keep real payment information, wallet addresses, and personal documents out of exercises and uploads.'],
]

export default function BusinessAccount() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <PublicImage name="Page banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Group learning</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Practise investment concepts together</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Create an account</Link>
            <Link to="/contact" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Talk to us</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>Group exercises</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Compare investment decisions as a group</h2>
          <p className="my-6">Use the same simulated scenario to discuss how different allocations affect the outcome.</p>
          <Button>Create an account</Button>
        </div>
        <div className="space-y-4">
          {benefits.map(([icon, name, text]) => (
            <article key={name} className={`${card} flex items-center gap-5 p-6`}>
              <span className={`${tile} h-14 w-14 text-2xl`} aria-hidden="true">{icon}</span>
              <div><h3 className="text-xl text-ink">{name}</h3><p className="mt-1 text-base">{text}</p></div>
            </article>
          ))}
        </div>
      </section>

      <div className="bg-white">
        <div className={`${wrap} py-14 md:py-20`}>
          <div className="text-center">
            <Eyebrow>How groups can practise</Eyebrow>
            <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Keep the exercise focused on learning</h2>
          </div>
          <div className="mt-12 space-y-14 md:space-y-20">
            {rows.map(([image, name, text], n) => (
              <section key={name} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <div className={n % 2 ? 'md:order-2' : ''}>
                  <span className="font-display text-5xl font-bold text-gold/70">{String(n + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-3xl text-ink">{name}</h3>
                  <p className="mt-4 text-base">{text}</p>
                </div>
                <PublicImage name={image} className={`aspect-[4/3] ${photo}`} />
              </section>
            ))}
          </div>
        </div>
      </div>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready to learn together?</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Use individual simulation accounts and discuss your results together.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Create an account</Link>
            <Link to="/contact" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  )
}
