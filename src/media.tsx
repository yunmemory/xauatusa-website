import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Play, X } from 'lucide-react'
import { EASE } from '@/fx'

/** Video with a poster and a single play button; pauses any other video when it starts. */
export function Player({ src, poster, title, playLabel, ratio }: { src: string; poster: string; title: string; playLabel: string; ratio: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <div
      className="relative overflow-hidden rounded-[24px] bg-black shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/10 sm:rounded-[36px]"
      style={{ aspectRatio: ratio }}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        preload="none"
        playsInline
        controls={started}
        aria-label={title}
        onPlay={(e) => {
          setStarted(true)
          const me = e.currentTarget
          document.querySelectorAll('video').forEach((v) => {
            if (v !== me) v.pause()
          })
        }}
        className="h-full w-full object-contain"
      />
      {!started && (
        <button
          type="button"
          onClick={() => {
            setStarted(true)
            void ref.current?.play()
          }}
          aria-label={`${playLabel}: ${title}`}
          className="group absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-500 hover:bg-black/5"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-brand-ink shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur transition-transform duration-500 group-hover:scale-110 sm:h-20 sm:w-20">
            <Play className="ml-1 h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      )}
    </div>
  )
}

/** Full-screen photo viewer. `index === null` means closed. */
export function Lightbox({
  items,
  index,
  onIndex,
  closeLabel,
}: {
  items: { src: string; caption: string }[]
  index: number | null
  onIndex: (i: number | null) => void
  closeLabel: string
}) {
  const n = items.length
  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onIndex(null)
      if (e.key === 'ArrowRight') onIndex((index + 1) % n)
      if (e.key === 'ArrowLeft') onIndex((index + n - 1) % n)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [index, n, onIndex])

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={items[index].caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => onIndex(null)}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-10"
        >
          <motion.img
            key={index}
            src={items[index].src}
            alt={items[index].caption}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[78svh] max-w-full rounded-2xl object-contain"
          />
          <div className="mt-4 text-center text-[16px] text-white/85">{items[index].caption}</div>
          <button
            type="button"
            autoFocus
            onClick={() => onIndex(null)}
            aria-label={closeLabel}
            className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
            style={{ top: 'max(16px, env(safe-area-inset-top, 0px))' }}
          >
            <X className="h-6 w-6" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
