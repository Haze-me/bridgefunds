import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Brand from './Brand'
import MenuToggle from './MenuToggle'
import { PortalChat } from './PortalChrome'
import { footerLinks, nav, officeMapLink, site } from '../data/site'

const linkClass = ({ isActive }) => `block py-3 xl:py-0 ${isActive ? 'text-gold' : 'hover:text-white'}`

function Dropdown({ label, items, expanded, setDropdown }) {
  const ref = useRef(null)
  const trigger = useRef(null)
  const menuId = 'public-' + label.toLowerCase()

  useEffect(() => {
    if (!expanded) return
    function dismiss(event) {
      if (!ref.current?.contains(event.target)) setDropdown(null)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [expanded, setDropdown])
  const { pathname } = useLocation()
  const active = items.some(([, to]) => to === pathname)

  return (
    <div ref={ref} className="relative" onKeyDown={event => {
      if (expanded && event.key === 'Escape') {
        event.stopPropagation()
        setDropdown(null)
        trigger.current?.focus()
      }
    }}>
      <button ref={trigger} type="button" aria-expanded={expanded} aria-controls={menuId}
        onClick={() => setDropdown(expanded ? null : label)} className={`w-full py-3 text-left font-bold uppercase xl:w-auto xl:py-0 ${active ? 'text-gold' : 'hover:text-white'}`}>
        {label} <span aria-hidden="true">{expanded ? '▾' : '▸'}</span>
      </button>
      <div id={menuId} hidden={!expanded} className={`mb-2 ml-1 border-l border-white/15 pl-4 xl:m-0 xl:border-0 xl:absolute xl:z-30 ${label === 'Account' ? 'xl:right-0' : 'xl:left-0'} xl:top-full xl:pl-0 xl:pt-3`}>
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
  const [dropdown, setDropdown] = useState(null)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    setDropdown(null)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <header className={`sticky top-0 border-b border-white/10 bg-forest text-base text-white shadow-md ${open ? 'z-40 xl:z-20' : 'z-20'}`}>
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4 px-5 py-4 xl:flex-nowrap xl:gap-10">
          <Link to="/" className="shrink-0"><Brand onDark /></Link>
          <MenuToggle controls="public-navigation" open={open} className="xl:hidden" onClick={() => {
            setOpen(!open)
            setDropdown(null)
          }} />
          <nav id="public-navigation" aria-label="Main navigation" onClick={event => {
            if (event.target.closest('a')) {
              setOpen(false)
              setDropdown(null)
            }
          }} className={`${open ? 'flex' : 'hidden'} font-nav max-h-[calc(100dvh-5.5rem)] w-full flex-col divide-y divide-white/10 overflow-y-auto border-t border-white/10 pb-16 text-[15px] font-bold uppercase text-white/80 xl:flex xl:max-h-none xl:max-w-[900px] xl:flex-row xl:flex-wrap xl:items-center xl:gap-x-9 xl:gap-y-4 xl:divide-y-0 xl:overflow-visible xl:pb-0 xl:border-0 xl:text-[14px] xl:text-sage`}>
            {nav.map(([label, to]) => (Array.isArray(to)
              ? <Dropdown key={label} label={label} items={to} expanded={dropdown === label} setDropdown={setDropdown} />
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
              <Link to="/how-to-enroll" className="block hover:text-brand">Guide</Link>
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
            <address className="space-y-3 leading-relaxed not-italic text-ink/75">
              {site.offices.map(({ city, address }) => (
                <a key={city} href={officeMapLink(address)} target="_blank" rel="noopener noreferrer" className="block hover:underline">
                  {address}
                </a>
              ))}
            </address>
            <a href={`mailto:${site.supportEmail}`} className="mt-5 block text-ink/75 [overflow-wrap:anywhere] hover:underline">{site.supportEmail}</a>
            <Link to="/account/support" className="mt-2 block text-brand hover:underline">Support tickets</Link>
          </div>
        </div>
        <p className="border-t border-ink/10 px-5 pb-22 pt-6 text-center text-sm sm:py-6">Copyright © {new Date().getFullYear()} {site.name}</p>
      </footer>
      <PortalChat publicPage />
    </>
  )
}
