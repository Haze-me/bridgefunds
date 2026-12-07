// Text-only pages, laid out like the original disclosure page.
import { Link } from 'react-router-dom'
import { wrap } from '../components/ui'

const Document = ({ eyebrow, title, intro, points, icon }) => (
  <>
    <section className="bg-gradient-to-br from-ink to-[#16233f] text-white">
      <div className={`${wrap} py-14 md:py-24`}>
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-300">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl leading-tight md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-300">{intro}</p>
      </div>
    </section>

    <section className="mx-auto max-w-3xl px-5 py-12 text-base md:py-16">
      <ol className="space-y-4">
        {points.map((point, n) => (
          <li key={point} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-display font-bold text-brand">{n + 1}</span>
            <p className="pt-1.5 text-ink">{point}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-4">
          <span className="text-3xl" aria-hidden="true">{icon}</span>
          <p className="font-bold text-ink">Questions about this page? Get in touch and we will be happy to help.</p>
        </div>
        <Link to="/contact" className="shrink-0 rounded-full bg-ink px-7 py-2.5 font-bold text-white transition hover:bg-brand">Contact us</Link>
      </div>
    </section>
  </>
)

export const Disclosure = () => (
  <Document key="disclosure" eyebrow="Please read" icon="📄" title="Important Disclosure"
    intro="Please read before enrolling. This is sample text: replace it with your own terms."
    points={[
      'Our lessons are for education only.',
      'We do not guarantee jobs, income or results.',
      'Add your refund and cancellation policy here.',
      'Add your privacy policy here.',
    ]} />
)
