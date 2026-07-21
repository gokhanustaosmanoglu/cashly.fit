import type { RiskSinifi } from '../alan/tipler'
import { sinifEtiketi } from '../alan/risk'

const renkler: Record<RiskSinifi, string> = {
  saglikli: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  izlemede: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  riskli: 'bg-red-50 text-red-700 ring-red-600/20',
}

export function RiskRozeti({ sinif }: { sinif: RiskSinifi }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${renkler[sinif]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {sinifEtiketi[sinif]}
    </span>
  )
}
