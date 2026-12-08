import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Brand from './Brand'
import { PortalChat } from './PortalChrome'
import { footerLinks, nav, site } from '../data/site'

const linkClass = ({ isActive }) => `block py-3 xl:py-0 ${isActive ? 'text-gold' : 'hover:text-white'}`

// Opens on mouse hover, tap or keyboard focus. Always listed in the mobile menu.
function Dropdown({ label, items }) {
  const { pathname } = useLocation()
  const active = items.some(([, to]) => to === pathname)

  return (
    <div className="group relative">
      <button type="button" className={`w-full py-3 text-left font-bold uppercase xl:w-auto xl:py-0 ${active ? 'text-gold' : 'hover:text-white'}`}>
        {label} <span aria-hidden="true">▾</span>
      </button>
      <div className={`mb-2 ml-1 border-l border-white/15 pl-4 xl:m-0 xl:border-0 xl:absolute xl:z-30 ${label === 'Account' ? 'xl:right-0' : 'xl:left-0'} xl:top-full xl:hidden xl:pl-0 xl:pt-3 xl:group-focus-within:block xl:group-hover:block`}>
        <div className="flex flex-col text-[15px] xl:w-72 xl:bg-forest xl:py-2 xl:text-[17px] xl:shadow-lg">
          {items.map(([name, to]) => (
            to ? <NavLink key={to} to={to} className={(state) => `${linkClass(state)} xl:px-4 xl:py-2`}>{name}</NavLink>
              : <span key={name} aria-disabled="true" className="block py-3 text-white/60 xl:px-4 xl:py-2">{name}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
    document.activeElement?.blur() // closes an open dropdown
  }, [pathname])

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-white/10 bg-forest text-base text-white shadow-md">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4 px-5 py-4 xl:flex-nowrap xl:gap-10">
          <Link to="/" className="shrink-0"><Brand onDark /></Link>
          <button className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition-all ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-white transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition-all ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
          <nav className={`${open ? 'flex' : 'hidden'} font-nav max-h-[calc(100vh-5.5rem)] w-full flex-col divide-y divide-white/10 overflow-y-auto border-t border-white/10 pb-16 text-[15px] font-bold uppercase text-white/80 xl:flex xl:max-h-none xl:max-w-[900px] xl:flex-row xl:flex-wrap xl:items-center xl:gap-x-9 xl:gap-y-4 xl:divide-y-0 xl:overflow-visible xl:pb-0 xl:border-0 xl:text-[14px] xl:text-sage`}>
            {nav.map(([label, to]) => (Array.isArray(to)
              ? <Dropdown key={label} label={label} items={to} />
              : <NavLink key={to} to={to} className={linkClass}>{label}</NavLink>))}
            <Link to="/register" className="my-4 block rounded-full bg-white px-7 py-3 text-center text-ink xl:hidden">Get Started</Link>
          </nav>
          <Link to="/register" className="hidden w-36 shrink-0 rounded-full bg-white px-7 py-5 text-base font-bold leading-tight text-ink xl:block">Get Started</Link>
        </div>
      </header>

      <main><Outlet /></main>

      <footer className="border-t border-ink/10 bg-white text-base">
        <div className="mx-auto grid max-w-[1180px] gap-12 px-5 py-12 md:py-16 md:grid-cols-4">
          <div>
            <Link to="/"><Brand /></Link>
            <p className="mt-4">{site.tagline}</p>
          </div>
          <div>
            <h3 className="mb-5 text-lg text-ink">Explore</h3>
            <div className="space-y-2 text-ink">
              <Link to="/" className="block hover:text-brand">Home</Link>
              <Link to="/how-to-enroll" className="block hover:text-brand">Simulation Guide</Link>
              <Link to="/important-disclosure" className="block hover:text-brand">Important Disclosure</Link>
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-lg text-ink">Quick Links</h3>
            <div className="space-y-2">
              {footerLinks.map(([label, to]) => (
                to ? <Link key={to} to={to} className="block text-brand hover:underline">{label}</Link>
                  : <span key={label} aria-disabled="true" className="block text-ink/65">{label}</span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-lg text-ink">Get in touch</h3>
            <p>Get help with your simulation account.</p>
            <Link to="/account/support" className="mt-4 block text-brand hover:underline">Support tickets</Link>
          </div>
        </div>
        <p className="border-t border-ink/10 py-6 text-center text-sm">Copyright © {new Date().getFullYear()} {site.name} · <Link to="/photo-credits" className="underline">Photo credits</Link></p>
      </footer>
      <PortalChat publicPage />
    </>
  )
}
