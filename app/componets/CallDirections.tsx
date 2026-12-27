import { salon } from '@/constant/salon'

type Props = { placement: string; label?: string }

export default function CallDirections({ placement, label }: Props) {
  return (
    <div className="actions call-directions" data-placement={placement} aria-label={label}>
      <a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a>
      <a className="button button-outline" href={salon.directions}>Directions</a>
    </div>
  )
}
