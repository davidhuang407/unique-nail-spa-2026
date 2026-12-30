'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { salon } from '@/constant/salon'
import { getSalonStatus } from '@/lib/hours'
import { track } from '@/lib/analytics'

// Testing hook: NEXT_PUBLIC_CALLPOPUP_TIME_SCALE=10 divides the 15/20/30/8 second thresholds by 10 (build-time).
const SCALE = Number(process.env.NEXT_PUBLIC_CALLPOPUP_TIME_SCALE) || 1

const DAY = 86_400_000
const SESSION_KEY = 'unp_popup_shown'
const SHOWN_KEY = 'unp_popup_shown_at'
const DISMISSED_KEY = 'unp_popup_dismissed_at'
const CALL_KEY = 'unp_call_tap_at'

const FLOOR_S = 15 / SCALE
const SERVICES_S = 20 / SCALE
const PRICE_S = 8 / SCALE
const HOME_S = 30 / SCALE
const IDLE_MS = 5000
const QUIET_MS = 1000
const GIVE_UP_MS = 60_000
const PRICE_SELECTOR = '.popular-menu, .menu-section'

type Trigger = 'services_menu' | 'home_scroll'
type Device = 'phone' | 'desktop'
type Shown = { trigger: Trigger; activeSeconds: number; text: string; path: string; device: Device }

const memory: Record<string, string> = {}

function read(kind: 'local' | 'session', key: string) {
  try {
    const value = (kind === 'local' ? window.localStorage : window.sessionStorage).getItem(key)
    if (value !== null) return value
  } catch {}
  return memory[kind + key] ?? null
}

function write(kind: 'local' | 'session', key: string, value: string) {
  memory[kind + key] = value
  try {
    ;(kind === 'local' ? window.localStorage : window.sessionStorage).setItem(key, value)
  } catch {}
}

function within(key: string, days: number) {
  const at = Number(read('local', key))
  return Boolean(at) && Date.now() - at < days * DAY
}

function cooledDown() {
  return !(read('session', SESSION_KEY) || within(SHOWN_KEY, 7) || within(DISMISSED_KEY, 30) || within(CALL_KEY, 30))
}

// Same 820px split as the sticky Call bar: at or under it the card sits above the bar, over it the card sits in the corner.
function deviceOf(): Device {
  return window.matchMedia('(max-width: 820px)').matches ? 'phone' : 'desktop'
}

function deviceOk() {
  return window.innerHeight >= (deviceOf() === 'phone' ? 600 : 480)
}

// Desktop has no sticky bar, so wait while the page's own Call button is mostly on screen.
function pageCallVisible() {
  return Array.from(document.querySelectorAll('.actions, .call-directions, .book-block')).some((el) => {
    if (el.closest('.call-popup, header, .site-nav, .call-bar') || !el.querySelector('a[href^="tel:"]')) return false
    const r = el.getBoundingClientRect()
    const shown = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)
    return r.height > 0 && shown >= r.height * 0.5
  })
}

