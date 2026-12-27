import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import { salon } from '@/constant/salon'

const pageTitle = 'Privacy'
const pageDescription = 'How Unique Nail Spa, a nail salon in Brightwaters, NY, uses website analytics.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/privacy' },
  ...pageShare('/privacy', pageTitle, pageDescription),
}

// OWNER REVIEW: this copy is a plain-language draft, not legal advice. Confirm it matches the
// settings you choose in Google Analytics (for example Google signals) before relying on it.
export default function Privacy() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">Privacy</p>
        <h1>How this website uses analytics.</h1>
      </section>
      <section className="editorial-copy">
        <p>We use Google Tag Manager and Google Analytics to understand how people use this website, so we can make it easier to use.</p>
        <p>These tools collect things like which pages are viewed, the type of device and browser, the approximate area a visit comes from, how visitors found the site, and whether someone taps Call, Directions or our social links. They use cookies or similar technology in your browser.</p>
        <p>We do not ask for or send your name, phone number or email address to analytics. This site has no booking form or account.</p>
        <p>You can opt out of Google Analytics with Google&rsquo;s browser add-on at tools.google.com/dlpage/gaoptout, or by blocking cookies and trackers in your browser.</p>
        <p>Questions? Call {salon.phone} or email {salon.email}.</p>
      </section>
    </div>
  )
}
