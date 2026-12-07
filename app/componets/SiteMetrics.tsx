'use client'

import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

function withoutPrivateRoutes<Event extends { url: string }>(event: Event) {
  const { pathname } = new URL(event.url, window.location.origin)
  return /^\/(book\/|owner(?:\/|$))/.test(pathname) ? null : event
}

export default function SiteMetrics() {
  return (
    <>
      <Analytics beforeSend={withoutPrivateRoutes} />
      <SpeedInsights beforeSend={withoutPrivateRoutes} />
    </>
  )
}
