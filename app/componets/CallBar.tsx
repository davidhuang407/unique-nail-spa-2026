import { salon } from '@/constant/salon'

export default function CallBar() {
  return (
    <nav className="call-bar" aria-label="Call or get directions">
      <a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a>
      <a className="button button-outline" href={salon.directions}>Directions</a>
    </nav>
  )
}
