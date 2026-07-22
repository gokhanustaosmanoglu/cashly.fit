import { Kart } from './Kart'

/**
 * Yükleniyor / hata / boş durum ekranları.
 *
 * Üçü de tasarlanmış olmalı: boş tablo göstermek "veri yok mu, bozuk mu?"
 * sorusunu müşavirin kafasında bırakır. Bir mali müşavir belirsizliği güvensizlik
 * olarak okur.
 */

export function Yukleniyor({ satir = 3 }: { satir?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Yükleniyor">
      {Array.from({ length: satir }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
      ))}
    </div>
  )
}

export function Hata({ mesaj }: { mesaj: string }) {
  return (
    <Kart>
      <h2 className="text-sm font-semibold text-rose-700">Veri getirilemedi</h2>
      <p className="mt-1 text-sm text-slate-600">{mesaj}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
      >
        Yeniden dene
      </button>
    </Kart>
  )
}

export function Bos({
  baslik,
  aciklama,
  eylem,
}: {
  baslik: string
  aciklama: string
  eylem?: React.ReactNode
}) {
  return (
    <Kart>
      <div className="py-6 text-center">
        <h2 className="text-sm font-semibold text-slate-900">{baslik}</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">{aciklama}</p>
        {eylem && <div className="mt-4">{eylem}</div>}
      </div>
    </Kart>
  )
}
