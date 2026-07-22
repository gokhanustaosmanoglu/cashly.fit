import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Kart } from '../bilesen/Kart'
import { Hata, Yukleniyor } from '../bilesen/Durum'
import { useMukellef } from '../veri/useMukellefler'
import { mukellefEkle, mukellefGuncelle, telefonNormalize, vknGecerliMi } from '../veri/mukellefYaz'

/**
 * Mükellef formu -- ekleme ve düzenleme aynı bileşen.
 *
 * Yalnızca `unvan` zorunlu. Gerisi sonradan doldurulabilir -- müşavir bir
 * mükellefi eklerken elinde her zaman VKN'si olmuyor, formu zorlaştırmak
 * kaydı ertelemesine yol açar. Boş alanlar veritabanında null kalıyor.
 */

const BOS = { unvan: '', sektor: '', vkn: '', telefon: '', kasa: '', tahsilat: '' }

export function MukellefEkle() {
  return <MukellefFormu />
}

export function MukellefDuzenle() {
  const { id } = useParams()
  const { veri, hata, yukleniyor } = useMukellef(id)

  if (yukleniyor) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <Yukleniyor satir={3} />
      </div>
    )
  }
  if (hata || !veri) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <Hata mesaj={hata ?? 'Mükellef bulunamadı.'} />
      </div>
    )
  }

  return (
    <MukellefFormu
      duzenlenenId={veri.id}
      baslangic={{
        unvan: veri.unvan,
        sektor: veri.sektor,
        vkn: veri.vkn ?? '',
        telefon: veri.telefon ?? '',
        kasa: String(veri.kasa || ''),
        tahsilat: String(veri.aylikOrtalamaTahsilat || ''),
      }}
    />
  )
}

function MukellefFormu({
  duzenlenenId,
  baslangic = BOS,
}: {
  duzenlenenId?: string
  baslangic?: typeof BOS
}) {
  const git = useNavigate()
  const [form, setForm] = useState(baslangic)
  const [hata, setHata] = useState<string | null>(null)
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const duzenleme = Boolean(duzenlenenId)

  function alan(ad: keyof typeof BOS) {
    return {
      value: form[ad],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((f) => ({ ...f, [ad]: e.target.value })),
    }
  }

  async function kaydet(olay: React.FormEvent) {
    olay.preventDefault()
    setHata(null)

    if (!form.unvan.trim()) return setHata('Ünvan zorunlu.')
    if (!vknGecerliMi(form.vkn)) return setHata('VKN 10, TCKN 11 haneli olmalı. Boş da bırakabilirsiniz.')

    setKaydediliyor(true)
    const alanlar = {
      unvan: form.unvan,
      sektor: form.sektor,
      vkn: form.vkn,
      telefon: form.telefon,
      kasa: Number(form.kasa) || 0,
      aylikOrtalamaTahsilat: Number(form.tahsilat) || 0,
    }

    try {
      if (duzenlenenId) {
        await mukellefGuncelle(duzenlenenId, alanlar)
        git(`/mukellef/${duzenlenenId}`)
      } else {
        git(`/mukellef/${await mukellefEkle(alanlar)}`)
      }
    } catch (e) {
      setHata((e as Error).message)
      setKaydediliyor(false)
    }
  }

  const girdiSinifi =
    'mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20'
  const etiketSinifi = 'block text-sm font-medium text-slate-700'

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <Link to="/" className="text-sm text-teal-700 hover:underline">
        ← Portföye dön
      </Link>

      <h1 className="mt-3 mb-6 text-xl font-semibold text-slate-900">
        {duzenleme ? 'Mükellefi düzenle' : 'Yeni mükellef'}
      </h1>

      <Kart>
        <form onSubmit={kaydet} className="space-y-4">
          <div>
            <label htmlFor="unvan" className={etiketSinifi}>
              Ünvan <span className="text-rose-600">*</span>
            </label>
            <input
              id="unvan"
              required
              autoFocus
              placeholder="Örnek Tekstil San. ve Tic. Ltd. Şti."
              className={girdiSinifi}
              {...alan('unvan')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sektor" className={etiketSinifi}>
                Sektör
              </label>
              <input id="sektor" placeholder="Tekstil / konfeksiyon" className={girdiSinifi} {...alan('sektor')} />
            </div>
            <div>
              <label htmlFor="vkn" className={etiketSinifi}>
                VKN / TCKN
              </label>
              <input
                id="vkn"
                inputMode="numeric"
                placeholder="10 veya 11 hane"
                className={girdiSinifi}
                {...alan('vkn')}
              />
            </div>
          </div>

          <div>
            <label htmlFor="telefon" className={etiketSinifi}>
              Telefon
            </label>
            <input id="telefon" inputMode="tel" placeholder="0532 000 00 00" className={girdiSinifi} {...alan('telefon')} />
            {form.telefon && (
              <p className="mt-1 text-xs text-slate-500">Kaydedilecek: {telefonNormalize(form.telefon)}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kasa" className={etiketSinifi}>
                Kasa / banka bakiyesi (TL)
              </label>
              <input id="kasa" type="number" min="0" step="1000" placeholder="0" className={girdiSinifi} {...alan('kasa')} />
            </div>
            <div>
              <label htmlFor="tahsilat" className={etiketSinifi}>
                Aylık ortalama tahsilat (TL)
              </label>
              <input
                id="tahsilat"
                type="number"
                min="0"
                step="10000"
                placeholder="0"
                className={girdiSinifi}
                {...alan('tahsilat')}
              />
              <p className="mt-1 text-xs text-slate-500">Nakit tahmininin taban çizgisi. Sonradan da girilebilir.</p>
            </div>
          </div>

          {hata && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{hata}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={kaydediliyor}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600 disabled:opacity-60"
            >
              {kaydediliyor ? 'Kaydediliyor…' : duzenleme ? 'Değişiklikleri kaydet' : 'Kaydet'}
            </button>
            <Link to="/" className="text-sm text-slate-600 hover:underline">
              Vazgeç
            </Link>
          </div>
        </form>
      </Kart>
    </div>
  )
}
