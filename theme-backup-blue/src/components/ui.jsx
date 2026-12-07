// Pieces shared by several pages.
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { image } from '../data/images'
import { packages } from '../data/packages'

export const wrap = 'mx-auto max-w-[1140px] px-5'
export const pill = 'inline-block rounded-full bg-ink px-8 py-3 text-base font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-brand hover:shadow-lg'
export const card = 'rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl'
export const photo = 'rounded-2xl shadow-xl'
export const tile = 'flex shrink-0 items-center justify-center rounded-2xl bg-blue-50'
export const Button = ({ to = '/register', children }) => <Link to={to} className={pill}>{children}</Link>
export const Eyebrow = ({ children }) => <p className="mb-4 text-sm font-bold uppercase tracking-widest text-ink">{children}</p>
export const Img = ({ name, className = '' }) => <img src={image(name)} alt="" className={`w-full object-cover ${className}`} />

// On phones the package cards are a swipe row that also moves on its own every 4 seconds.
// It pauses while the visitor touches or hovers it, and is skipped for reduced-motion users.
function useAutoSwipe(ref) {
  useEffect(() => {
    const row = ref.current
    if (!row || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let paused = false
    let resume
    const pause = () => { paused = true; clearTimeout(resume) }
    const later = () => { clearTimeout(resume); resume = setTimeout(() => { paused = false }, 6000) }
    const timer = setInterval(() => {
      if (paused || row.scrollWidth <= row.clientWidth + 4) return // desktop grid: nothing to scroll
      const step = row.firstElementChild.offsetWidth + 16
      const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 8
      row.scrollTo({ left: atEnd ? 0 : Math.round(row.scrollLeft / step) * step + step, behavior: 'smooth' })
    }, 4000)
    row.addEventListener('touchstart', pause, { passive: true })
    row.addEventListener('touchend', later, { passive: true })
    row.addEventListener('mouseenter', pause)
    row.addEventListener('mouseleave', later)
    return () => {
      clearInterval(timer); clearTimeout(resume)
      row.removeEventListener('touchstart', pause); row.removeEventListener('touchend', later)
      row.removeEventListener('mouseenter', pause); row.removeEventListener('mouseleave', later)
    }
  }, [ref])
}

export function Pricing() {
  const row = useRef(null)
  useAutoSwipe(row)
  return (
    <>
      <section className="bg-white px-5 py-14 md:py-20 text-center">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-ink">Packages</p>
        <h2 className="mx-auto max-w-2xl text-4xl text-brand md:text-5xl">Join our learning community</h2>
        <p className="mx-auto my-6 max-w-xl">Choose the package that suits your goals and budget.</p>
        <Button>Register Now</Button>
      </section>
      <section ref={row} className={`${wrap} flex snap-x snap-mandatory gap-4 overflow-x-auto pb-6 pt-12 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:py-16 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden`}>
        {packages.map(([name, price, features]) => (
          <article key={name} className="group flex w-[82%] shrink-0 snap-center flex-col sm:w-auto overflow-hidden rounded-2xl border border-white/10 bg-ink text-base text-white shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-2xl">
            <div className="h-1.5 bg-gradient-to-r from-brand to-sky-400" />
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <h3 className="text-xl text-blue-300">{name} Package</h3>
              <p className="mt-4 font-display text-4xl font-bold sm:text-5xl">{String(price).replace(/^Price:\s*/i, '')}</p>
              <ul className="mt-5 flex-1 space-y-2.5 border-t border-white/10 pt-5 sm:mt-6 sm:space-y-3 sm:pt-6">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/20 text-xs text-blue-300" aria-hidden="true">✓</span>{f}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="mt-6 rounded-full bg-brand px-7 py-3 text-center sm:mt-8 font-bold transition hover:bg-white hover:text-ink">Register</Link>
            </div>
          </article>
        ))}
      </section>
      <p className="pb-10 text-center text-sm font-bold text-slate-500 sm:hidden" aria-hidden="true">Swipe to see more packages →</p>
    </>
  )
}
