import Link from 'next/link'

export default function WhenYouCall() {
  return (
    <div className="when-call">
      <h3 className="eyebrow">When you call</h3>
      <ul>
        <li>Walk-ins welcome.</li>
        <li>Call to book an appointment.</li>
        <li>Your call goes to the salon during our hours. Ask us about services and prices, or see our <Link className="text-link" href="/services">menu &amp; prices</Link>.</li>
      </ul>
    </div>
  )
}
