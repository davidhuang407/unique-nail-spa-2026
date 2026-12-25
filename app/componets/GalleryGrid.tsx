'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { track } from '@/lib/analytics'

export default function GalleryGrid({ images }: { images: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [selected, setSelected] = useState(0)

  const move = (direction: number) => setSelected((index) =>
    (index + direction + images.length) % images.length
  )

  return (
    <>
      <div className="gallery-grid">
        {images.map((image, index) => (
          <button
            type="button"
            className="gallery-tile"
            key={image}
            onClick={(event) => {
              opener.current = event.currentTarget
              setSelected(index)
              track('gallery_open', { image_index: index + 1 })
              dialog.current?.showModal()
            }}
            aria-label={`View nail design ${index + 1}`}
          >
            <Image src={image} alt={`Nail art design ${index + 1} at Unique Nail Spa in Brightwaters, NY`} fill sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 25vw" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="photo-dialog"
        aria-label="Nail design gallery"
        onClose={() => opener.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}
      >
        <div className="photo-dialog-inner">
          <button type="button" className="dialog-close" autoFocus onClick={() => dialog.current?.close()}>Close</button>
          {images[selected] && (
            <Image
              className="dialog-photo"
              src={images[selected]}
              alt={`Nail design ${selected + 1} by Unique Nail Spa`}
              width={960}
              height={960}
              sizes="(max-width: 820px) 90vw, 60vw"
            />
          )}
          <div className="dialog-controls">
            <button type="button" onClick={() => move(-1)}>Previous</button>
            <span aria-live="polite">{selected + 1} of {images.length}</span>
            <button type="button" onClick={() => move(1)}>Next</button>
          </div>
        </div>
      </dialog>
    </>
  )
}
