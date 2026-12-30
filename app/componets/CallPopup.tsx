'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { salon } from '@/constant/salon'
import { getSalonStatus } from '@/lib/hours'
import { track } from '@/lib/analytics'

// Testing hook: NEXT_PUBLIC_CALLPOPUP_TIME_SCALE=10 divides the 10/15/20 second thresholds by 10 (build-time).
const SCALE = Number(process.env.NEXT_PUBLIC_CALLPOPUP_TIME_SCALE) || 1

// The only thing remembered: this visit is finished with the popup (it was shown, or the visitor tapped Call/Copy).
// sessionStorage clears when the tab closes, so every new visit starts fresh.
const DONE_KEY = 'unp_popup_done'

const FLOOR_S = 10 / SCALE
const SERVICES_S = 15 / SCALE
const HOME_S = 20 / SCALE
const DEPTH = 0.4
const QUIET_MS = 1000
const BACKDROP_GRACE_MS = 500

type Trigger = 'time_on_page' | 'scroll'
type Device = 'phone' | 'desktop'
type Shown = { trigger: Trigger; activeSeconds: number; text: string; path: string; device: Device }

let memoryDone = false

function visitDone() {
  try {
    if (window.sessionStorage.getItem(DONE_KEY)) return true
  } catch {}
  return memoryDone
}

function markDone() {
  memoryDone = true
  try {
    window.sessionStorage.setItem(DONE_KEY, '1')
  } catch {}
}

// Same 820px split as the sticky Call bar: at or under it is the phone form (Call closes the modal), over it the wide form.
function deviceOf(): Device {
  return window.matchMedia('(max-width: 820px)').matches ? 'phone' : 'desktop'
}

function deviceOk() {
  return window.innerHeight >= (deviceOf() === 'phone' ? 600 : 480)
}

