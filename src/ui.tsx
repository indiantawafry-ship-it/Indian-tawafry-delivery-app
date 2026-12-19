import { useEffect, useState, type ReactNode } from 'react'
import type { Diet } from './data'
import type { Order } from './store'

const P: Record<string, string> = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  menu: 'M4 6h16M4 12h16M4 18h10',
  book: 'M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5 2.5 2.5 0 0 1 6.5 19H19',
  bag: 'M6 7h12l1 13H5zM9 7V6a3 3 0 0 1 6 0v1',
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.3-4.3',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  left: 'm15 18-6-6 6-6',
  right: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  x: 'M18 6 6 18M6 6l12 12',
  check: 'M20 6 9 17l-5-5',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  bike: 'M5.5 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18.5 21a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM15 6h3l3 8M5.5 17.5 9 10h6l3.5 7.5M9 10 7.5 6H5',
  store: 'M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6',
  flame: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.2 2.8 2.5 2.8z',
  chart: 'M3 3v18h18M7 16v-5M12 16V8M17 16v-9',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
  nav: 'M3 11 22 2l-9 19-2-8z',
  box: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  wallet: 'M20 12V8H6a2 2 0 0 1 0-4h12v4M4 6v12a2 2 0 0 0 2 2h14v-4M18 12a2 2 0 0 0 0 4h4v-4z',
  receipt: 'M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-1 .7-3-2-3 2-3-2-3 2-3-2zM8 8h8M8 12h8M8 16h5',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  refresh: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  chef: 'M6 13.9A4 4 0 0 1 7.5 6a5 5 0 0 1 9 0A4 4 0 0 1 18 13.9V21H6zM6 17h12',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.9-5.4 5.1-6',
  star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
  power: 'M18.4 6.6a9 9 0 1 1-12.8 0M12 2v10',
  monitor: 'M2 4h20v13H2zM8 21h8M12 17v4',
  smartphone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  external: 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
  note: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
}

export function Icon({ name, size = 20, className = '', stroke = 2 }: { name: keyof typeof P | string; size?: number; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={P[name] || P.info} />
    </svg>
  )
}

export function Logo({ size = 'md', tagline = false, light = false }: { size?: 'sm' | 'md' | 'lg' | 'xl'; tagline?: boolean; light?: boolean }) {
  const s = { sm: ['text-[22px]', 'text-[18px]'], md: ['text-[32px]', 'text-[26px]'], lg: ['text-[52px]', 'text-[42px]'], xl: ['text-[72px]', 'text-[58px]'] }[size]
  return (
    <div className="inline-flex flex-col items-center leading-none select-none">
      <span className={`logo-script ${s[0]}`}>Indian</span>
      <span className={`logo-script -mt-[0.18em] ml-[0.6em] ${s[1]}`}>Tawa Fry</span>
      {tagline && <span className={`mt-3 text-[11px] font-bold tracking-[0.18em] uppercase ${light ? 'text-white/85' : 'text-leaf-800'}`}>Where every visit feels like home</span>}
    </div>
  )
}

export function Mark({ size = 40 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[30%] bg-chili text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]" style={{ width: size, height: size }}>
      <span className="logo-script-plain" style={{ fontSize: size * 0.5 }}>IT</span>
    </span>
  )
}

export function DietMark({ diet, size = 14 }: { diet?: Diet; size?: number }) {
  if (!diet) return null
  const c = diet === 'veg' ? '#1a8a47' : diet === 'egg' ? '#d48806' : '#c0262d'
  return (
    <span title={diet === 'veg' ? 'Veg' : diet === 'egg' ? 'Contains egg' : 'Non-veg'} className="inline-grid shrink-0 place-items-center rounded-[3px] border-[1.5px] bg-white" style={{ width: size, height: size, borderColor: c }}>
      {diet === 'nonveg' ? (
        <span style={{ width: 0, height: 0, borderLeft: `${size * 0.28}px solid transparent`, borderRight: `${size * 0.28}px solid transparent`, borderBottom: `${size * 0.46}px solid ${c}` }} />
      ) : (
        <span className="rounded-full" style={{ width: size * 0.5, height: size * 0.5, background: c }} />
      )}
    </span>
  )
}

export const btn = {
  primary: 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-chili px-5 font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(214,40,40,0.7)] transition active:scale-[0.98] hover:bg-chili-dark disabled:bg-stone-300 disabled:shadow-none disabled:text-stone-500',
  green: 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-leaf-700 px-5 font-extrabold text-white transition active:scale-[0.98] hover:bg-leaf-800 disabled:bg-stone-300 disabled:text-stone-500',
  ghost: 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-line bg-white px-5 font-bold text-ink transition active:scale-[0.98] hover:bg-cream',
  icon: 'grid size-10 shrink-0 place-items-center rounded-full transition hover:bg-black/5 active:scale-95',
}
export const input = 'w-full rounded-2xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-stone-400 focus:border-leaf-600 focus:ring-4 focus:ring-leaf-600/10'

