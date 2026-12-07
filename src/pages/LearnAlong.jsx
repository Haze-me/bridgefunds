import { Link } from 'react-router-dom'
import { Eyebrow, Img, card, photo, tile, wrap } from '../components/ui'

const features = [
  ['📦', 'Learn Along', 'Follow an instructor and build the same project step by step.'],
  ['💻', 'Guided Projects', 'Each project is split into small tasks you can repeat.'],
  ['🎵', 'Progress Tools', 'Track what you have finished and what comes next.'],
]
const team = [['Instructor One', 'Lead Tutor'], ['Instructor Two', 'Course Designer'], ['Instructor Three', 'Student Support']]

export default function LearnAlong() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <Img name="coding" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">About us</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Learn by following along</h1>
          <p className="mt-6 max-w-xl text-lg text-white/80">Explore courses in mobile, web and design, and learn by following along.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Start learning</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Packages</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>How we began</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Our Story</h2>
          <p className="mt-6">Sample text about how HazeMobile began and why learning by following along works well for beginners.</p>
        </div>
        <Img name="study" className={`aspect-[4/3] ${photo}`} />
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-14 md:py-20`}>
          <div className="text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">Everything you need to learn step by step</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
            {features.map(([icon, name, text]) => (
              <div key={name} className={`${card} bg-paper p-8 text-center`}>
                <span className={`${tile} mx-auto mb-5 h-16 w-16 text-3xl`} aria-hidden="true">{icon}</span>
                <h3 className="text-xl text-ink">{name}</h3>
                <p className="mt-3 text-base">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} py-14 md:py-20`}>
        <div className="text-center">
          <Eyebrow>Our team</Eyebrow>
          <h2 className="mx-auto max-w-xl text-4xl text-ink md:text-5xl">Meet Our Teaching Team.</h2>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3 md:gap-8">
          {team.map(([name, role]) => (
            <figure key={name} className={`${card} overflow-hidden text-center`}>
              <Img name="tutor" className="aspect-[4/5]" />
              <figcaption className="py-5"><strong className="text-ink">{name}</strong><br />{role}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready to follow along?</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Create your account and start your first guided project.</p>
          <Link to="/register" className="mt-8 inline-block rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Start learning</Link>
        </div>
      </section>
    </>
  )
}
