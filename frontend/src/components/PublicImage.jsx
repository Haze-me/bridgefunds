export default function PublicImage({ name, src, alt = '', decorative = false, className = '' }) {
  if (src) return <img src={src} alt={alt} className={`w-full object-cover ${className}`} />

  return (
    <div aria-hidden={decorative || undefined}
      className={`grid min-h-20 w-full place-items-center border border-dashed border-gold bg-sage/70 text-forest ${className}`}>
      {!decorative && <span className="px-3 py-2 text-center text-sm font-semibold">Image placeholder · {name}</span>}
    </div>
  )
}
