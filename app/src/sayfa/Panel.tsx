import { Link } from 'react-router-dom'
import {
  acikAlacakToplami,
  gecikmisAlacakToplami,
  mukellefSinifi,
  nakitTahmini,
  sikismaUyarisi,
  sinifSebebi,
} from '../alan/tahmin'
import { tl } from '../alan/bicim'
import { RiskRozeti } from '../bilesen/RiskRozeti'
import { Kart, OlcuKarti } from '../bilesen/Kart'
import { Bos, Hata, Yukleniyor } from '../bilesen/Durum'
import { SatirMenusu } from '../bilesen/SatirMenusu'
import { useMukellefler } from '../veri/useMukellefler'
import { demoModuMu, yol } from '../veri/mukellefler'
import { mukellefArsivle, mukellefKaliciSil } from '../veri/mukellefYaz'
import { useNavigate } from 'react-router-dom'
import type { Musteri, RiskSinifi } from '../alan/tipler'

const siralama: Record<RiskSinifi, number> = { riskli: 0, izlemede: 1, saglikli: 2 }

export function Panel() {
  const { veri, hata, yukleniyor } = useMukellefler()

  if (yukleniyor) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Yukleniyor satir={4} />
      </div>
    )
  }

  if (hata) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Hata mesaj={hata} />
      </div>
    )
  }

  return <PanelIcerik musteriler={veri ?? []} />
}

