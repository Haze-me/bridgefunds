// Pieces shared by several pages.
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { image } from '../data/images'
import { investmentPlans } from '../data/packages'

export const wrap = 'mx-auto max-w-[1140px] px-5'
export const pill = 'inline-block rounded-full bg-forest px-8 py-3 text-base font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-forest-dark hover:shadow-lg'
export const card = 'rounded-2xl border border-ink/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl'
export const photo = 'rounded-2xl shadow-xl'
export const tile = 'flex shrink-0 items-center justify-center rounded-2xl bg-sage'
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
        <h2 className="mx-auto max-w-2xl text-4xl text-brand md:text-5xl">Join the investment simulation</h2>
        <p className="mx-auto my-6 max-w-xl">Choose the plan that best suits your simulated budget.</p>
        <Button>Register Now</Button>
      </section>
      <section className={`${wrap} py-10 sm:py-14`}>
        <h2 className="text-center text-3xl text-brand">Pricing Package</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm">Fictional examples using simulated USDT. BridgeFunds accepts no real funds. Sign in to see the active simulation terms.</p>
        <div ref={row} className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
          {investmentPlans.map(([name, minimum, maximum, rate, duration]) => (
            <article key={name} className="flex w-[88%] shrink-0 snap-start flex-col rounded-xl bg-forest-dark p-5 text-sm text-white shadow-md sm:w-auto sm:p-6">
              <h3 className="text-xl text-gold">{name}</h3>
              <dl className="mt-4 space-y-2">
                {[
                  ['Min investment', `${minimum} USDT`],
                  ['Max investment', `${maximum} USDT`],
                  ['Illustrative ROI', `${rate} Daily`],
                  ['Direct referral commission', '10%'],
                  ['Duration', duration],
                  ['Interest calculation', 'Original principal'],
                ].map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-x-2">
                  <dt>{label}</dt><dd className="font-semibold">{value}</dd>
                </div>)}
              </dl>
              <p className="mb-5 mt-4 flex-1 text-white/80">{duration === '1 Month'
                ? 'This example assumes simulated profit is available after one month.'
                : 'This example assumes weekly simulated profit withdrawals and principal returned after six months.'}</p>
              <Link to="/register" className="self-start rounded-full bg-gold px-5 py-2 font-bold text-forest-dark transition hover:bg-white">Register</Link>
            </article>
          ))}
        </div>
        <p className="mt-3 text-center text-sm font-bold text-ink/70 sm:hidden" aria-hidden="true">Swipe to see more plans →</p>
      </section>
    </>
  )
}