function blocked() {
  if (deviceOf() === 'phone') {
    const bar = document.querySelector('.call-bar')
    if (!bar || bar.classList.contains('is-hidden')) return true
  } else if (pageCallVisible()) return true
  if (menuOpen()) return true
  if (document.querySelector('dialog[open], [aria-modal="true"]')) return true
  const el = document.activeElement
  return Boolean(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
}

// ?popup=preview shows the card at once on any screen for the owner; no analytics, no storage writes, and its Call button is inert (href #) so TrackClicks sends nothing.
function isPreview() {
  return new URLSearchParams(window.location.search).get('popup') === 'preview'
}

function menuOpen() {
  return Boolean(document.querySelector('.site-nav.is-open, #menu-toggle[aria-expanded="true"]'))
}

export default function CallPopup() {
  const pathname = usePathname()
  const [shown, setShown] = useState<Shown | null>(null)
  const [suspended, setSuspended] = useState(false)
  const [preview, setPreview] = useState(false)
  const [copied, setCopied] = useState(false)
  const [canCopy, setCanCopy] = useState(false)
  const cardRef = useRef<HTMLElement>(null)
  const shownAt = useRef(0)
  const recorded = useRef(false)
  const finished = useRef(false)
  const closed = useRef(false)
  const trigger = useRef<Trigger>('services_menu')

  // Any tel: tap anywhere (sticky bar, page, popup) silences the popup for 30 days.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!isPreview() && (e.target as Element | null)?.closest?.('a[href^="tel:"]')) write('local', CALL_KEY, String(Date.now()))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Trigger engine: counts active time, then waits for a quiet, unobstructed moment.
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/'
    if (isPreview()) {
      let text = ''
      try { text = getSalonStatus(new Date())?.text ?? '' } catch {}
      setPreview(true)
      setShown({ trigger: 'services_menu', activeSeconds: 0, text, path, device: deviceOf() })
      return
    }
    if (finished.current || (path !== '/' && path !== '/services') || !deviceOk() || !cooledDown()) return

    let active = 0
    let priceActive = 0
    let maxDepth = 0
    let lastInput = 0
    let lastMotion = 0
    let pendingSince = 0
    let pendingTrigger: Trigger | null = null
    let ticks = 0
    let timer: ReturnType<typeof setInterval> | undefined
    const priceVisible = new Set<Element>()

    const onInput = () => { lastInput = Date.now() }
    const onMotion = () => { lastInput = lastMotion = Date.now() }
    const onScroll = () => {
      onMotion()
      const doc = document.documentElement
      maxDepth = Math.max(maxDepth, (window.scrollY + window.innerHeight) / doc.scrollHeight)
    }
    const events: [string, () => void][] = [
      ['scroll', onScroll], ['wheel', onMotion], ['touchstart', onMotion], ['touchmove', onMotion],
      ['keydown', onInput], ['pointerdown', onInput], ['mousemove', onInput],
    ]

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const big = entry.intersectionRect.height >= window.innerHeight * 0.5
          if (entry.isIntersecting && (entry.intersectionRatio >= 0.5 || big)) priceVisible.add(entry.target)
          else priceVisible.delete(entry.target)
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    )

    const stop = () => {
      clearInterval(timer)
      observer.disconnect()
      events.forEach(([name, fn]) => document.removeEventListener(name, fn, true))
    }

    const fire = (trigger: Trigger) => {
      let status = null
      try { status = getSalonStatus(new Date()) } catch {}
      if (!status || !status.open) return false
      stop()
      finished.current = true
      setShown({ trigger, activeSeconds: Math.round(active), text: status.text, path, device: deviceOf() })
      return true
    }

    const tick = () => {
      ticks += 1
      if (!pendingTrigger) {
        if (document.hidden || Date.now() - lastInput > IDLE_MS) return
        active += 1
        if (priceVisible.size) priceActive += 1
        if (active < FLOOR_S) return
        if (path === '/services' && active >= SERVICES_S && priceActive >= PRICE_S) pendingTrigger = 'services_menu'
        else if (path === '/' && active >= HOME_S && maxDepth >= 0.6) pendingTrigger = 'home_scroll'
        if (!pendingTrigger) return
        pendingSince = Date.now()
      }
      if (ticks % 2) return
      if (Date.now() - pendingSince > GIVE_UP_MS) {
        stop()
        finished.current = true
        return
      }
      if (document.hidden || !deviceOk() || !cooledDown() || blocked()) return
      if (Date.now() - lastMotion < QUIET_MS) return
      fire(pendingTrigger)
    }

    const start = () => {
      events.forEach(([name, fn]) => document.addEventListener(name, fn, { capture: true, passive: true }))
      document.querySelectorAll(PRICE_SELECTOR).forEach((el) => observer.observe(el))
      onScroll()
      lastMotion = 0
      lastInput = Date.now()
      timer = setInterval(tick, 1000)
    }

    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      stop()
    }
  }, [pathname])

  const close = useCallback((method: 'close' | 'not_now' | 'escape') => {
    const card = cardRef.current
    const focusInside = Boolean(card && card.contains(document.activeElement))
    if (preview) {
      setShown(null)
      return
    }
    if (!recorded.current || closed.current) return
    closed.current = true
    write('local', DISMISSED_KEY, String(Date.now()))
    track('call_popup_dismiss', {
      trigger: trigger.current,
      method,
      device: shown?.device ?? deviceOf(),
      seconds_visible: Math.round((Date.now() - shownAt.current) / 1000),
    })
    setShown(null)
    if (focusInside) document.querySelector<HTMLElement>(deviceOf() === 'phone' ? '.call-bar a' : 'header a')?.focus()
  }, [preview, shown])

  // On show: reject a card that is too tall, otherwise record it, reserve scroll room and fire call_popup_shown.
  useEffect(() => {
    if (!shown) return
    const card = cardRef.current
    if (!card) return
    if (!recorded.current && !preview) {
      if (card.offsetHeight > window.innerHeight * (shown.device === 'phone' ? 0.25 : 0.4)) {
        setShown(null)
        return
      }
      recorded.current = true
      trigger.current = shown.trigger
      shownAt.current = Date.now()
      write('session', SESSION_KEY, '1')
      write('local', SHOWN_KEY, String(shownAt.current))
      track('call_popup_shown', { device: shown.device, trigger: shown.trigger, active_seconds: shown.activeSeconds, open_state: 'open' })
    }
    const root = document.documentElement
    root.style.setProperty('--popup-h', `${card.offsetHeight + 8}px`)
    document.body.classList.add('has-call-popup')
    return () => {
      root.style.removeProperty('--popup-h')
      document.body.classList.remove('has-call-popup')
    }
  }, [shown, preview])

  // Route change closes it silently; it never returns this session.
  useEffect(() => {
    setShown((current) => (current && current.path !== (pathname.replace(/\/$/, '') || '/') ? null : current))
  }, [pathname])

  // Escape, and hide (not dismiss) while the bar is hidden or the mobile menu is open.
  useEffect(() => {
    if (!shown) return
    const sync = () => setSuspended(!preview && ((shown.device === 'phone' && Boolean(document.querySelector('.call-bar.is-hidden'))) || menuOpen()))
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || cardRef.current?.classList.contains('is-suspended')) return
      e.preventDefault()
      close('escape')
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'aria-expanded'] })
    document.addEventListener('keydown', onKey)
    return () => {
      mo.disconnect()
      document.removeEventListener('keydown', onKey)
    }
  }, [shown, close, preview])

  useEffect(() => {
    setCanCopy(Boolean(navigator.clipboard?.writeText))
  }, [])

  const copyNumber = () => {
    navigator.clipboard.writeText(salon.phone).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      if (!preview) {
        write('local', CALL_KEY, String(Date.now()))
        track('call_popup_copy', { device: shown?.device ?? 'desktop' })
      }
    }, () => setCanCopy(false))
  }

  if (!shown) return null

  return (
    <section ref={cardRef} className={'call-popup' + (shown.device === 'desktop' ? ' is-desktop' : '') + (suspended ? ' is-suspended' : '') + (preview ? ' is-preview' : '')} role="region" aria-label="Call us">
      <div className="call-popup-head">
        <h2 className="call-popup-title">Ready to book?</h2>
        <button type="button" className="call-popup-close" aria-label="Close" onClick={() => close('close')}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <p className="call-popup-text">Walk-ins welcome. Call to book.{shown.text ? ` ${shown.text}.` : ''}</p>
      <div className="call-popup-actions">
        <a className="button button-primary" href={preview ? '#' : salon.phoneHref} data-placement="call_popup" onClick={preview ? (e) => e.preventDefault() : undefined}>Call {salon.phone}</a>
        {shown.device === 'desktop' && canCopy ? (
          <button type="button" className="button button-outline call-popup-copy" onClick={copyNumber}>{copied ? 'Copied' : 'Copy number'}</button>
        ) : null}
        <button type="button" className="call-popup-later" onClick={() => close('not_now')}>Not now</button>
      </div>
      <span className="visually-hidden" role="status">{copied ? 'Number copied' : ''}</span>
    </section>
  )
}
