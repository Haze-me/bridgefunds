import { Link } from 'react-router-dom'
import { card, wrap } from '../components/ui'

const links = [
  ['Home', '/', 'Start from the beginning'],
  ['Investment Plans', '/plan', 'Compare the simulated plan topics'],
  ['Investment Education', '/program', 'Explore portfolio concepts'],
  ['Contact', '/contact', 'Ask us a question'],
]

export default function NotFound() {
  return (
    <section className={`${wrap} py-16 text-center md:py-28`}>
      <p className="font-display text-8xl font-bold text-gold/50 md:text-9xl">404</p>
      <h1 className="-mt-4 text-3xl text-ink md:-mt-8 md:text-5xl">Page not found</h1>
      <p className="mx-auto mt-5 max-w-md">Sorry, we could not find the page you were looking for. It may have moved, or the address may be mistyped.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to="/" className="rounded-full bg-forest px-9 py-3 font-bold text-white shadow-md transition hover:bg-forest-dark">Back to Home</Link>
        <Link to="/contact" className="rounded-full border-2 border-ink px-9 py-3 font-bold text-ink transition hover:bg-forest hover:text-white">Contact us</Link>
      </div>

      <div className="mx-auto mt-16 grid max-w-3xl gap-4 text-left sm:grid-cols-2">
        {links.map(([name, to, text]) => (
          <Link key={to} to={to} className={`${card} block p-5`}>
            <span className="font-display text-lg font-bold text-ink">{name} <span className="text-brand" aria-hidden="true">→</span></span>
            <span className="mt-1 block text-base">{text}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
