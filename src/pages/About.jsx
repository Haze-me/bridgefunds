import { Button, Eyebrow, Img, card, photo, tile, wrap } from '../components/ui'

const strengths = [
  ['Independent thinking', 'Our tutors bring different viewpoints to each subject.'],
  ['A team to depend on', 'We build lasting relationships with our learners.'],
  ['Teaching excellence', 'We put clear, long-term understanding first.'],
  ['…with disciplined delivery', 'Structured lessons and careful feedback.'],
]

export default function About() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <Img name="study" className="absolute inset-0 h-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 to-forest-dark/40" />
        <div className={`${wrap} relative py-20 md:py-32`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">About us</p>
          <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Plus more ways to learn, practise and grow</h1>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-20`}>
        <div className="relative">
          <div className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-2xl bg-sage md:block" aria-hidden="true" />
          <Img name="classroom" className={`relative aspect-[4/5] ${photo}`} />
        </div>
        <div>
          <Eyebrow>Who we are</Eyebrow>
          <h2 className="text-3xl text-ink md:text-4xl">Because when you succeed, we all do.</h2>
          <p className="mt-6">We are committed to making learning approachable, not overwhelming.</p>
          <p className="mt-4">Technology should serve people, and our lessons are built that way.</p>
        </div>
      </section>

      <section className="bg-white">
        <div className={`${wrap} py-14 text-center md:py-20`}>
          <Eyebrow>Super reliable</Eyebrow>
          <h2 className="mx-auto max-w-2xl text-4xl text-ink md:text-5xl">Switch to HazeMobile today and experience the difference</h2>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 text-left md:grid-cols-2">
            {strengths.map(([name, text], n) => (
              <div key={name} className={`${card} flex gap-5 bg-paper p-7`}>
                <span className="font-display text-3xl font-bold text-gold/70">{String(n + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-xl text-ink">{name}</h3>
                  <p className="mt-2 text-base">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 py-12 md:grid-cols-5 md:gap-14 md:py-20`}>
        <div className="md:col-span-2">
          <Eyebrow>What we stand for</Eyebrow>
          <h2 className="text-4xl text-ink md:text-5xl">Our Belief</h2>
          <p className="mt-5">Everyone should have access to the same quality learning tools.</p>
        </div>
        <blockquote className="rounded-3xl bg-gradient-to-br from-forest-dark to-forest p-8 text-white shadow-xl md:col-span-3 md:p-12">
          <span className="font-display text-7xl leading-none text-gold" aria-hidden="true">“</span>
          <p className="font-display text-2xl leading-snug md:text-3xl">We are teachers, trusted with decisions that shape how people learn.</p>
          <footer className="mt-6 font-bold text-sage">Instructor One</footer>
        </blockquote>
      </section>

      <section className={`${wrap} grid gap-6 pb-12 md:grid-cols-2 md:gap-8 md:pb-20`}>
        {[['🎯', 'Vision', 'To be a trusted place to learn practical digital skills.'], ['🧭', 'Mission', 'To give learners the tools and guidance to reach their goals.']].map(([icon, name, text]) => (
          <div key={name} className={`${card} p-8 md:p-10`}>
            <span className={`${tile} mb-5 h-14 w-14 text-2xl`} aria-hidden="true">{icon}</span>
            <h2 className="text-3xl text-ink md:text-4xl">{name}</h2>
            <p className="mt-4">{text}</p>
          </div>
        ))}
      </section>

      <section className="bg-gradient-to-br from-forest to-forest-dark py-14 text-center text-white md:py-20">
        <div className={wrap}>
          <h2 className="text-4xl md:text-5xl">Give your skills the chance to grow</h2>
          <p className="mx-auto mt-5 max-w-2xl text-white/75">Sample text about your commitment to learners.</p>
        </div>
      </section>

      <section className={`${wrap} py-12 md:py-20`}>
        <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-sm md:p-12">
          <h3 className="text-3xl text-ink">How to get started</h3>
          <p className="my-5">Having issues with registration, login or enrolling?</p>
          <Button to="/contact">Contact support</Button>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 pb-12 md:grid-cols-2 md:gap-16 md:pb-20`}>
        <div>
          <Eyebrow>For everyone</Eyebrow>
          <h2 className="text-4xl text-ink">Learning solutions for every step in life</h2>
          <p className="mt-5">Courses for students, workers and career changers.</p>
        </div>
        <Img name="books" className={`aspect-[4/3] ${photo}`} />
      </section>

      <section className={`${wrap} grid items-center gap-10 pb-14 md:grid-cols-2 md:gap-16 md:pb-24`}>
        <Img name="study" className={`aspect-[4/3] ${photo}`} />
        <div>
          <Eyebrow>Young learners</Eyebrow>
          <h2 className="text-4xl text-ink">We have a place for our future generation</h2>
          <p className="my-5">Beginner courses for young learners, with a parent or guardian.</p>
          <Button>Enroll your child</Button>
        </div>
      </section>
    </>
  )
}
