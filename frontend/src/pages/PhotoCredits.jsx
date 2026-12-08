import { Link } from 'react-router-dom'
import { Eyebrow, wrap } from '../components/ui'
import { credits, image } from '../data/images'

// credits are listed in the same order as the photos in data/images.js
const files = ['classroom', 'coding', 'graduation', 'study', 'books']

export default function PhotoCredits() {
  return (
    <>
      <section className="bg-gradient-to-br from-forest to-forest-dark text-white">
        <div className={`${wrap} py-12 md:py-20`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-gold">Attribution</p>
          <h1 className="text-4xl md:text-5xl">Photo Credits</h1>
          <p className="mt-5 max-w-2xl text-base text-white/75 md:text-lg">Photos from Wikimedia Commons, resized and cropped to fit this site. Thank you to the photographers who share their work.</p>
        </div>
      </section>

      <section className={`${wrap} py-12 md:py-16`}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-5">
          <div>
            <Eyebrow>Images used on this site</Eyebrow>
            <h2 className="text-2xl text-ink md:text-3xl">{credits.length} photographs</h2>
          </div>
          <p className="text-sm">Each licence links to its terms.</p>
        </div>

        <ul className="grid gap-6 md:grid-cols-2">
          {credits.map(([title, author, [licence, url], source], n) => (
            <li key={title} className="group flex overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
              <div className="relative w-28 shrink-0 overflow-hidden sm:w-48">
                <img src={image(files[n])} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-forest font-display text-xs font-bold text-gold sm:left-3 sm:top-3 sm:h-8 sm:w-8 sm:text-sm">{n + 1}</span>
              </div>
              <div className="flex min-h-36 min-w-0 flex-1 flex-col p-4 text-sm sm:min-h-0 sm:p-6">
                <a href={source} className="font-display text-base font-bold leading-snug text-ink hover:text-brand md:text-lg">{title}</a>
                <p className="mt-2"><span className="text-ink/60">Photographer</span><br />{author}</p>
                <p className="mt-auto pt-4">
                  {url
                    ? <a href={url} className="inline-block rounded-full bg-sage px-3 py-1 text-xs font-bold text-brand transition hover:bg-forest hover:text-white">{licence}</a>
                    : <span className="inline-block rounded-full bg-sage px-3 py-1 text-xs font-bold text-brand">{licence}</span>}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center text-sm">
          Questions about an image? <Link to="/contact" className="font-bold text-brand underline-offset-4 hover:underline">Contact us</Link>.
        </p>
      </section>
    </>
  )
}