export function Switch({ on, set, label, size = 'md' }: { on: boolean; set: (v: boolean) => void; label: string; size?: 'md' | 'lg' }) {
  const big = size === 'lg'
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)}
      className={`relative shrink-0 rounded-full transition-colors ${on ? 'bg-leaf-600' : 'bg-stone-300'} ${big ? 'h-8 w-14' : 'h-6 w-11'}`}>
      <span className={`absolute top-1 left-1 rounded-full bg-white shadow transition-transform ${big ? 'size-6' : 'size-4'} ${on ? (big ? 'translate-x-6' : 'translate-x-5') : ''}`} />
    </button>
  )
}

/** A bottom sheet that lives inside the phone frame. */
export function Sheet({ open, close, children, title }: { open: boolean; close: () => void; children: ReactNode; title?: string }) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="anim-fade absolute inset-0 bg-black/45" onClick={close} />
      <div className="anim-sheet no-scrollbar relative max-h-[88%] overflow-y-auto rounded-t-[28px] bg-white pb-6 shadow-2xl">
        <div className="sticky top-0 z-10 flex justify-center bg-white/90 pt-2.5 pb-1 backdrop-blur"><span className="h-1.5 w-10 rounded-full bg-stone-300" /></div>
        {title && <h2 className="px-5 pt-1 pb-3 font-display text-xl font-bold">{title}</h2>}
        {children}
      </div>
    </div>
  )
}

/** Desktop modal used by the admin dashboard. */
export function Modal({ title, close, children, wide = false }: { title: string; close: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [close])
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="anim-fade absolute inset-0 bg-leaf-950/50 backdrop-blur-[2px]" onClick={close} />
      <div className={`anim-pop relative max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-6 py-4 backdrop-blur">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button className={btn.icon} onClick={close} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 2600)
    return () => clearTimeout(t)
  }, [msg])
  const node = msg ? (
    <div className="anim-toast pointer-events-none absolute inset-x-0 bottom-40 z-50 flex justify-center px-4">
      <div className="flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl"><Icon name="check" size={16} className="text-leaf-400" />{msg}</div>
    </div>
  ) : null
  return [node, setMsg] as const
}

/** Ticks every few seconds so relative times and timers stay fresh. */
export function useNow(ms = 15000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

export const ago = (t: number, now = Date.now()) => {
  const m = Math.round((now - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hr ago`
  return `${Math.round(h / 24)} d ago`
}
export const clock = (t: number) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
export const dateLabel = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
export const time12 = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export function orderStage(o: Order) {
  if (o.status === 'cancelled') return { label: 'Cancelled', tone: 'red' as const }
  if (o.status === 'delivered') return { label: 'Delivered', tone: 'green' as const }
  if (o.status === 'picked') return { label: 'Out for delivery', tone: 'blue' as const }
  if (o.status === 'ready') return { label: o.riderId ? (o.riderAccepted ? 'Rider coming' : 'Rider assigned') : 'Ready · needs rider', tone: 'amber' as const }
  if (o.status === 'preparing') return { label: 'Preparing', tone: 'amber' as const }
  return { label: 'New order', tone: 'chili' as const }
}

const tones = {
  red: 'bg-red-50 text-red-700 ring-red-200',
  green: 'bg-leaf-50 text-leaf-800 ring-leaf-200',
  blue: 'bg-sky-50 text-sky-800 ring-sky-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  chili: 'bg-chili text-white ring-chili',
  stone: 'bg-stone-100 text-stone-700 ring-stone-200',
}
export function Pill({ tone = 'stone', children, className = '' }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-wide whitespace-nowrap ring-1 ${tones[tone]} ${className}`}>{children}</span>
}

export const telHref = (n: string) => `tel:+91${n}`
export const mapsHref = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

/** Food photo, or a tasteful tile with the dish initial when we have no photo yet. */
export function FoodPic({ src, name, className = '' }: { src?: string; name: string; className?: string }) {
  if (src) return <img src={src} alt={name} loading="lazy" className={`object-cover ${className}`} />
  const initials = name.replace(/[^A-Za-z ]/g, '').split(' ').filter((w) => w && !/^(sp|indian)$/i.test(w)).slice(0, 2).map((w) => w[0]).join('')
  return (
    <div className={`tile-pattern grid place-items-center overflow-hidden ${className}`} aria-hidden="true">
      <span className="grid aspect-square h-[72%] max-h-24 place-items-center rounded-full bg-white shadow-[0_6px_16px_-6px_rgba(13,68,37,0.35),inset_0_0_0_5px_#f1faf3,inset_0_0_0_6px_#dcf0e1]">
        <span className="font-script text-2xl leading-none text-chili">{initials}</span>
      </span>
    </div>
  )
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let deferredInstall: InstallEvent | null = null
const installListeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredInstall = e as InstallEvent
    installListeners.forEach((f) => f())
  })
  window.addEventListener('appinstalled', () => {
    deferredInstall = null
    installListeners.forEach((f) => f())
  })
}

/** Chrome's "install app" prompt, available only when the browser says the app can be installed. */
export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const f = () => force((n) => n + 1)
    installListeners.add(f)
    return () => { installListeners.delete(f) }
  }, [])
  const standalone = typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches
  return {
    canInstall: !!deferredInstall && !standalone,
    install: async () => {
      if (!deferredInstall) return
      await deferredInstall.prompt()
      await deferredInstall.userChoice
      deferredInstall = null
      force((n) => n + 1)
    },
  }
}
