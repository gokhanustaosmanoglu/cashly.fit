import { useState } from 'react'
import { Kart } from '../bilesen/Kart'
import type { Cari, Cek } from '../alan/tipler'
import {
  bugunIso,
  cariEkle,
  cekEkle,
  cekHatasi,
  faturaEkle,
  faturaHatasi,
  gunEkle,
} from '../veri/kayitYaz'

/**
 * Mükellef detayındaki elle veri girişi: cari, fatura, çek.
 *
 * Üç form tek panelde, aynı anda yalnızca biri açık. Ayrı sayfaya gitmiyoruz:
 * müşavir kaydı girdikten sonra risk listesinin ve grafiğin değiştiğini aynı
 * ekranda görmeli -- ürünün değeri o anda anlaşılıyor.
 */

type Acik = 'cari' | 'fatura' | 'cek' | null

/** Yeni faturada vade, kesimden kaç gün sonra önerilsin. Sahadaki yaygın vade. */
const VARSAYILAN_VADE_GUN = 30

const girdi =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20'
const etiket = 'block text-sm font-medium text-slate-700'
const anaDugme =
  'rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600 disabled:opacity-60'

export function VeriGirisi({
  mukellefId,
  cariler,
  kaydedildi,
}: {
  mukellefId: string
  cariler: Cari[]
  /** Kayıt başarıyla yazıldıktan sonra çağrılır; üst bileşen veriyi yeniden çeker. */
  kaydedildi: () => void
}) {
  const [acik, setAcik] = useState<Acik>(null)
  const cariYok = cariler.length === 0

  function sekme(ad: Exclude<Acik, null>, yazi: string, kapali = false) {
    const secili = acik === ad
    return (
      <button
        type="button"
        disabled={kapali}
        onClick={() => setAcik(secili ? null : ad)}
        className={
          secili
            ? 'rounded-lg bg-teal-700 px-3 py-1.5 text-sm font-medium text-white'
            : 'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-teal-600 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-50'
        }
      >
        {yazi}
      </button>
    )
  }

  function bitti() {
    setAcik(null)
    kaydedildi()
  }

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-2">
        {sekme('cari', '+ Cari ekle')}
        {sekme('fatura', '+ Fatura ekle', cariYok)}
        {sekme('cek', '+ Çek ekle', cariYok)}
        {cariYok && <span className="text-xs text-slate-500">Fatura ve çek için önce bir cari ekleyin.</span>}
      </div>

      {acik && (
        <Kart className="mt-3 p-5">
          {acik === 'cari' && <CariFormu mukellefId={mukellefId} bitti={bitti} />}
          {acik === 'fatura' && <FaturaFormu mukellefId={mukellefId} cariler={cariler} bitti={bitti} />}
          {acik === 'cek' && <CekFormu mukellefId={mukellefId} cariler={cariler} bitti={bitti} />}
        </Kart>
      )}
    </div>
  )
}

/** Kaydetme durumunu üç form da aynı şekilde yönetiyor. */
function useKaydet(bitti: () => void) {
  const [hata, setHata] = useState<string | null>(null)
  const [kaydediliyor, setKaydediliyor] = useState(false)

  async function calistir(dogrulama: string | null, is: () => Promise<unknown>) {
    setHata(dogrulama)
    if (dogrulama) return
    setKaydediliyor(true)
    try {
      await is()
      bitti()
    } catch (e) {
      setHata((e as Error).message)
      setKaydediliyor(false)
    }
  }

  return { hata, kaydediliyor, calistir }
}

function FormAlti({ hata, kaydediliyor }: { hata: string | null; kaydediliyor: boolean }) {
  return (
    <>
      {hata && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{hata}</p>}
      <button type="submit" disabled={kaydediliyor} className={anaDugme}>
        {kaydediliyor ? 'Kaydediliyor…' : 'Kaydet'}
      </button>
    </>
  )
}

function CariSecimi({ cariler, deger, degisti }: { cariler: Cari[]; deger: string; degisti: (id: string) => void }) {
  const sirali = [...cariler].sort((a, b) => a.unvan.localeCompare(b.unvan, 'tr'))
  return (
    <div>
      <label htmlFor="cari" className={etiket}>
        Cari <span className="text-rose-600">*</span>
      </label>
      <select id="cari" required className={girdi} value={deger} onChange={(e) => degisti(e.target.value)}>
        <option value="">Seçin…</option>
        {sirali.map((c) => (
          <option key={c.id} value={c.id}>
            {c.unvan}
          </option>
        ))}
      </select>
    </div>
  )
}

function CariFormu({ mukellefId, bitti }: { mukellefId: string; bitti: () => void }) {
  const [unvan, setUnvan] = useState('')
  const { hata, kaydediliyor, calistir } = useKaydet(bitti)

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        calistir(unvan.trim() ? null : 'Ünvan zorunlu.', () => cariEkle(mukellefId, unvan))
      }}
    >
      <div>
        <label htmlFor="cari-unvan" className={etiket}>
          Cari ünvanı <span className="text-rose-600">*</span>
        </label>
        <input
          id="cari-unvan"
          autoFocus
          required
          placeholder="Mükellefin alacaklı olduğu firma"
          className={girdi}
          value={unvan}
          onChange={(e) => setUnvan(e.target.value)}
        />
        <p className="mt-1 text-xs text-slate-500">
          Cari, mükellefinizin fatura kestiği müşterisidir. Risk skoru cari bazında hesaplanır.
        </p>
      </div>
      <FormAlti hata={hata} kaydediliyor={kaydediliyor} />
    </form>
  )
}

