import { Reveal } from '@/fx'

export function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 1.8l2.95 6.6 7.2.66-5.45 4.8 1.62 7.05L12 17.2l-6.32 3.71 1.62-7.05-5.45-4.8 7.2-.66z" fill="currentColor" />
    </svg>
  )
}

export function Heading({ eyebrow, title, light = false, center = false }: { eyebrow: string; title: string; light?: boolean; center?: boolean }) {
  return (
    <Reveal className={center ? 'text-center' : ''}>
      <div className={`text-[15px] font-semibold tracking-[0.02em] ${light ? 'text-brand-gold' : 'text-brand'}`}>{eyebrow}</div>
      <h2
        className={`mt-3 text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[56px] lg:text-[64px] ${
          light ? 'text-brand-ivory' : 'text-brand-ink'
        }`}
      >
        {title}
      </h2>
    </Reveal>
  )
}
