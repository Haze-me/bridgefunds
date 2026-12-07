import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { image as photo } from '../data/images'

const slides = [
  ['classroom', 'Unlock New Skills. Learn with Confidence.', 'HazeMobile offers guided tutorials for beginners and experienced learners.'],
  ['coding', 'Diversify Your Skills. Explore Many Topics.', 'Mobile, web, design and more, all in one place.'],
  ['graduation', 'Tutorials and Beyond. Build Your Future.', 'Follow structured lessons and practise as you go.'],
]

export default function Slider() {
  const [current, setCurrent] = useState(0)

  // Move to the next slide every 5 seconds; restarts after a manual choice.
  useEffect(() => {
    const timer = setTimeout(() => setCurrent((current + 1) % slides.length), 5000)
    return () => clearTimeout(timer)
  }, [current])

  return (
    <section className="relative h-[560px] overflow-hidden md:h-[640px] bg-forest text-white">
      {slides.map(([image], n) => (
        <img key={image} src={photo(image)} alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${n === current ? 'opacity-100' : 'opacity-0'}`} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/85 to-forest-dark/20" />
      <div className="relative mx-auto flex h-full max-w-[1180px] flex-col justify-center px-5">
        <div key={current}>
        <h1 className="max-w-2xl text-4xl leading-tight md:text-6xl">{slides[current][1]}</h1>
        <p className="mt-5 max-w-xl">{slides[current][2]}</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/register" className="rounded-full bg-gold px-10 py-3 font-bold text-ink transition hover:bg-white hover:text-ink">Register</Link>
          <Link to="/login" className="rounded-full border-2 border-white px-10 py-3 font-bold text-white transition hover:bg-white hover:text-ink">Login</Link>
        </div>
      </div>
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
        {slides.map(([image], n) => (
          <button key={image} onClick={() => setCurrent(n)} aria-label={`Slide ${n + 1}`}
            className={`h-2.5 rounded-full transition-all duration-300 ${n === current ? 'w-8 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/70'}`} />
        ))}
      </div>
    </section>
  )
}
