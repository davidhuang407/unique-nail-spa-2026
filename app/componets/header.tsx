'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type MouseEvent } from 'react'
import { navigation, salon } from '@/constant/salon'

export default function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false)
    if (pathname !== '/' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        document.getElementById('menu-toggle')?.focus()
      }
    }}>
      <div className="shell header-inner">
        <Link className="wordmark" href="/" onClick={handleHomeClick}>
          <span className="brand-mark" aria-hidden="true">U</span>
          <span>{salon.name}</span>
        </Link>
        <button
          type="button"
          id="menu-toggle"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
          <span className={open ? 'menu-icon is-open' : 'menu-icon'} aria-hidden="true" />
        </button>
        <nav id="site-nav" className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Main navigation">
          {navigation.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={href === '/' ? handleHomeClick : () => setOpen(false)}>
              {label}
            </Link>
          ))}
          <a className="button button-primary mobile-call" href={salon.phoneHref}>Call {salon.phone}</a>
        </nav>
        <a className="button button-outline header-directions" href={salon.directions}>Directions</a>
        <a className="button button-primary header-call" href={salon.phoneHref}>Call {salon.phone}</a>
      </div>
    </header>
  )
}
