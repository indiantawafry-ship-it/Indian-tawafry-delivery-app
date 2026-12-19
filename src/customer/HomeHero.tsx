import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { RESTAURANT } from '../data'
import { Icon, telHref } from '../ui'
import type { Nav } from './Main'

const hints = ['chicken tikka', 'mutton bhuna', 'tawa pulav', 'butter naan', 'paneer tikka', 'chicken 65']

type SpeechCtor = new () => { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void }

/** Warm, festive top of the home screen: location, search with voice, veg mode and the banner slider. */
export default function HomeHero({ nav, veg, setVeg }: { nav: Nav; veg: boolean; setVeg: (v: boolean) => void }) {
  const { customer } = useStore()
  const addr = customer?.addresses.find((a) => a.id === customer.selected)
  const [hint, setHint] = useState(0)
  const [listening, setListening] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % hints.length), 2600)
    return () => clearInterval(t)
  }, [])

  const voice = () => {
    const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor }
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Rec) {
      nav.toast('Voice search is not supported in this browser')
      nav.tab('menu', 'search')
      return
    }
    const r = new Rec()
    r.lang = 'en-IN'
    r.interimResults = false
    r.onresult = (e) => nav.tab('menu', 'search', e.results[0][0].transcript)
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)
    setListening(true)
    r.start()
  }

  const shadow = '[text-shadow:0_1px_4px_rgba(0,0,0,0.55)]'
  return (
    // The slider fills the whole top of the screen; location + search float on top of it.
    <div className="relative overflow-hidden">
      {/* sizers: header space + the photo at its true 3:2 shape, so the hero is never stretched */}
      <div className="h-[122px] sm:h-[176px]" aria-hidden="true" />
      <div className="aspect-[3/2]" aria-hidden="true" />
      <Slider nav={nav} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-44 bg-gradient-to-b from-black/45 via-black/15 to-transparent sm:h-52" />

      <div className="absolute inset-x-0 top-0 z-20 pt-2 sm:pt-[56px]">
        <div className="flex items-center gap-2 px-4">
          <button onClick={nav.addresses} className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-white">
            <svg width="22" height="22" viewBox="0 0 24 24" className="shrink-0 drop-shadow" aria-hidden="true"><path d="M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8z" fill="#fff" /><circle cx="12" cy="10" r="3" fill="#d7262b" /></svg>
            <span className={`min-w-0 ${shadow}`}>
              <span className="flex items-center gap-0.5 font-display text-[17px] leading-tight font-extrabold">
                <span className="truncate">{addr ? addr.label : 'Add address'}{addr ? ` · ${addr.area}` : ''}</span><Icon name="down" size={17} stroke={2.6} />
              </span>
              <span className="block truncate text-xs font-semibold text-white/85">{addr ? `${addr.line}, Vadodara` : 'Choose where to deliver'}</span>
            </span>
          </button>
          <a href={telHref(RESTAURANT.phone)} aria-label="Call restaurant" className="grid size-10 place-items-center rounded-2xl bg-white/20 text-white ring-1 ring-white/35 backdrop-blur-md"><Icon name="phone" size={18} /></a>
          <button onClick={() => nav.tab('account')} aria-label="Account" className="grid size-10 place-items-center rounded-full bg-white font-display font-extrabold text-chili shadow-md">
            {customer?.name.slice(0, 1).toUpperCase()}
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2.5 px-4">
          <div className="flex h-[50px] min-w-0 flex-1 items-center rounded-2xl bg-white shadow-[0_8px_22px_-8px_rgba(0,0,0,0.45)]">
            <button onClick={() => nav.tab('menu', 'search')} className="flex min-w-0 flex-1 items-center gap-2.5 pl-4 text-left">
              <Icon name="search" size={20} className="text-chili" stroke={2.4} />
              <span className="truncate text-[15px] text-stone-500">Search “<span key={hint} className="anim-hint inline-block">{hints[hint]}</span>”</span>
            </button>
            <span className="h-6 w-px bg-line" />
            <button onClick={voice} aria-label="Search by voice" className="grid h-full w-12 place-items-center text-chili">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v4" /></svg>
            </button>
          </div>
          <button onClick={() => { setVeg(!veg); nav.toast(veg ? 'Veg mode off' : 'Veg mode on — showing veg dishes only') }} role="switch" aria-checked={veg} aria-label="Veg mode" className="flex flex-col items-center gap-1">
            <span className={`text-[9px] leading-none font-extrabold tracking-wide text-white ${shadow}`}>VEG<br />MODE</span>
            <span className={`relative h-5 w-9 rounded-full transition ${veg ? 'bg-leaf-600' : 'bg-white/85'}`}>
              <span className={`absolute top-0.5 left-0.5 size-4 rounded-full shadow transition ${veg ? 'translate-x-4 bg-white' : 'bg-stone-400'}`} />
            </span>
          </button>
        </div>
      </div>

      {listening && (
        <div className="anim-fade fixed inset-0 z-50 grid place-items-center bg-black/50" onClick={() => setListening(false)}>
          <div className="flex flex-col items-center rounded-3xl bg-white px-10 py-8">
            <span className="relative grid size-16 place-items-center rounded-full bg-chili text-white"><span className="anim-ping absolute inset-0 rounded-full bg-chili/40" />
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v4" /></svg>
            </span>
            <p className="mt-4 font-display text-lg font-bold">Listening…</p>
            <p className="text-sm text-muted">Say a dish name</p>
          </div>
        </div>
      )}
    </div>
  )
}

