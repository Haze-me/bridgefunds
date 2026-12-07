import { Link } from 'react-router-dom'
import { Button, Eyebrow, Img, card, photo, tile, wrap } from '../components/ui'

const benefits = [
  ['★', 'Team progress reports', 'See how your team is getting on.'],
  ['👤', 'Group discounts', 'Lower prices when more people enroll.'],
  ['✉', 'Priority updates', 'Hear about new courses first.'],
]
const rows = [
  ['study', 'Security of your Business Account', 'Describe how team accounts are managed and protected.'],
  ['coding', 'Account security features', 'List only the protections you actually provide.'],
  ['classroom', 'Dedicated support team', 'Say when and how businesses can reach you.'],
  ['books', 'Privacy & Protection', 'Explain what data you keep and why.'],
]

export default function BusinessAccount() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <Img name="classroom" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Our programme</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Grow Your Team with Our Business Account</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Create Business Account</Link>
            <Link to="/contact" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Talk to us</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>Why Business Account</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Unlock your team's potential with group learning</h2>
          <p className="my-6">Tailored learning for businesses that want their people to grow.</p>
          <Button>Create Business Account</Button>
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
            <Eyebrow>Built for teams</Eyebrow>
            <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Security, support and privacy you can rely on</h2>
          </div>
          <div className="mt-12 space-y-14 md:space-y-20">
            {rows.map(([image, name, text], n) => (
              <section key={name} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <div className={n % 2 ? 'md:order-2' : ''}>
                  <span className="font-display text-5xl font-bold text-gold/70">{String(n + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-3xl text-ink">{name}</h3>
                  <p className="mt-4 text-base">{text}</p>
                </div>
                <Img name={image} className={`aspect-[4/3] ${photo}`} />
              </section>
            ))}
          </div>
        </div>
      </div>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready to learn together?</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Set up a Business Account for your team, or get in touch with questions.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Create Business Account</Link>
            <Link to="/contact" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  )
}
