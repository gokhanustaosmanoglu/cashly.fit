import type { ReactNode } from 'react'

export function Kart({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white ${className}`}>{children}</div>
  )
}

export function OlcuKarti({
  baslik,
  deger,
  altBilgi,
  vurgu,
}: {
  baslik: string
  deger: string
  altBilgi?: string
  vurgu?: 'iyi' | 'kotu'
}) {
  const degerRengi =
    vurgu === 'kotu' ? 'text-red-600' : vurgu === 'iyi' ? 'text-emerald-600' : 'text-slate-900'

  return (
    <Kart className="p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{baslik}</div>
      <div className={`mt-2 text-2xl font-semibold tabular-nums ${degerRengi}`}>{deger}</div>
      {altBilgi && <div className="mt-1 text-xs text-slate-500">{altBilgi}</div>}
    </Kart>
  )
}
