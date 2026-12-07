import { Link } from 'react-router-dom'
import { Button, Eyebrow, card, tile, wrap } from '../components/ui'
import { site } from '../data/site'

const requirements = [
  ['📚', 'Complete your lessons', 'Complete all lessons and practice tasks in your course.'],
  ['✅', 'Completion only', 'The certificate confirms course completion only.'],
  ['ℹ️', 'Not an accredited qualification', 'It is not an accredited qualification or licence.'],
]

// A sample certificate drawn with CSS, so learners can see what to expect.
function SampleCertificate() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-3 -rotate-2 rounded-3xl bg-blue-100" aria-hidden="true" />
      <div className="relative rounded-2xl border-4 border-double border-brand/40 bg-white p-8 text-center shadow-xl sm:p-10">
        <p className="font-display text-sm font-bold uppercase tracking-widest text-brand">▲ {site.name}</p>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-slate-500">Certificate of Completion</p>
        <p className="mt-6 text-sm">This certifies that</p>
        <p className="mt-2 border-b border-slate-300 pb-2 font-display text-2xl font-bold text-ink">Learner Name</p>
        <p className="mt-4 text-sm">has completed the course</p>
        <p className="mt-2 font-display text-lg font-bold text-ink">Course Title</p>
        <div className="mt-8 flex items-end justify-between gap-6 text-xs text-slate-500">
          <span className="flex-1 border-t border-slate-300 pt-2">Date</span>
          <span className="flex-1 border-t border-slate-300 pt-2">Instructor</span>
        </div>
      </div>
      <figcaption className="relative mt-5 text-center text-sm">Sample layout only. Your certificate will carry your own name and course.</figcaption>
    </figure>
  )
}

export default function Certificate() {
  return (
    <>
      <section className="bg-gradient-to-br from-ink to-[#16233f] text-white">
        <div className={`${wrap} py-14 md:py-24`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-300">Recognition</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-5xl">Certificate of Completion</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">Recognition for finishing a HazeMobile course.</p>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <Eyebrow>What to know</Eyebrow>
          <h2 className="text-3xl text-ink md:text-4xl">How you earn your certificate</h2>
          <ol className="mt-8 space-y-4">
            {requirements.map(([icon, name, text]) => (
              <li key={name} className={`${card} flex items-center gap-5 p-5`}>
                <span className={`${tile} h-14 w-14 text-2xl`} aria-hidden="true">{icon}</span>
                <div><h3 className="text-lg text-ink">{name}</h3><p className="mt-1 text-base">{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <SampleCertificate />
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-14 text-center md:py-20`}>
          <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Ready to start a course?</h2>
          <p className="mx-auto my-5 max-w-lg">Choose a package and begin your first lesson.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button>Enroll Now</Button>
            <Link to="/important-disclosure" className="rounded-full border-2 border-ink px-8 py-3 font-bold text-ink transition hover:bg-ink hover:text-white">Important Disclosure</Link>
          </div>
        </div>
      </section>
    </>
  )
}
