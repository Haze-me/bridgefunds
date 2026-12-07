// Home page, section by section in the order of the original design.
import { Link } from 'react-router-dom'
import Slider from '../components/Slider'
import { Pricing } from '../components/ui'

const wrap = 'mx-auto max-w-[1180px] px-5 py-14 md:py-20'
const title = 'text-4xl md:text-5xl text-ink'
const dark = 'inline-block rounded-full bg-ink px-8 py-3 font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-brand hover:shadow-lg'
const outline = 'inline-block rounded-full border-2 border-ink px-8 py-3 font-bold text-ink transition duration-200 hover:bg-ink hover:text-white'
const label = 'mb-3 text-sm font-bold uppercase tracking-widest text-brand'
const blob = (side) => `pointer-events-none absolute -z-10 h-96 w-96 rounded-full blur-3xl ${side}`

const Box = ({ name, text = 'Short sample description. Replace with your own.', icon }) => (
  <article className="h-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
    {icon && <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl" aria-hidden="true">{icon}</div>}
    <h3 className="text-xl text-ink">{name}</h3>
    <p className="mt-3 text-base leading-relaxed">{text}</p>
  </article>
)

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden">
      <Slider />

      <section className={`${wrap} grid items-center gap-10 md:gap-14 md:grid-cols-2`}>
        <div className="relative">
          <div className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-2xl bg-blue-100 md:block" aria-hidden="true" />
          <img src="/images/study.jpg" alt="Learners studying together" className="relative aspect-[4/3] w-full rounded-2xl object-cover shadow-xl" />
        </div>
        <div>
          <p className={label}>About us</p>
          <h2 className={title}>"HazeMobile"</h2>
          <p className="my-5">HazeMobile is a tutorial provider with guided lessons in practical digital skills.</p>
          <p className="mb-8">Replace this paragraph with your story, experience and what learners can expect.</p>
          <Link to="/about" className={outline}>Know more about us</Link>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-10 md:gap-14 md:grid-cols-2`}>
        <div>
          <h2 className="text-4xl text-ink md:text-6xl">HazeMobile</h2>
          <p className="mt-3 text-sm font-bold uppercase tracking-widest text-brand">Practise &nbsp; · &nbsp; Learn</p>
          <p className="my-6">A learning space with structured courses, practice files and support for every stage.</p>
          <Link to="/register" className={dark}>Start Learning</Link>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[['00+', 'Lessons'], ['00+', 'Courses'], ['0.0', 'Learner rating']].map(([value, label]) => (
              <div key={label} className="rounded-xl bg-white p-4 shadow-sm"><h3 className="text-3xl text-brand">{value}</h3><p className="text-sm">{label}</p></div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-blue-100 px-6 pt-10">
          <img src="/images/phone.svg" alt="Lessons on a phone" className="mx-auto w-56 sm:w-72" />
        </div>
      </section>

      <section className={`${wrap} grid gap-4 text-center sm:grid-cols-3 sm:gap-8`}>
        {[['📊', 'Dashboard'], ['🔄', 'Course Switch'], ['⚡', 'Quick Enrollment']].map(([icon, name]) => (
          <div key={name} className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:block sm:p-8 sm:text-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-3xl sm:mx-auto sm:h-20 sm:w-20 sm:text-4xl" aria-hidden="true">{icon}</div>
            <h3 className="text-xl text-ink sm:mt-5">{name}</h3>
          </div>
        ))}
      </section>

      <section className="bg-gradient-to-br from-ink to-[#16233f] text-white">
        <div className={`${wrap} text-center md:text-left`}>
          <h2 className="mx-auto max-w-md text-4xl md:mx-0 md:text-5xl">Learn anywhere, anytime</h2>
          <p className="mx-auto my-6 max-w-md text-slate-300 md:mx-0">Our lessons work for new and experienced learners, on any device.</p>
          <Link to="/register" className="inline-block rounded-full bg-white px-8 py-3 font-bold text-ink transition hover:bg-brand hover:text-white">Start Learning</Link>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-5 py-16 md:py-24 text-center">
        <span className="font-display text-6xl leading-none text-brand" aria-hidden="true">“</span>
        <p className="text-2xl leading-relaxed text-ink">Sample quote: describe your teaching approach in your own words here.</p>
        <p className="mt-6 font-bold text-ink">Instructor One</p>
        <p className="text-base">Lead Tutor</p>
      </section>

      <section className={`${wrap} text-center`}>
        <p className={label}>Support</p>
        <h2 className="text-3xl text-ink md:text-4xl">How to get started</h2>
        <p className="my-4">Having issues with registration, login or enrolling?</p>
        <Link to="/contact" className={outline}>Contact support</Link>
        <img src="/images/books.jpg" alt="Books and a laptop" className="mt-12 h-64 w-full rounded-2xl object-cover shadow-xl sm:h-[420px]" />
      </section>

      <Pricing />

      <section className={`${wrap} relative text-center`}>
        <div className={blob('-left-40 top-0 bg-sky-200')} />
        <p className={label}>Courses</p>
        <h2 className={`${title} mx-auto max-w-lg`}>We look beyond today for our learners</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          <Box icon="📱" name="Mobile Basics" />
          <Box icon="💻" name="Web Development" />
          <Box icon="🎨" name="UI Design" />
        </div>
      </section>

      <section className={`${wrap} relative grid items-center gap-10 md:gap-14 md:grid-cols-2`}>
        <div className={blob('-right-40 top-20 bg-amber-100')} />
        <div>
          <p className={label}>Why us</p>
          <h2 className={title}>The heart of our approach is simple</h2>
          <ul className="my-6 space-y-3 font-bold text-ink">
            {['Self-paced lessons', 'Secure accounts', 'Easy dashboard'].map((item) => (
              <li key={item} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-sm text-brand" aria-hidden="true">✔</span>{item}</li>
            ))}
          </ul>
          <Link to="/about" className={outline}>Know more</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {['Flexible Access', 'Structured Lessons', 'Varied Learning Paths', 'Clear Feedback'].map((name, n) => (
            <div key={name} className={n % 2 ? 'sm:translate-y-6' : ''}><Box icon="✓" name={name} /></div>
          ))}
        </div>
      </section>

      <section className={`${wrap} text-center`}>
        <p className={label}>Our team</p>
        <h2 className={`${title} mx-auto max-w-md`}>Meet Our Teaching Team.</h2>
        <figure className="mx-auto mt-10 w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200 bg-white pb-6 text-center shadow-sm">
          <img src="/images/tutor.svg" alt="" className="w-full" />
          <figcaption className="mt-4"><strong className="text-ink">Instructor One</strong><br />Lead Tutor</figcaption>
        </figure>
      </section>

      <section className={`${wrap} text-center`}>
        <p className={label}>Consistent Support</p>
        <h2 className={`${title} mx-auto max-w-2xl`}>Partner with HazeMobile for steady progress</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {['Clear Vision', 'Steady Progress', 'Dependable Help', 'Careful Teaching'].map((name) => (
            <div key={name} className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm sm:p-8 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
              <div className="mb-4 h-1 w-10 rounded bg-brand" />
              <h3 className="text-xl text-ink">{name}</h3>
              <p className="mt-2 text-base">Short sample description. Replace with your own.</p>
            </div>
          ))}
        </div>
        <Link to="/register" className={`${dark} mt-10`}>Get Started</Link>
      </section>

      <section className={`${wrap} text-center`}>
        <p className={label}>Testimonials</p>
        <h2 className="text-3xl text-ink md:text-4xl">Start learning with HazeMobile</h2>
        <blockquote className="mx-auto mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-lg sm:p-10">
          <p>“Sample testimonial: replace with a real learner's words, used with their permission.”</p>
          <footer className="mt-4 font-bold text-ink">Learner name</footer>
        </blockquote>
      </section>

      <section className="bg-cover bg-center text-center text-white" style={{ backgroundImage: 'linear-gradient(#0008, #0008), url(/images/classroom.jpg)' }}>
        <div className="px-5 py-20 md:py-32">
          <h2 className="text-4xl md:text-5xl">More than just a tutorial site</h2>
          <p className="my-5">Projects, mentoring and a community to learn with.</p>
          <Link to="/register" className="inline-block rounded-full bg-brand px-8 py-3 font-bold transition hover:bg-white hover:text-ink">Dive In</Link>
        </div>
      </section>
    </div>
  )
}
