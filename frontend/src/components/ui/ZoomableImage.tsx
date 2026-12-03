import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cx } from '../../lib/cx'
import styles from './ZoomableImage.module.css'

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  /** Class of the button around the image (the image keeps `className`) */
  triggerClassName?: string
}

/** Image that opens full screen on click. Closes with Escape, the × button or a click outside the image. */
export function ZoomableImage({ triggerClassName, alt = '', ...props }: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className={cx(styles.trigger, triggerClassName)} onClick={() => setOpen(true)} aria-label={t('image.open')}>
        <img alt={alt} {...props} />
      </button>
      {open && props.src && <Lightbox src={props.src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  )
}

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)

  // showModal: top layer, focus kept inside, Escape closes it (the "close" event).
  useEffect(() => dialog.current?.showModal(), [])

  // Portal: a <dialog> can't be inside the <p> that wraps Markdown images.
  return createPortal(
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={alt || t('image.open')}
      onClose={onClose}
      // Click on the backdrop (the dialog itself), not on the image or the buttons.
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label={t('image.close')}>
        ×
      </button>
      <figure className={styles.figure} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        <img src={src} alt={alt} className={styles.full} />
        <a href={src} target="_blank" rel="noreferrer" className={styles.original}>
          {t('image.original')} ↗
        </a>
      </figure>
    </dialog>,
    document.body,
  )
}
