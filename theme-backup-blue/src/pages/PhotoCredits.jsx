import { Eyebrow, wrap } from '../components/ui'
import { credits, image } from '../data/images'

// credits are listed in the same order as the photos in data/images.js
const files = ['classroom', 'coding', 'graduation', 'study', 'books']

export default function PhotoCredits() {
  return (
    <>
      <section className="bg-gradient-to-br from-ink to-[#16233f] text-white">
        <div className={`${wrap} py-14 md:py-24`}>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-300">Attribution</p>
          <h1 className="text-4xl md:text-5xl">Photo Credits</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">Photos from Wikimedia Commons, resized and cropped to fit this site. Thank you to the photographers who share their work.</p>
        </div>
      </section>

      <section className={`${wrap} py-12 md:py-16`}>
        <Eyebrow>{credits.length} photos</Eyebrow>
        <ul className="grid gap-6 md:grid-cols-2">
          {credits.map(([title, author, [licence, url], source], n) => (
            <li key={title} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:flex-row">
              <img src={image(files[n])} alt="" loading="lazy" className="h-48 w-full object-cover sm:h-auto sm:w-44 sm:shrink-0" />
              <div className="flex flex-col p-6 text-base">
                <a href={source} className="font-display text-lg font-bold leading-snug text-ink hover:text-brand">{title}</a>
                <p className="mt-2">by {author}</p>
                <p className="mt-auto pt-4">
                  {url
                    ? <a href={url} className="inline-block rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-brand hover:bg-brand hover:text-white">{licence}</a>
                    : <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-brand">{licence}</span>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
