import PublicImage from '../components/PublicImage'
import { useEffect, useRef, useState } from 'react'
// Home page, section by section in the order of the original design.
import { Link } from 'react-router-dom'
import Slider from '../components/Slider'
import { Pricing } from '../components/ui'

const wrap = 'mx-auto max-w-[1180px] px-5 py-14 md:py-20'
const title = 'text-4xl md:text-5xl text-ink'
const dark = 'inline-block rounded-full bg-forest px-8 py-3 font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-forest-dark hover:shadow-lg'
const outline = 'inline-block rounded-full border-2 border-ink px-8 py-3 font-bold text-ink transition duration-200 hover:bg-forest hover:text-white'
const label = 'mb-3 text-sm font-bold uppercase tracking-widest text-brand'
const blob = (side) => `pointer-events-none absolute -z-10 h-96 w-96 rounded-full blur-3xl ${side}`

function ExampleFigures() {
  const section = useRef(null)
  const [progress, setProgress] = useState(1)

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame
    setProgress(0)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      function tick(now) {
        const elapsed = Math.min(1, (now - start) / 1200)
        setProgress(1 - (1 - elapsed) ** 3)
        if (elapsed < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.35 })
    observer.observe(section.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={section} className="mt-8">
    <p className="mb-3 text-sm font-semibold text-forest">Fictional example figures</p>
    <dl className="grid grid-cols-3 gap-3 sm:gap-5">
      {[[20, 'M+', 0, 'Exchange-Traded Products'], [150, 'M+', 0, 'Capital Markets'], [4.9, '', 1, 'User Rating']].map(([value, suffix, decimals, label]) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="text-sm leading-snug">{label}</dt>
          <dd className="font-display text-2xl font-bold tabular-nums text-forest sm:text-3xl">
            <span className="sr-only">{value}{suffix}</span>
            <span aria-hidden="true">{(value * progress).toFixed(decimals)}{suffix}</span>
          </dd>
        </div>
      ))}
    </dl>
  </div>
}

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden">
      <Slider />

      <section className={`${wrap} grid items-center gap-10 md:gap-14 md:grid-cols-2`}>
        <div className="relative">
          <div className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-2xl bg-sage md:block" aria-hidden="true" />
          <PublicImage src={`${import.meta.env.BASE_URL}images/about-bridgefunds.jpg`}
            alt="A presenter discussing financial charts with a group"
            className="relative aspect-[4/3] rounded-2xl shadow-xl" />
        </div>
        <div>
          <p className={label}>About us</p>
          <h2 className={title}>BridgeFunds</h2>
          <p className="my-5">BridgeFunds is a fictional investment education platform built around simulated USDT.</p>
          <p className="mb-8">Learn how to compare portfolio choices and interpret hypothetical outcomes. The platform does not accept real funds.</p>
          <Link to="/about" className={outline}>About BridgeFunds</Link>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 md:gap-14 md:grid-cols-2`}>
        <div>
          <h2 className="text-4xl text-ink md:text-6xl">Investment Simulation</h2>
          <p className="mt-3 text-sm font-bold uppercase tracking-widest text-brand">Allocations &nbsp; · &nbsp; Outcomes</p>
          <p className="my-6">Explore how asset allocation and market conditions can change a hypothetical portfolio.</p>
          <Link to="/register" className={dark}>Register</Link>
          <ExampleFigures />
        </div>
        <img src={`${import.meta.env.BASE_URL}images/mobile-trading-illustration.webp`}
          alt="Two phones showing example market charts" loading="lazy" width="955" height="1110"
          className="mx-auto block h-auto w-full max-w-[25rem]" />
      </section>

      <nav aria-label="Simulation shortcuts" className={`${wrap} grid grid-cols-3 gap-3 text-center sm:gap-8`}>
        {[
          ['▣', 'Dashboard', '/dashboard'],
          ['⇄', 'Wallet Transfer', '/account/transfer'],
          ['₮', 'Simulated Deposit', '/deposit'],
        ].map(([icon, name, to]) => (
          <Link key={to} to={to} className="group flex flex-col items-center gap-3 text-sm font-semibold text-forest underline underline-offset-4 sm:text-base">
            <span className="grid size-12 place-items-center rounded-xl border-2 border-forest text-2xl leading-none transition group-hover:bg-sage sm:size-14" aria-hidden="true">{icon}</span>
            {name}
          </Link>
        ))}
      </nav>

      <section className="bg-gradient-to-br from-forest to-forest-dark text-white">
        <div className={`${wrap} text-center md:text-left`}>
          <h2 className="mx-auto max-w-md text-4xl md:mx-0 md:text-5xl">Learn before you commit capital</h2>
          <p className="mx-auto my-6 max-w-md text-white/75 md:mx-0">Start with investment fundamentals and see how they apply to simulated USDT scenarios.</p>
          <Link to="/register" className="inline-block rounded-full bg-white px-8 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Register</Link>
        </div>
      </section>

      <figure className={`${wrap} grid max-w-[960px] items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-10`}>
        <img src={`${import.meta.env.BASE_URL}images/stephanie-brook.jpg`} alt="Portrait accompanying the fictional trade expert profile"
          width="732" height="1101" loading="lazy" className="mx-auto h-auto w-full max-w-[19rem] rounded-xl" />
        <div>
          <span className="font-display text-6xl leading-none text-brand" aria-hidden="true">“</span>
          <blockquote className="text-xl leading-relaxed text-ink md:text-2xl">
            <p>Long-term investing starts with understanding your decisions. In the BridgeFunds simulation, you can explore active management, assess risk, and review how different assumptions shape hypothetical outcomes.</p>
          </blockquote>
          <figcaption className="mt-5">
            <svg aria-hidden="true" viewBox="0 0 214 64" className="mb-2 h-14 w-auto text-forest"
              fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 39C16 22 48 8 51 17c2 5-17 11-27 10-9-1-5-7 4-6 10 1 16 9 13 15-4 9-27 17-33 12-3-3 3-8 12-10" />
              <path d="M42 42c4-6 10-15 13-15 2 0-3 10-2 12 1 3 7-3 11-6 5-4 6 1 2 4-5 5-10 6-9 2 2-6 10-9 14-7 4 2-5 12-7 19-2 8 5-1 8-7 5-11 9-15 12-11 1 4-5 8-10 7 6 2 12-2 17-8 5-7 10-17 8-19-4-3-10 12-14 23-2 6 3 6 8-2-1 4 2 5 6 2 2-2 5-6 8-4 2 3-5 8-7 6-2-2 3-6 7-6l-1 6c1 2 7-4 11-7-2 4-4 8-2 8 3 0 8-8 10-6 1 1-2 5 0 6 3 1 8-6 10-7-2 5 0 8 6 3m-7-8 1-2M44 33l16-5" />
              <path d="M143 46c8-12 20-33 24-38 3-4 5-3 2 3-8 14-17 24-18 25 8-12 30-25 33-17 2 5-10 11-16 12 11-4 20 1 12 8-7 6-22 10-26 5 22-1 34-9 38-12-2 5-3 8-1 8 3 0 5-5 8-5 2 0-2 4 0 5 3 1 7-5 10-7" />
              <path d="M45 54c47-10 103-10 161-8-18 1-24 4-26 8" strokeWidth="1.1" />
            </svg>
            <span className="block font-bold text-ink">Stephanie Brook</span>
            <span className="text-sm">Trade Expert · Fictional profile</span>
          </figcaption>
        </div>
      </figure>

      <section className={`${wrap} text-center`}>
        <p className={label}>Support</p>
        <h2 className="text-3xl text-ink md:text-4xl">How to get started</h2>
        <p className="my-4">Watch how to register, log in, and complete a simulated deposit, investment, or withdrawal.</p>
        <Link to="/contact" className={outline}>Contact support</Link>
        <video controls playsInline preload="none" aria-label="BridgeFunds getting-started walkthrough"
          poster={`${import.meta.env.BASE_URL}images/walkthrough-poster.png`}
          className="mx-auto mt-10 aspect-video w-full max-w-4xl rounded-2xl bg-forest-dark shadow-xl">
          <source src={`${import.meta.env.BASE_URL}videos/bridgefunds-walkthrough.mp4`} type="video/mp4" />
          Your browser does not support video playback.
        </video>
        <details className="mx-auto mt-5 max-w-4xl rounded-xl border border-forest/20 px-5 py-4 text-left">
          <summary className="cursor-pointer font-semibold text-forest">Read the walkthrough</summary>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li><strong>Registration.</strong> Select Register and enter your name, username, email, and password. Add a referral code if you have one.</li>
            <li><strong>Login.</strong> Enter your email or username and password. Enter your verification code if 2FA is enabled.</li>
            <li><strong>Deposit.</strong> Choose a method, enter a simulated amount, and select Payment Completed (Simulation). Upload a fictional PNG or JPEG slip and select Done. The deposit stays pending until staff approve it.</li>
            <li><strong>Investment.</strong> Select an available plan. Choose the Deposit Wallet or Bonus Wallet, enter an amount, review the request, and confirm.</li>
            <li><strong>Withdrawal.</strong> Select a method and choose the Deposit, Interest, or Referral Wallet. Review the amount and any simulated fee, then confirm and check Withdrawal History.</li>
          </ol>
        </details>
      </section>

      <Pricing />

      <section className={`${wrap} relative text-center`}>
        <div className={blob('-left-40 top-0 bg-sage')} />
        <h2 className={`${title} mx-auto max-w-md`}>Think beyond the next trade</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            ['Trading', 'topic-trading.webp', 'Practise reading market movements and compare hypothetical trading decisions.'],
            ['Asset Management', 'topic-asset-management.webp', 'Explore how allocation and diversification can shape a simulated portfolio.'],
            ['Crypto Mining', 'topic-crypto-mining.webp', 'Learn how mining supports some blockchain networks and what affects its costs.'],
          ].map(([name, image, description]) => (
            <article key={name} className="flex flex-col overflow-hidden rounded-xl border border-forest/40 bg-white">
              <img src={`${import.meta.env.BASE_URL}images/${image}`} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
              <div className="p-5">
                <h3 className="text-xl text-forest">{name}</h3>
                <p className="mt-2 text-sm">{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={`${wrap} relative grid items-center gap-10 md:gap-14 md:grid-cols-2`}>
        <div className={blob('-right-40 top-20 bg-gold/20')} />
        <div>
          <p className={label}>Why BridgeFunds</p>
          <h2 className={title}>Make the strategy simple</h2>
          <p className="mt-4">Use a single simulation to compare investment choices and see how they affect a hypothetical portfolio.</p>
          <ul className="my-6 space-y-3 font-bold text-ink">
            {['Define an investment objective', 'Identify the risks involved', 'Review the hypothetical outcome'].map((item) => (
              <li key={item} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage text-sm text-brand" aria-hidden="true">✔</span>{item}</li>
            ))}
          </ul>
          <Link to="/about" className={outline}>Learn more</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            ['↗', 'Compare Market Conditions', 'See how the same portfolio might behave in different markets.'],
            ['▦', 'Diversify Your Allocation', 'Explore how spreading exposure across assets changes the outcome.'],
            ['◇', 'Understand Risk', 'Identify where a decision could expose a hypothetical portfolio to loss.'],
            ['✓', 'Review Your Decisions', 'Use the results to trace which assumptions mattered most.'],
          ].map(([icon, name, text], n) => (
            <article key={name} className={`rounded-xl border border-forest/40 bg-white p-5 ${n % 2 === 0 ? 'sm:translate-y-5' : ''}`}>
              <span aria-hidden="true" className="text-xl font-bold text-forest">{icon}</span>
              <h3 className="mt-2 text-lg text-forest">{name}</h3>
              <p className="mt-2 text-sm">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-b from-sage/60 from-30% to-white to-30%">
        <div className={wrap}>
          <h2 className={`${title} max-w-md`}>Meet Our Leadership Team</h2>
          <figure className="mx-auto mt-6 max-w-[16rem]">
            <img src={`${import.meta.env.BASE_URL}images/alexander-leo.jpg`} alt="" loading="lazy" width="896" height="1280"
              className="block h-auto w-full rounded-lg" />
            <figcaption className="mt-3">
              <strong className="block text-ink">Alexander Leo</strong>
              <span className="text-sm">CEO</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className={`${wrap} text-center`}>
        <p className={label}>Our approach</p>
        <h2 className={`${title} mx-auto max-w-2xl`}>Build your investing skills with BridgeFunds</h2>
        <div className="mx-auto mt-8 grid max-w-3xl gap-x-10 sm:grid-cols-2">
          {[
            ['Strategic Vision', 'Explore different strategies and choose scenarios that support your learning goals.'],
            ['Dependable Support', 'Use the walkthroughs and contact the support team when you need help.'],
            ['Steady Progress', 'Practise regularly and see how the same strategy behaves under different conditions.'],
            ['Careful Execution', 'Check your assumptions and review each simulated decision before moving on.'],
          ].map(([name, text]) => (
            <div key={name} className="border-b border-forest/35 px-4 py-6">
              <h3 className="text-xl text-ink">{name}</h3>
              <p className="mt-2 text-base">{text}</p>
            </div>
          ))}
        </div>
        <Link to="/register" className={`${dark} mt-8`}>Get Started</Link>
      </section>

      <section className={`${wrap} text-center`}>
        <h2 className="text-3xl text-ink md:text-4xl">Start learning with BridgeFunds</h2>
        <figure className="mx-auto mt-8 grid max-w-3xl overflow-hidden rounded-2xl border border-forest/40 bg-white text-left sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <img src={`${import.meta.env.BASE_URL}images/learning-statement.jpg`} alt="" loading="lazy" width="736" height="1051"
            className="aspect-[4/3] h-full w-full object-cover object-top sm:aspect-auto" />
          <div className="self-center p-6 sm:p-8">
            <span aria-hidden="true" className="text-5xl leading-none text-brand">“</span>
            <blockquote className="text-lg text-ink">
              <p>Everyone should have room to learn how investing works. BridgeFunds gives you a place to practise with simulated USDT and build confidence at your own pace.</p>
            </blockquote>
            <figcaption className="mt-4 font-semibold text-forest">BridgeFunds education team</figcaption>
            <Link className="mt-3 inline-block text-sm underline" to="/important-disclosure">Important Disclosure</Link>
          </div>
        </figure>
      </section>

      <section className="relative isolate overflow-hidden bg-forest-dark text-center text-white">
        <PublicImage name="Closing banner" decorative className="absolute inset-0 h-full opacity-25" />
        <div className="relative px-5 py-20 md:py-32">
          <h2 className="text-4xl md:text-5xl">Build your investment knowledge</h2>
          <p className="my-5">Explore portfolios, risk, and hypothetical outcomes with simulated USDT.</p>
          <Link to="/register" className="inline-block rounded-full bg-gold px-8 py-3 font-bold transition hover:bg-white hover:text-ink">Register</Link>
        </div>
      </section>
    </div>
  )
}
