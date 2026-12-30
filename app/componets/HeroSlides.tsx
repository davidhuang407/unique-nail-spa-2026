'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { salon } from '@/constant/salon'

const SLIDE_MS = 6000
const MAX_STEPS = 4 // nails, storefront, nails, storefront, then rest on nails
const { photo } = salon.findUs
const CAPTION = 'Right of Brightwaters Village Deli'

export default function HeroSlides() {
  const [index, setIndex] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [reduced, setReduced] = useState(true)
  const [hidden, setHidden] = useState(false)
  const steps = useRef(0)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    const vis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => { mq.removeEventListener('change', sync); document.removeEventListener('visibilitychange', vis) }
  }, [])

  const auto = !reduced && !userPaused && !hover && !hidden
  useEffect(() => {
    if (!auto) return
    const t = window.setTimeout(() => {
      steps.current += 1
      if (steps.current >= MAX_STEPS) { setIndex(0); setUserPaused(true); return }
      setIndex(i => (i + 1) % 2)
    }, SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [auto, index])

  const pick = (i: number) => { setIndex(i); setUserPaused(true) }
  const showCaption = index === 1

  return (
    <div
      ref={rootRef}
      className="hero-slides"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onTouchStart={() => setUserPaused(true)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className={'hero-slide' + (index === 0 ? ' is-on' : '')} aria-hidden={index !== 0}>
        <Image src="/main-section-img.jpeg" alt="Two hands showing a glossy manicure with colorful nail art" fill priority sizes="(max-width: 820px) 100vw, 55vw" />
      </div>
      <div className={'hero-slide hero-slide-store' + (index === 1 ? ' is-on' : '')} aria-hidden={index !== 1}>
        <Image src={photo.src} alt={photo.alt} fill loading="lazy" fetchPriority="low" sizes="(max-width: 820px) 100vw, 55vw" />
        <p className="hero-caption">{CAPTION}</p>
      </div>
      <div className="hero-dots" role="group" aria-label="Hero photos" aria-live="off">
        <button type="button" onClick={() => pick(0)} aria-current={index === 0} aria-label="Show nail art photo"><span /></button>
        <button type="button" onClick={() => pick(1)} aria-current={index === 1} aria-label="Show our storefront photo"><span /></button>
        {!reduced ? (
          <button type="button" className="hero-pause" onClick={() => setUserPaused(p => !p)} aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}>
            {userPaused ? '▶' : '❚❚'}
          </button>
        ) : null}
      </div>
    </div>
  )
}
