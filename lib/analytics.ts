export const gtmId = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-MKLBV4RM'

export type TrackEvent =
  | 'call_tap'
  | 'directions_tap'
  | 'find_us_cue_tap'
  | 'menu_prices_click'
  | 'gallery_open'
  | 'review_nav'
  | 'social_click'
  | 'call_popup_shown'
  | 'call_popup_dismiss'
  | 'call_popup_copy'

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

export function track(event: TrackEvent, params: Record<string, string | number> = {}) {
  if (typeof window === 'undefined') return
  const layer = (window.dataLayer ??= [])
  layer.push({ event, page_path: window.location.pathname, ...params })
}
