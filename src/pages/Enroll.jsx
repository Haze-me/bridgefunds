import { Link } from 'react-router-dom'
import { Button, Eyebrow, Img, card, photo, wrap } from '../components/ui'

const steps = [
  ['Pick a package', 'Compare the tutorial packages and choose the one that fits your goals.', '/plan', 'View Packages'],
  ['Register', 'Create your account with your name and email.', '/register', 'Register'],
  ['Confirm your place', 'Contact us to confirm your place on the course.', '/contact', 'Contact us'],
]

export default function Enroll() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <Img name="study" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">How to enroll</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Get your first course with ease</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Enroll now</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Packages</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-14 md:py-20`}>
        <div className="text-center">
          <Eyebrow>Three steps</Eyebrow>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Enroll Online With HazeMobile</h2>
          <p className="mx-auto mt-5 max-w-xl">Pick a package, register, then contact us to confirm your place.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          {steps.map(([name, text, to, cta], n) => (
            <article key={name} className={`${card} flex flex-col p-8`}>
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand font-display text-lg font-bold text-white">{n + 1}</span>
              <h3 className="text-xl text-ink">{name}</h3>
              <p className="mt-3 flex-1 text-base">{text}</p>
              <Link to={to} className="mt-6 font-bold text-brand hover:underline">{cta} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
          <Img name="books" className={`aspect-[4/3] ${photo}`} />
          <div>
            <Eyebrow>Ready when you are</Eyebrow>
            <h2 className="text-3xl text-ink md:text-4xl">Start your first lesson today</h2>
            <p className="my-5">Once your place is confirmed, you can begin studying at the pace that suits you.</p>
            <Button>Enroll now</Button>
            <p className="mt-6 text-sm">Please read our <Link to="/important-disclosure" className="font-bold text-brand underline">Important Disclosure</Link> before enrolling.</p>
          </div>
        </div>
      </section>
    </>
  )
}