function PanelIcerik({ musteriler }: { musteriler: Musteri[] }) {
  const git = useNavigate()
  const demo = demoModuMu()

  /**
   * Arşivleme ve silme sonrası sayfayı yeniliyoruz.
   *
   * Yerel state'i elle güncellemek daha "akıllı" görünürdü ama listeyi gerçekten
   * veritabanının söylediğiyle uyumlu tutmanın en dürüst yolu bu. Optimistik
   * güncelleme, işlem sunucuda başarısız olduğunda ekranın yalan söylemesine
   * yol açar -- mali veride kabul edilemez.
   */
  async function yenile() {
    window.location.reload()
  }

  /** Demo veri gerçek değil; yıkıcı eylemler orada anlamsız ama menü görünür kalmalı. */
  function demoUyarisi(): boolean {
    if (!demo) return false
    alert('Bu örnek portföy. Değişiklik yapmak için giriş yapıp kendi mükelleflerinizi ekleyin.')
    return true
  }

  async function arsivle(m: Musteri) {
    if (demoUyarisi()) return
    if (!confirm(`"${m.unvan}" arşivlenecek.\n\nKayıtlar silinmez, sadece listeden çıkar. Arşivden geri alabilirsiniz.`)) return
    try {
      await mukellefArsivle(m.id)
      await yenile()
    } catch (e) {
      alert((e as Error).message)
    }
  }

  async function kaliciSil(m: Musteri) {
    if (demoUyarisi()) return
    const onay = prompt(
      `"${m.unvan}" ve ona bağlı TÜM cariler, faturalar, çekler ve giderler kalıcı olarak silinecek.\n\n` +
        `Bu işlem geri alınamaz. Devam etmek için mükellefin ünvanını yazın:`,
    )
    if (onay === null) return
    if (onay.trim() !== m.unvan.trim()) return alert('Ünvan eşleşmedi, silme iptal edildi.')
    try {
      await mukellefKaliciSil(m.id)
      await yenile()
    } catch (e) {
      alert((e as Error).message)
    }
  }

  const satirlar = musteriler
    .map((musteri) => {
      const tahmin = nakitTahmini(musteri)
      return {
        musteri,
        sinif: mukellefSinifi(musteri),
        sebep: sinifSebebi(musteri),
        acik: acikAlacakToplami(musteri),
        gecikmis: gecikmisAlacakToplami(musteri),
        sikisma: sikismaUyarisi(tahmin),
      }
    })
    .sort((a, b) => siralama[a.sinif] - siralama[b.sinif] || b.gecikmis - a.gecikmis)

  const toplamGecikmis = satirlar.reduce((top, s) => top + s.gecikmis, 0)
  const sikisanlar = satirlar.filter((s) => s.sikisma !== null)

  if (!musteriler.length) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <header className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">Müşteri portföyü</h1>
        </header>
        <Bos
          baslik="Henüz mükellef eklemediniz"
          aciklama="Portföyünüze ilk mükellefi ekleyin; nakit akışı ve alacak riski otomatik hesaplanacak."
          eylem={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/mukellef/yeni"
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600"
              >
                + Mükellef ekle
              </Link>
              <a href="/?demo=1" className="text-sm text-slate-600 hover:underline">
                Önce örnek portföye bak
              </a>
            </div>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Müşteri portföyü</h1>
          <p className="mt-1 text-sm text-slate-600">
            {musteriler.length} mükellef · risk sırasına göre dizildi
            {demoModuMu() && ' · örnek veri'}
          </p>
        </div>
        {!demoModuMu() && (
          <Link
            to="/mukellef/yeni"
            className="shrink-0 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-600"
          >
            + Mükellef ekle
          </Link>
        )}
      </header>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <OlcuKarti
          baslik="Portföydeki gecikmiş alacak"
          deger={tl(toplamGecikmis)}
          altBilgi="Vadesi geçmiş, hâlâ açık"
          vurgu={toplamGecikmis > 0 ? 'kotu' : undefined}
        />
        <OlcuKarti
          baslik="90 gün içinde sıkışacak"
          deger={`${sikisanlar.length} mükellef`}
          altBilgi={sikisanlar.length ? sikisanlar.map((s) => s.musteri.unvan.split(' ')[0]).join(', ') : 'Temiz'}
          vurgu={sikisanlar.length ? 'kotu' : 'iyi'}
        />
        <OlcuKarti
          baslik="Toplam açık alacak"
          deger={tl(satirlar.reduce((top, s) => top + s.acik, 0))}
          altBilgi="Tahsil edilmemiş fatura"
        />
      </div>

      <Kart className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="sutun-basligi">Mükellef</th>
                <th className="sutun-basligi">Durum</th>
                <th className="sutun-basligi text-right">Kasa</th>
                <th className="sutun-basligi text-right">Gecikmiş</th>
                <th className="sutun-basligi text-right">Açık alacak</th>
                <th className="sutun-basligi">Uyarı</th>
                <th className="sutun-basligi w-12"><span className="sr-only">İşlemler</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {satirlar.map(({ musteri, sinif, sebep, acik, gecikmis, sikisma }) => (
                <tr key={musteri.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      to={yol(`/mukellef/${musteri.id}`)}
                      className="font-medium text-slate-900 hover:text-teal-700"
                    >
                      {musteri.unvan}
                    </Link>
                    <div className="text-xs text-slate-500">{musteri.sektor}</div>
                  </td>
                  <td className="px-4 py-3">
                    <RiskRozeti sinif={sinif} />
                    {sebep && <div className="mt-0.5 text-[11px] text-slate-500">{sebep}</div>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">{tl(musteri.kasa)}</td>
                  <td
                    className={`px-4 py-3 text-right tabular-nums font-medium ${
                      gecikmis > 0 ? 'text-red-600' : 'text-slate-400'
                    }`}
                  >
                    {gecikmis > 0 ? tl(gecikmis) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">{tl(acik)}</td>
                  <td className="px-4 py-3 text-xs">
                    {sikisma ? (
                      <span className="text-red-600">{sikisma.gun}. günde kasa eksiye düşüyor</span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-2 py-3">
                    <SatirMenusu
                      etiket={`${musteri.unvan} işlemleri`}
                      eylemler={[
                        { etiket: 'Aç', calistir: () => git(yol(`/mukellef/${musteri.id}`)) },
                        {
                          etiket: 'Düzenle',
                          calistir: () =>
                            demoUyarisi() || git(`/mukellef/${musteri.id}/duzenle`),
                        },
                        { etiket: 'Arşivle', calistir: () => arsivle(musteri), ayirici: true },
                        { etiket: 'Kalıcı sil', calistir: () => kaliciSil(musteri), yikici: true },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kart>
    </div>
  )
}
