import { Link } from 'react-router-dom'
import { Button, Eyebrow, Img, card, photo, tile, wrap } from '../components/ui'

const points = [
  ['🌱', 'Project-based learning', 'Understand a topic by building something with it.'],
  ['🤝', 'Community study', 'Learn alongside others and share progress.'],
  ['👁', 'Active mentoring', 'Tutors give feedback on your practice work.'],
]
const rows = [
  ['coding', 'A diversified mix of topics', 'Combine several subjects to build a well-rounded skill set.'],
  ['study', 'Learn from real projects', 'Practise on examples modelled on everyday work.'],
  ['books', 'Harness the power of practice', 'Small, regular sessions help new skills stick.'],
  ['graduation', 'Safety & Privacy', 'Describe how you look after learner accounts and data.'],
]

export default function Program() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <Img name="coding" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Our programme</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">We bring in-depth insight into practical skills</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register" className="rounded-full bg-gold px-9 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Enroll Now</Link>
            <Link to="/plan" className="rounded-full border-2 border-white px-9 py-3 font-bold text-white transition hover:bg-white hover:text-ink">View Packages</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
        <div>
          <Eyebrow>Why us</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Learn with an edge</h2>
          <p className="my-6">Our aim is to have a positive impact on every learner, with lessons shaped by real practice.</p>
          <Button>Enroll Now</Button>
        </div>
        <div className="space-y-4">
          {points.map(([icon, name, text]) => (
            <div key={name} className={`${card} flex items-center gap-5 p-6`}>
              <span className={`${tile} h-16 w-16 text-3xl`} aria-hidden="true">{icon}</span>
              <div><h3 className="text-xl text-ink">{name}</h3><p className="mt-1 text-base">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-white">
        <div className={`${wrap} py-14 md:py-20`}>
          <div className="text-center">
            <Eyebrow>What you will learn</Eyebrow>
            <h2 className="mx-auto max-w-xl text-3xl text-ink md:text-4xl">A programme built around practice</h2>
          </div>
          <div className="mt-12 space-y-14 md:space-y-20">
            {rows.map(([image, name, text], n) => (
              <section key={name} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <div className={n % 2 ? 'md:order-2' : ''}>
                  <span className="font-display text-5xl font-bold text-gold/70">{String(n + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-3xl text-ink md:text-4xl">{name}</h3>
                  <p className="my-5">{text}</p>
                  <Button>Enroll Now</Button>
                </div>
                <Img name={image} className={`aspect-[4/3] ${photo}`} />
              </section>
            ))}
          </div>
        </div>
      </div>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="mx-auto max-w-xl text-3xl md:text-4xl">Ready to start the programme?</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">Pick a package, create your account and begin your first lesson.</p>
          <Link to="/register" className="mt-8 inline-block rounded-full bg-white px-9 py-3 font-bold text-ink transition hover:bg-sage hover:text-ink">Enroll Now</Link>
        </div>
      </section>
    </>
  )
}
