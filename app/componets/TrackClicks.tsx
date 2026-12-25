'use client'

import { useEffect } from 'react'
import { track, type TrackEvent } from '@/lib/analytics'

function placementOf(link: Element) {
  const explicit = link.closest('[data-placement]')?.getAttribute('data-placement')
  if (explicit) return explicit
  if (link.closest('.call-bar')) return 'sticky_bar'
  if (link.closest('header')) return 'header'
  if (link.closest('footer')) return 'footer'
  if (link.closest('.find-us, .find-us-cue, #find-us')) return 'find_us'
  if (link.closest('.hero')) return 'hero'
  const section = link.closest('section')
  return section?.id || section?.className.split(' ')[0] || 'page'
}

function classify(link: HTMLAnchorElement): { event: TrackEvent; params: Record<string, string> } | null {
  const explicit = link.dataset.track as TrackEvent | undefined
  const href = link.getAttribute('href') ?? ''
  const placement = link.dataset.placement ?? placementOf(link)
  if (explicit) return { event: explicit, params: { placement } }
  if (href.startsWith('tel:')) return { event: 'call_tap', params: { placement } }
  if (href === '#find-us') return { event: 'find_us_cue_tap', params: {} }
  if (/google\.com\/maps|maps\.apple\.com/.test(href)) return { event: 'directions_tap', params: { placement } }
  if (href.includes('instagram.com')) return { event: 'social_click', params: { network: 'instagram', placement } }
  if (href.includes('facebook.com')) return { event: 'social_click', params: { network: 'facebook', placement } }
  if (href === '/services' || href.startsWith('/services#')) return { event: 'menu_prices_click', params: { placement } }
  return null
}

export default function TrackClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a')
      if (!link) return
      const hit = classify(link)
      if (hit) track(hit.event, hit.params)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
