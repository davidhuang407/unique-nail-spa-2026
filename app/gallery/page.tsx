import type { Metadata } from 'next'
import { galleryPic } from '@/constant/constant'
import { salon } from '@/constant/salon'
import GalleryGrid from '../componets/GalleryGrid'

export const metadata: Metadata = {
  title: 'Nail Art Gallery | Nail Salon in Brightwaters, NY',
  description: 'Browse French tips, soft neutrals, bold color and hand-painted nail art from Unique Nail Spa, a nail salon in Brightwaters, NY.',
  alternates: { canonical: '/gallery' },
}

export default function Gallery() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">Nail gallery</p>
        <h1>The nail edit.</h1>
        <p>French tips, soft neutrals, bold color, and hand-painted details from our Brightwaters salon.</p>
      </section>
      <GalleryGrid images={galleryPic} />
      <div className="center-action">
        <a className="button button-outline" href={salon.instagram}>See more on Instagram</a>
      </div>
    </div>
  )
}
