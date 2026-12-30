import Image from 'next/image'
import { salon } from '@/constant/salon'

const { photo, lines, parking, lead } = salon.findUs

// Bolds the owner's key phrase wherever it appears in a line of copy.
export function BoldRightOf({ text }: { text: string }) {
  return <>{text.split(/(right of (?:the deli|Brightwaters Village Deli))/i).map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</>
}

export function FindUsPhoto() {
  if (!photo || lines.length === 0) return null
  return (
    <figure className="find-us-photo">
      <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 820px) 100vw, 40rem" loading="lazy" />
      {photo.credit ? <figcaption>{photo.credit}</figcaption> : null}
    </figure>
  )
}

export function FindUsText() {
  if (!photo || lines.length === 0) return null
  return (
    <div className="find-us-text">
      <h3 className="eyebrow">How to find us</h3>
      {lines.map(line => <p key={line}><BoldRightOf text={line} /></p>)}
      <p>{parking}</p>
      <a className="text-link find-us-help" href={salon.phoneHref}>Not sure which door? Call {salon.phone} and we&rsquo;ll help you find us.</a>
    </div>
  )
}

export default function FindUs({ showLead = false }: { showLead?: boolean }) {
  return (
    <div className="find-us">
      {showLead && photo && lines.length > 0 ? <p className="find-us-lead"><BoldRightOf text={lead} /></p> : null}
      <FindUsPhoto />
      <FindUsText />
    </div>
  )
}

export function FindUsCue({ href = '#find-us' }: { href?: string }) {
  if (!photo || lines.length === 0) return null
  return (
    <div className="shell">
      <a className="find-us-cue" href={href}>
        <span className="thumb">
          <Image src={photo.src} width={photo.width} height={photo.height} alt="" sizes="12rem" loading="lazy" />
        </span>
        <span className="body">
          <span className="eyebrow">What to look for</span>
          <strong>Right of Brightwaters Village Deli</strong>
          <span className="sub">{salon.findUs.cueSub}</span>
        </span>
        <span className="arrow" aria-hidden="true">&rarr;</span>
      </a>
    </div>
  )
}
