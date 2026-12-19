import { useStore } from '../store'
import { AREAS, RESTAURANT } from '../data'
import { Icon, input } from '../ui'

export function AddressFields({ v, set }: { v: { label: string; line: string; area: string; landmark: string }; set: (p: Partial<{ label: string; line: string; area: string; landmark: string }>) => void }) {
  const { settings } = useStore()
  const areas = AREAS.filter((a) => settings.areas.includes(a))
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {['Home', 'Work', 'Other'].map((l) => (
          <button type="button" key={l} onClick={() => set({ label: l })} className={`rounded-full px-4 py-2 text-sm font-bold ring-1 transition ${v.label === l ? 'bg-leaf-700 text-white ring-leaf-700' : 'bg-white text-ink ring-line'}`}>{l}</button>
        ))}
      </div>
      <input className={input} placeholder="Flat / house no., building, street" value={v.line} onChange={(e) => set({ line: e.target.value })} aria-label="Flat, house and street" />
      <div className="relative">
        <select className={`${input} appearance-none pr-10`} value={v.area} onChange={(e) => set({ area: e.target.value })} aria-label="Area in Vadodara">
          <option value="">Select area in Vadodara</option>
          {areas.map((a) => <option key={a}>{a}</option>)}
        </select>
        <Icon name="down" size={18} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted" />
      </div>
      <input className={input} placeholder="Landmark (optional)" value={v.landmark} onChange={(e) => set({ landmark: e.target.value })} aria-label="Landmark" />
      <p className="flex items-center gap-1.5 text-xs text-muted"><Icon name="info" size={14} /> We deliver only within {RESTAURANT.city} city.</p>
    </div>
  )
}

