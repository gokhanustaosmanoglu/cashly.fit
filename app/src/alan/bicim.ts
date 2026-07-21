/** Demo boyunca "bugün" sabit -- ekran her açılışta aynı görünsün diye. */
export const BUGUN = new Date('2026-07-20T00:00:00')

const tlBicim = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
})

export function tl(tutar: number): string {
  return tlBicim.format(tutar)
}

/** Grafik ekseni ve dar kartlar için kısaltılmış hali: 1.250.000 -> 1,25 mn */
export function tlKisa(tutar: number): string {
  const mutlak = Math.abs(tutar)
  if (mutlak >= 1_000_000) return `${(tutar / 1_000_000).toFixed(2).replace('.', ',')} mn`
  if (mutlak >= 1_000) return `${Math.round(tutar / 1000)} bin`
  return String(Math.round(tutar))
}

export function tarih(iso: string): string {
  return new Date(iso).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/** İki tarih arası gün farkı. Pozitif = ilk tarih geçmişte. */
export function gunFarki(iso: string, referans: Date = BUGUN): number {
  const ms = referans.getTime() - new Date(iso).getTime()
  return Math.round(ms / 86_400_000)
}

export function vadesiGectiMi(fatura: { vadeTarihi: string; tahsilTarihi: string | null }): boolean {
  return fatura.tahsilTarihi === null && gunFarki(fatura.vadeTarihi) > 0
}
