import { salon } from '@/constant/salon'
import { proofQuote } from '@/constant/reviews'
import OpenStatus from './OpenStatus'
import { FindUsCue } from './FindUs'

type Props = { variant: 'full' | 'compact'; placement: string; bottom?: boolean }

export default function BookBlock({ variant, placement, bottom }: Props) {
  const full = variant === 'full'
  const rating = full ? salon.rating : undefined
  const quote = full ? proofQuote : undefined
  const hours = full ? salon.hours : undefined
  const hasProof = Boolean(rating || quote || hours?.length)
  const cls = ['book-block', full ? 'is-full' : 'is-compact', bottom ? 'is-bottom' : '', full && !hasProof ? 'no-proof' : ''].filter(Boolean).join(' ')
  return (
    <div className={cls} data-placement={placement}>
      <div className="book-main">
        {full ? <p className="book-line">Call to book. Walk-ins welcome.</p> : null}
        <div className="actions"><a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a></div>
        {full ? <OpenStatus note /> : null}
      </div>
      {full && hasProof ? (
        <div className="book-proof">
          {quote ? <blockquote>&ldquo;{quote.text}&rdquo; <cite>{quote.name}</cite></blockquote> : null}
          {rating ? <p className="book-rating"><strong>{rating.count} Google reviews</strong><span> · {rating.value} on Google</span></p> : null}
          {hours?.length ? <p className="book-hours">{hours.map((h) => `${h.days.replace('Monday–Saturday', 'Mon–Sat').replace('Sunday', 'Sun')} ${h.times}`).join(' · ')}</p> : null}
          <FindUsCue href="/contact#find-us" />
        </div>
      ) : null}
      {bottom ? <FindUsCue href="/contact#find-us" /> : null}
    </div>
  )
}
