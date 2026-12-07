'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { navigation, salon } from '@/constant/salon'

export default function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        document.getElementById('menu-toggle')?.focus()
      }
    }}>
      <div className="shell header-inner">
        <Link className="wordmark" href="/" onClick={() => setOpen(false)}>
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
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <a className="button button-primary mobile-call" href={salon.phoneHref}>Call {salon.phone}</a>
        </nav>
        <a className="button button-primary header-call" href={salon.phoneHref}>Call {salon.phone}</a>
      </div>
    </header>
  )
}
