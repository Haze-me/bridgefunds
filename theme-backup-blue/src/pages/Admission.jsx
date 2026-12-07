import { Link } from 'react-router-dom'
import { Button, Eyebrow, Img, card, photo, wrap } from '../components/ui'

const steps = [
  ['Choose a package', 'Pick the courses that fit your goals.'],
  ['Create your account', 'Register with your name and email.'],
  ['Start your first lesson', 'Study at the pace that suits you.'],
]
const standards = ['Guided practice', 'Mobile lessons', 'Web lessons', 'Design lessons', 'Career basics']

export default function Admission() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <Img name="books" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 to-black/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-300">Admission</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Ready to enroll?<br />We hope to meet you soon</h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-200">HazeMobile was built to give everyone practical learning tools, whether you are new or building on what you know.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-brand px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Register</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Packages</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-14 md:py-20`}>
        <div className="text-center">
          <Eyebrow>The process</Eyebrow>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Three simple steps to get started</h2>
        </div>
        <div className="relative mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          <div className="absolute left-[16%] right-[16%] top-14 hidden border-t-2 border-dashed border-blue-200 md:block" aria-hidden="true" />
          {steps.map(([name, text], n) => (
            <article key={name} className={`${card} relative p-8 text-center`}>
              <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand font-display text-lg font-bold text-white ring-8 ring-white">{n + 1}</span>
              <h3 className="text-xl text-ink">{name}</h3>
              <p className="mt-3 text-base">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
          <Img name="books" className={`aspect-[4/3] ${photo}`} />
          <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-blue-100 px-6 pt-10">
            <Img name="phone" className="mx-auto max-w-[15rem]" />
          </div>
        </div>
      </section>

      <section className={`${wrap} grid gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>What to expect</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Standards & Safety</h2>
          <p className="my-6">Describe your teaching standards and learner policies here.</p>
          <Button>Get Started</Button>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {standards.map((item) => (
            <li key={item} className={`${card} flex items-center gap-3 p-5 font-bold text-ink`}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm text-brand" aria-hidden="true">✔</span>{item}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-gradient-to-br from-ink to-[#16233f] py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready when you are</h2>
          <p className="mx-auto mt-4 max-w-lg text-slate-300">Create your account and begin your first lesson today.</p>
          <Link to="/register" className="mt-8 inline-block rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-brand hover:text-white">Create your account</Link>
        </div>
      </section>
    </>
  )
}