function Slider({ nav }: { nav: Nav }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const paused = useRef(false)
  const slides: ReactNode[] = [
    <SlideFeast key="feast" go={() => nav.tab('menu')} />,
    <SlideTawa key="tawa" go={() => nav.tab('menu', 'tawa')} />,
    <SlideRaan key="raan" go={() => nav.tab('menu', 'preorder')} />,
    <SlideBag key="bag" go={() => nav.tab('menu')} />,
  ]
  const to = (n: number) => {
    const el = ref.current
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
  }
  useEffect(() => {
    const t = setInterval(() => {
      if (!paused.current) to((i + 1) % slides.length)
    }, 4500)
    return () => clearInterval(t)
  }, [i, slides.length])

  return (
    <div className="absolute inset-0" onPointerEnter={() => (paused.current = true)} onPointerLeave={() => (paused.current = false)}>
      <div ref={ref} onScroll={(e) => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / el.clientWidth)) }} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto">
        {slides.map((s, k) => (
          <div key={k} className="h-full w-full shrink-0 snap-center">{s}</div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
        {slides.map((_, k) => (
          <button key={k} onClick={() => to(k)} aria-label={`Slide ${k + 1}`} className={`h-1.5 rounded-full shadow transition-all ${i === k ? 'w-5 bg-white' : 'w-1.5 bg-white/50'}`} />
        ))}
      </div>
    </div>
  )
}

/* Each slide fills the full hero height. The top part is plain background (no text) so the
   location and search bar read cleanly; the photo sits at the bottom, full width and uncropped. */
const slide = 'relative block h-full w-full overflow-hidden text-left'
const photoBox = 'absolute inset-x-0 bottom-0 aspect-[3/2]'
const fadeTop = { maskImage: 'linear-gradient(to bottom, transparent 0%, #000 22%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 22%)' }
const cta = 'inline-flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-extrabold shadow-lg'

function SlideFeast({ go }: { go: () => void }) {
  return (
    <button onClick={go} className={`${slide} feast-top`}>
      <Rangoli className="absolute top-6 -left-16 size-52 opacity-30" />
      <Rangoli className="absolute top-2 -right-16 size-56 opacity-30" />
      <div className={photoBox}>
        <img src="food/campaign.webp" alt="Chicken biryani and tawa chicken" className="absolute inset-0 h-full w-full object-cover" style={fadeTop} />
        <div className="absolute inset-x-0 top-[12%] flex flex-col items-center text-center">
          <span className="rounded-full bg-haldi px-3 py-0.5 text-[10px] font-extrabold tracking-[0.2em] text-[#5a0a00] uppercase">From our Daniyavi kitchen</span>
          <span className="feast-title mt-1.5 text-[44px] leading-none">The Tawa Feast</span>
          <span className="mt-1.5 -skew-x-6 bg-[#fff3df] px-3 py-0.5 text-[11px] font-extrabold tracking-wide text-[#7a1d00]">BIRYANI · TIKKA · TAWA GRAVIES</span>
        </div>
        <span className={`${cta} absolute bottom-[14%] left-1/2 -translate-x-1/2 bg-ink text-white`}>Order now <Icon name="right" size={15} stroke={3} /></span>
      </div>
    </button>
  )
}

function SlideTawa({ go }: { go: () => void }) {
  return (
    <button onClick={go} className={`${slide} bg-[#140e0a]`}>
      <div className={photoBox}>
        <img src="food/hero.webp" alt="Chicken tawa masala in an iron pan" className="absolute inset-0 h-full w-full object-cover" style={fadeTop} />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex max-w-[60%] flex-col justify-center p-5 pt-8 text-white">
          <span className="text-[10px] font-extrabold tracking-[0.2em] text-haldi uppercase">Hot off the tawa</span>
          <span className="mt-1 font-display text-[26px] leading-[1.02] font-extrabold">Chicken Tawa Masala</span>
          <span className="mt-1 text-xs text-white/80">+ 20 more signature tawa gravies</span>
          <span className={`${cta} mt-3 w-fit bg-chili text-white`}>Order now <Icon name="right" size={15} stroke={3} /></span>
        </div>
      </div>
    </button>
  )
}

function SlideRaan({ go }: { go: () => void }) {
  return (
    <div role="button" tabIndex={0} onClick={go} onKeyDown={(e) => e.key === 'Enter' && go()} className={`${slide} raan-bg cursor-pointer`}>
      <Rangoli className="absolute top-4 -right-16 size-56 opacity-15" />
      <div className={photoBox}>
        {/* Raan served on a dark sizzler plate with a brass rim, glow and steam */}
        <div className="absolute top-1/2 -right-[9%] aspect-square w-[60%] -translate-y-[46%]">
          <span className="absolute -inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(255,170,60,0.55),transparent_62%)] blur-md" />
          <div className="raan-plate anim-float absolute inset-0 rounded-full p-[7%]">
            <img src="food/raan/raan-round.webp" alt="Tandoori roasted raan" className="h-full w-full rounded-full object-cover shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]" />
          </div>
          <div className="absolute -top-[16%] left-[30%] flex gap-3" aria-hidden="true">
            {[0, 0.7, 1.4].map((d) => <span key={d} className="anim-steam h-10 w-2.5 rounded-full bg-white/45 blur-[3px]" style={{ animationDelay: `${d}s` }} />)}
          </div>
        </div>
        <div className="absolute inset-y-0 left-0 z-10 flex w-[50%] flex-col justify-center p-5 pt-6 pr-0 text-white">
          <span className="w-fit rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-chili uppercase">Pre-order only</span>
          <span className="feast-title mt-1.5 text-[40px] leading-[0.92]">Whole<br />Raan</span>
          <span className="mt-1 text-xs font-semibold text-white/85">Book by call · {RESTAURANT.preorderWindow}</span>
          <a href={telHref(RESTAURANT.phone)} onClick={(e) => e.stopPropagation()} className={`${cta} mt-3 w-fit bg-white text-chili`}><Icon name="phone" size={14} /> Call to book</a>
        </div>
      </div>
    </div>
  )
}

function SlideBag({ go }: { go: () => void }) {
  return (
    <button onClick={go} className={`${slide} bg-black`}>
      <div className={photoBox}>
        <img src="food/sign-in.webp" alt="Biryani, paneer, naan and tikka with a delivery bag" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute top-[3%] left-4 text-white">
          <span className="font-script text-[26px] leading-[0.95] text-haldi">Packed hot,<br />sealed tight</span>
          <span className="mt-1 block text-[11px] font-semibold text-white/85">Delivered across Vadodara</span>
        </div>
        <span className={`${cta} absolute top-[6%] right-4 bg-white text-ink`}>Order now <Icon name="right" size={15} stroke={3} /></span>
      </div>
    </button>
  )
}

function Rangoli({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={`pointer-events-none ${className}`} aria-hidden="true">
      <g fill="none" stroke="#a3360a" strokeWidth="2">
        {Array.from({ length: 12 }, (_, k) => (
          <path key={k} d="M100 100 C 112 70, 112 45, 100 20 C 88 45, 88 70, 100 100Z" transform={`rotate(${k * 30} 100 100)`} />
        ))}
        <circle cx="100" cy="100" r="18" />
        <circle cx="100" cy="100" r="88" strokeDasharray="2 7" />
      </g>
      <circle cx="100" cy="100" r="7" fill="#a3360a" />
    </svg>
  )
}
