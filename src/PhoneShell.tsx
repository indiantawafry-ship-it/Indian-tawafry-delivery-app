import { useEffect, useState, type ReactNode } from 'react'
import { go } from './App'
import { Icon, Logo } from './ui'
import { useNow } from './ui'

type Props = {
  app: string
  intro: string
  tips: string[]
  dark?: boolean
  warm?: boolean
  children: ReactNode
}

/** Desktop: a phone on a leaf backdrop with a side panel. Phone-sized screens: the app fills the viewport. */
// Real screen 440 × 956 + 9px bezel + 4px frame on each side.
const OUTER_W = 466
const OUTER_H = 982

function usePhoneFit() {
  const read = () => {
    const desktop = window.innerWidth >= 640
    const side = window.innerWidth >= 1024 ? 300 + 56 : 0
    const scale = Math.min(1, (window.innerHeight - 32) / OUTER_H, (window.innerWidth - side - 48) / OUTER_W)
    return { desktop, scale: Math.max(0.45, scale) }
  }
  const [fit, setFit] = useState(read)
  useEffect(() => {
    const on = () => setFit(read())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return fit
}

export default function PhoneShell({ app, intro, tips, dark = false, warm = false, children }: Props) {
  const now = useNow(30000)
  const { desktop, scale } = usePhoneFit()
  return (
    <div className="leaf-bg-dark flex min-h-[100dvh] items-center justify-center gap-14 sm:p-4">
      <aside className="hidden w-[300px] text-white lg:block">
        <button onClick={() => go('home')} className="mb-10 flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/15 hover:bg-white/15">
          <Icon name="left" size={16} /> All apps
        </button>
        <div><Logo size="md" /></div>
        <p className="mt-6 text-xs font-extrabold tracking-[0.2em] text-haldi uppercase">{app}</p>
        <p className="mt-2 text-white/75">{intro}</p>
        <ul className="mt-6 space-y-3 text-sm text-white/70">
          {tips.map((t) => (
            <li key={t} className="flex gap-2.5"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-haldi" />{t}</li>
          ))}
        </ul>
        <div className="mt-8 flex gap-2 text-xs">
          {(['customer', 'rider', 'admin'] as const).map((r) => (
            <a key={r} href={`#/${r}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-bold text-white/70 ring-1 ring-white/15 hover:bg-white/10 hover:text-white">
              {r === 'customer' ? 'Customer' : r === 'rider' ? 'Rider' : 'Admin'} <Icon name="external" size={12} />
            </a>
          ))}
        </div>
      </aside>

      {desktop ? (
        // Desktop preview: the screen is laid out at the real 6.9" size (440 × 956 points),
        // then the whole phone is scaled evenly to fit the window, so nothing is squashed.
        <div className="shrink-0" style={{ width: OUTER_W * scale, height: OUTER_H * scale }}>
          <div className="relative origin-top-left" style={{ width: OUTER_W, height: OUTER_H, transform: `scale(${scale})` }}>
            {/* side buttons: action + volume up/down on the left, side button + camera control on the right */}
            <span className="phone-metal absolute top-[178px] -left-[3px] h-[34px] w-[4px] rounded-l-[3px]" />
            <span className="phone-metal absolute top-[238px] -left-[3px] h-[62px] w-[4px] rounded-l-[3px]" />
            <span className="phone-metal absolute top-[314px] -left-[3px] h-[62px] w-[4px] rounded-l-[3px]" />
            <span className="phone-metal absolute top-[272px] -right-[3px] h-[100px] w-[4px] rounded-r-[3px]" />
            <span className="absolute top-[520px] -right-[2px] h-[58px] w-[3px] rounded-r-[2px] bg-gradient-to-b from-[#26292e] via-[#4b5058] to-[#26292e]" />

            <div className="phone-frame h-full w-full rounded-[70px] p-[4px]">
              <div className="h-full w-full rounded-[66px] bg-black p-[9px]">
                <div className="relative flex h-full flex-col overflow-hidden rounded-[57px] bg-white">
                  {/* Dynamic Island */}
                  <span className="pointer-events-none absolute top-[11px] left-1/2 z-40 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black">
                    <span className="absolute top-1/2 right-[13px] size-[12px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#34466b,#0a0d14_62%)]" />
                  </span>
                  <div className={`z-30 grid h-[54px] shrink-0 grid-cols-[1fr_126px_1fr] items-center pt-[4px] text-[17px] font-semibold tracking-[-0.01em] ${warm ? 'absolute inset-x-0 top-0 bg-transparent text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]' : dark ? 'relative bg-leaf-800 text-white' : 'relative bg-white text-ink'}`} style={{ fontFamily: '-apple-system, "SF Pro Text", "Segoe UI", Manrope, sans-serif' }}>
                    <span className="text-center">{new Date(now).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: false })}</span>
                    <span />
                    <span className="flex items-center justify-center gap-[6px]">
                      <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3.2" height="4" rx="1" /><rect x="4.8" y="5.5" width="3.2" height="6.5" rx="1" /><rect x="9.6" y="3" width="3.2" height="9" rx="1" /><rect x="14.4" y="0" width="3.2" height="12" rx="1" /></svg>
                      <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor" aria-hidden="true"><path d="M8.5 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8.5.6 10.2 10.2 0 0 0 1.3 3.5l1.2 1.2a8.5 8.5 0 0 1 6-2.4zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2a6.8 6.8 0 0 0-9.6 0l1.2 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.4c.5 0 1 .2 1.3.5L8.5 11 7.2 9.6c.3-.3.8-.5 1.3-.5z" /></svg>
                      <svg width="27" height="13" viewBox="0 0 27 13" fill="none" aria-hidden="true"><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="18" height="9" rx="2.4" fill="currentColor" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity="0.45" /></svg>
                    </span>
                  </div>
                  <div className="relative min-h-0 flex-1">{children}</div>
                  {/* home indicator */}
                  <span className={`pointer-events-none absolute bottom-[8px] left-1/2 z-40 h-[5px] w-[140px] -translate-x-1/2 rounded-full ${dark ? 'bg-white/80' : 'bg-black/85'}`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative h-[100dvh] w-full overflow-hidden bg-white">{children}</div>
      )}
    </div>
  )
}
