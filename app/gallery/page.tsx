import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import { galleryPic } from '@/constant/constant'
import { salon } from '@/constant/salon'
import GalleryGrid from '../componets/GalleryGrid'
import CallDirections from '../componets/CallDirections'

const pageTitle = 'Nail Art Gallery | Nail Salon in Brightwaters, NY'
const pageDescription = 'Browse French tips, soft neutrals, bold color and hand-painted nail art from Unique Nail Spa, a nail salon in Brightwaters, NY.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/gallery' },
  ...pageShare('/gallery', pageTitle, pageDescription),
}

export default function Gallery() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">Nail gallery</p>
        <h1>The nail edit.</h1>
        <p>French tips, soft neutrals, bold color, and hand-painted details from our Brightwaters salon.</p>
        <CallDirections placement="gallery_top" />
      </section>
      <GalleryGrid images={galleryPic} />
      <p className="gallery-cta-line">Found a look you love? Call us, and bring a photo or your inspiration.</p>
      <CallDirections placement="gallery_bottom" />
      <div className="center-action">
        <a className="button button-outline" href={salon.instagram}>See more on Instagram</a>
      </div>
    </div>
  )
}
