'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { salon } from '@/constant/salon'

// Hide the fixed bar while the page's own Call + Directions pair is on screen.
export default function CallBar() {
  const pathname = usePathname()
  const [hidden, setHidden] = useState(false)
  const barRef = useRef<HTMLElement>(null)

  useEffect(() => {
    setHidden(false)
    const pairs = Array.from(document.querySelectorAll('.actions, .call-directions')).filter(
      (el) =>
        !el.closest('.call-bar, header, .site-nav') &&
        el.querySelector('a[href^="tel:"]') &&
        (el.querySelector('a[href*="google.com/maps"]') || el.closest('.book-block.is-full')),
    )
    if (!pairs.length) return
    const visible = new Set<Element>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        setHidden(visible.size > 0)
      },
      { threshold: 0.5 },
    )
    pairs.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    barRef.current?.toggleAttribute('inert', hidden)
  }, [hidden])

  return (
    <nav ref={barRef} className={hidden ? 'call-bar is-hidden' : 'call-bar'} aria-label="Call or get directions" aria-hidden={hidden || undefined}>
      <a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a>
      <a className="button button-outline" href={salon.directions}>Directions</a>
    </nav>
  )
}