function blocked() {
  if (menuOpen()) return true
  if (document.querySelector('dialog[open], [aria-modal="true"]')) return true
  const el = document.activeElement
  return Boolean(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
}

// ?popup=preview shows the modal at once on any screen for the owner; no analytics, no storage writes, and its Call button is inert (href #) so TrackClicks sends nothing.
function isPreview() {
  return new URLSearchParams(window.location.search).get('popup') === 'preview'
}

function menuOpen() {
  return Boolean(document.querySelector('.site-nav.is-open, #menu-toggle[aria-expanded="true"]'))
}

export default function CallPopup() {
  const pathname = usePathname()
  const [shown, setShown] = useState<Shown | null>(null)
  const [preview, setPreview] = useState(false)
  const [copied, setCopied] = useState(false)
  const [canCopy, setCanCopy] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const shownAt = useRef(0)
  const recorded = useRef(false)
  const finished = useRef(false)
  const closed = useRef(false)
  const openedAt = useRef(0)
  const trigger = useRef<Trigger>('time_on_page')

  // Any tel: tap anywhere (sticky bar, page, popup) silences the popup for the rest of the visit.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!isPreview() && (e.target as Element | null)?.closest?.('a[href^="tel:"]')) markDone()
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Trigger engine: plain visible-seconds clock, then waits for an unobstructed moment.
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/'
    if (isPreview()) {
      let text = ''
      try { text = getSalonStatus(new Date())?.text ?? '' } catch {}
      setPreview(true)
      setShown({ trigger: 'time_on_page', activeSeconds: 0, text, path, device: deviceOf() })
      return
    }
    if (finished.current || (path !== '/' && path !== '/services') || !deviceOk() || visitDone()) return

    let active = 0
    let maxDepth = 0
    let lastMotion = 0
    let timer: ReturnType<typeof setInterval> | undefined

    const depth = () => {
      const doc = document.documentElement
      maxDepth = Math.max(maxDepth, (window.scrollY + window.innerHeight) / doc.scrollHeight)
    }
    const onMotion = () => { lastMotion = Date.now() }
    const onScroll = () => { onMotion(); depth() }
    const events: [string, () => void][] = [['scroll', onScroll], ['touchstart', onMotion], ['touchmove', onMotion]]

    const stop = () => {
      clearInterval(timer)
      events.forEach(([name, fn]) => window.removeEventListener(name, fn))
    }

    const tick = () => {
      if (document.hidden) return
      active += 1
      depth()
      if (active < FLOOR_S) return
      const timeHit = active >= (path === '/services' ? SERVICES_S : HOME_S)
      const scrollHit = maxDepth >= DEPTH
      if (!timeHit && !scrollHit) return
      if (!deviceOk() || visitDone() || blocked()) return
      if (deviceOf() === 'phone' && Date.now() - lastMotion < QUIET_MS) return
      let status = null
      try { status = getSalonStatus(new Date()) } catch {}
      if (!status || !status.open) return
      stop()
      finished.current = true
      setShown({ trigger: timeHit ? 'time_on_page' : 'scroll', activeSeconds: Math.round(active), text: status.text, path, device: deviceOf() })
    }

    const start = () => {
      events.forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }))
      depth()
      timer = setInterval(tick, 1000)
    }

    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      stop()
    }
  }, [pathname])

  const close = useCallback((method: 'close' | 'not_now' | 'escape' | 'backdrop') => {
    if (preview) {
      setShown(null)
      return
    }
    if (!recorded.current || closed.current) return
    closed.current = true
    track('call_popup_dismiss', {
      trigger: trigger.current,
      method,
      device: shown?.device ?? deviceOf(),
      seconds_visible: Math.round((Date.now() - shownAt.current) / 1000),
    })
    setShown(null)
  }, [preview, shown])

  // On show: open the native modal, put focus on the dialog itself, record it and fire call_popup_shown. On close: restore focus.
  useEffect(() => {
    if (!shown) return
    const dialog = dialogRef.current
    if (!dialog) return
    const before = document.activeElement as HTMLElement | null
    if (!dialog.open) dialog.showModal()
    dialog.focus()
    openedAt.current = Date.now()
    if (!recorded.current && !preview) {
      recorded.current = true
      trigger.current = shown.trigger
      shownAt.current = Date.now()
      markDone()
      track('call_popup_shown', { device: shown.device, trigger: shown.trigger, active_seconds: shown.activeSeconds, open_state: 'open' })
    }
    return () => {
      if (before && before !== document.body && before.isConnected) before.focus()
    }
  }, [shown, preview])

  // Route change closes it silently; it never returns this visit.
  useEffect(() => {
    setShown((current) => (current && current.path !== (pathname.replace(/\/$/, '') || '/') ? null : current))
  }, [pathname])

  useEffect(() => {
    setCanCopy(Boolean(navigator.clipboard?.writeText))
  }, [])

  const copyNumber = () => {
    navigator.clipboard.writeText(salon.phone).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      if (!preview) {
        markDone()
        track('call_popup_copy', { device: shown?.device ?? 'desktop' })
      }
    }, () => setCanCopy(false))
  }

  if (!shown) return null

  const onCall = (e: React.MouseEvent) => {
    if (preview) {
      e.preventDefault()
      return
    }
    closed.current = true
    setTimeout(() => setShown(null), 0)
  }

  return (
    <dialog
      ref={dialogRef}
      className={'call-popup' + (shown.device === 'desktop' ? ' is-desktop' : '') + (preview ? ' is-preview' : '')}
      aria-labelledby="call-popup-title"
      aria-describedby="call-popup-text"
      tabIndex={-1}
      onCancel={(e) => { e.preventDefault(); close('escape') }}
      onClick={(e) => {
        if (e.target === e.currentTarget && Date.now() - openedAt.current > BACKDROP_GRACE_MS) close('backdrop')
      }}
    >
      <button type="button" className="call-popup-close" aria-label="Close" onClick={() => close('close')}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
      <div className="call-popup-panel">
        <h2 id="call-popup-title" className="call-popup-title">Ready to book?</h2>
        <p id="call-popup-text" className="call-popup-text">Walk-ins welcome. Call to book.{shown.text ? ` ${shown.text}.` : ''}</p>
        <div className="call-popup-actions">
          <a className="button button-primary call-popup-call" href={preview ? '#' : salon.phoneHref} data-placement="call_popup" onClick={onCall}>Call {salon.phone}</a>
          <div className="call-popup-secondary">
            {shown.device === 'desktop' && canCopy ? (
              <button type="button" className="button button-outline call-popup-copy" onClick={copyNumber}>{copied ? 'Copied' : 'Copy number'}</button>
            ) : null}
            <button type="button" className="button button-outline call-popup-later" onClick={() => close('not_now')}>Not now</button>
          </div>
        </div>
        <span className="visually-hidden" role="status">{copied ? 'Number copied' : ''}</span>
      </div>
    </dialog>
  )
}