function FaturaFormu({ mukellefId, cariler, bitti }: { mukellefId: string; cariler: Cari[]; bitti: () => void }) {
  const bugun = bugunIso()
  const [form, setForm] = useState({
    cariId: cariler.length === 1 ? cariler[0].id : '',
    faturaNo: '',
    tutar: '',
    kesimTarihi: bugun,
    vadeTarihi: gunEkle(bugun, VARSAYILAN_VADE_GUN),
    tahsilTarihi: '',
  })
  // Kullanıcı vadeyi elle değiştirdiyse kesim tarihi oynayınca üstüne yazmıyoruz.
  const [vadeElle, setVadeElle] = useState(false)
  const { hata, kaydediliyor, calistir } = useKaydet(bitti)

  function kesimDegisti(yeni: string) {
    setForm((f) => ({
      ...f,
      kesimTarihi: yeni,
      vadeTarihi: vadeElle || !yeni ? f.vadeTarihi : gunEkle(yeni, VARSAYILAN_VADE_GUN),
    }))
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        const yeni = { ...form, tutar: Number(form.tutar) }
        calistir(faturaHatasi(yeni), () => faturaEkle(mukellefId, yeni))
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <CariSecimi cariler={cariler} deger={form.cariId} degisti={(cariId) => setForm((f) => ({ ...f, cariId }))} />
        <div>
          <label htmlFor="fatura-no" className={etiket}>
            Fatura no
          </label>
          <input
            id="fatura-no"
            placeholder="İsteğe bağlı"
            className={girdi}
            value={form.faturaNo}
            onChange={(e) => setForm((f) => ({ ...f, faturaNo: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="fatura-tutar" className={etiket}>
            Tutar (TL) <span className="text-rose-600">*</span>
          </label>
          <input
            id="fatura-tutar"
            type="number"
            min="0.01"
            step="0.01"
            required
            placeholder="0"
            className={girdi}
            value={form.tutar}
            onChange={(e) => setForm((f) => ({ ...f, tutar: e.target.value }))}
          />
        </div>
        <div>
          <label htmlFor="fatura-kesim" className={etiket}>
            Kesim tarihi <span className="text-rose-600">*</span>
          </label>
          <input
            id="fatura-kesim"
            type="date"
            required
            className={girdi}
            value={form.kesimTarihi}
            onChange={(e) => kesimDegisti(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="fatura-vade" className={etiket}>
            Vade tarihi <span className="text-rose-600">*</span>
          </label>
          <input
            id="fatura-vade"
            type="date"
            required
            min={form.kesimTarihi || undefined}
            className={girdi}
            value={form.vadeTarihi}
            onChange={(e) => {
              setVadeElle(true)
              setForm((f) => ({ ...f, vadeTarihi: e.target.value }))
            }}
          />
        </div>
      </div>

      <div className="sm:w-1/3 sm:pr-3">
        <label htmlFor="fatura-tahsil" className={etiket}>
          Tahsil tarihi
        </label>
        <input
          id="fatura-tahsil"
          type="date"
          min={form.kesimTarihi || undefined}
          className={girdi}
          value={form.tahsilTarihi}
          onChange={(e) => setForm((f) => ({ ...f, tahsilTarihi: e.target.value }))}
        />
        <p className="mt-1 text-xs text-slate-500">Boş bırakırsanız fatura açık sayılır.</p>
      </div>

      <FormAlti hata={hata} kaydediliyor={kaydediliyor} />
    </form>
  )
}

const CEK_DURUMLARI: { deger: Cek['durum']; yazi: string }[] = [
  { deger: 'portfoyde', yazi: 'Portföyde (vadesi bekleniyor)' },
  { deger: 'tahsil', yazi: 'Tahsil edildi' },
  { deger: 'karsiliksiz', yazi: 'Karşılıksız çıktı' },
]

function CekFormu({ mukellefId, cariler, bitti }: { mukellefId: string; cariler: Cari[]; bitti: () => void }) {
  const [form, setForm] = useState({
    cariId: cariler.length === 1 ? cariler[0].id : '',
    tutar: '',
    vadeTarihi: '',
    durum: 'portfoyde' as Cek['durum'],
  })
  const { hata, kaydediliyor, calistir } = useKaydet(bitti)

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        const yeni = { ...form, tutar: Number(form.tutar) }
        calistir(cekHatasi(yeni), () => cekEkle(mukellefId, yeni))
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <CariSecimi cariler={cariler} deger={form.cariId} degisti={(cariId) => setForm((f) => ({ ...f, cariId }))} />
        <div>
          <label htmlFor="cek-tutar" className={etiket}>
            Tutar (TL) <span className="text-rose-600">*</span>
          </label>
          <input
            id="cek-tutar"
            type="number"
            min="0.01"
            step="0.01"
            required
            placeholder="0"
            className={girdi}
            value={form.tutar}
            onChange={(e) => setForm((f) => ({ ...f, tutar: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cek-vade" className={etiket}>
            Çekin vadesi <span className="text-rose-600">*</span>
          </label>
          <input
            id="cek-vade"
            type="date"
            required
            className={girdi}
            value={form.vadeTarihi}
            onChange={(e) => setForm((f) => ({ ...f, vadeTarihi: e.target.value }))}
          />
        </div>
        <div>
          <label htmlFor="cek-durum" className={etiket}>
            Durum
          </label>
          <select
            id="cek-durum"
            className={girdi}
            value={form.durum}
            onChange={(e) => setForm((f) => ({ ...f, durum: e.target.value as Cek['durum'] }))}
          >
            {CEK_DURUMLARI.map((d) => (
              <option key={d.deger} value={d.deger}>
                {d.yazi}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">Karşılıksız çek, o carinin risk skorunu yükseltir.</p>
        </div>
      </div>

      <FormAlti hata={hata} kaydediliyor={kaydediliyor} />
    </form>
  )
}
