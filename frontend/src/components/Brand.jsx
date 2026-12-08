import { site } from '../data/site'

const mark = `${import.meta.env.BASE_URL}bridgefunds-mark.svg`

export function BrandMark({ className = 'size-9' }) {
  return <img src={mark} alt="" width="48" height="48" className={`shrink-0 ${className}`} />
}

export default function Brand({ onDark = false }) {
  return (
    <span className="inline-flex items-center gap-2 align-middle" role="img" aria-label={site.name}>
      <BrandMark />
      <span aria-hidden="true" className={`whitespace-nowrap font-display text-xl font-extrabold leading-none tracking-tight sm:text-2xl ${onDark ? 'text-paper' : 'text-forest'}`}>
        Bridge<span className={`italic ${onDark ? 'text-gold' : 'text-forest underline decoration-gold decoration-2 underline-offset-4'}`}>Funds</span>
      </span>
    </span>
  )
}
