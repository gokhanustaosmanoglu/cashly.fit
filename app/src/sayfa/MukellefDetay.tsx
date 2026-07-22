import { Link, useParams } from 'react-router-dom'
import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { nakitTahmini, acikAlacakToplami, gecikmisAlacakToplami, sikismaUyarisi } from '../alan/tahmin'
import { riskGerekcesi, riskSinifi, riskSkoru, sinyalleriTopla } from '../alan/risk'
import { gunFarki, tarih, tl, tlKisa, vadesiGectiMi } from '../alan/bicim'
import { RiskRozeti } from '../bilesen/RiskRozeti'
import { Kart, OlcuKarti } from '../bilesen/Kart'
import { Hata, Yukleniyor } from '../bilesen/Durum'
import { useMukellef } from '../veri/useMukellefler'
import type { Musteri } from '../alan/tipler'

export function MukellefDetay() {
  const { id } = useParams()
  const { veri, hata, yukleniyor } = useMukellef(id)

  if (yukleniyor) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Yukleniyor satir={5} />
      </div>
    )
  }

  if (hata || !veri) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Hata mesaj={hata ?? 'Mükellef bulunamadı.'} />
        <Link to="/" className="mt-3 inline-block text-sm text-teal-700 hover:underline">
          ← Portföye dön
        </Link>
      </div>
    )
  }

  return <DetayIcerik musteri={veri} />
}

function DetayIcerik({ musteri }: { musteri: Musteri }) {
  const tahmin = nakitTahmini(musteri)
  const sikisma = sikismaUyarisi(tahmin)

  const grafikVerisi = [
    { etiket: 'Bugün', kotu: musteri.kasa, beklenen: musteri.kasa, iyi: musteri.kasa },
    ...tahmin.map((t) => ({
      etiket: `${t.gun}. gün`,
      kotu: t.kotu,
      beklenen: t.beklenen,
      iyi: t.iyi,
      bant: [t.kotu, t.iyi] as [number, number],
    })),
  ]

  const cariler = musteri.cariler
    .map((cari) => {
      const sinyaller = sinyalleriTopla(cari, musteri.faturalar, musteri.cekler)
      const skor = riskSkoru(sinyaller)
      return { cari, sinyaller, skor, sinif: riskSinifi(skor) }
    })
    .sort((a, b) => b.skor - a.skor)

  const acikFaturalar = musteri.faturalar
    .filter((f) => f.tahsilTarihi === null)
    .sort((a, b) => a.vadeTarihi.localeCompare(b.vadeTarihi))

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Link to="/" className="text-sm text-slate-500 hover:text-teal-700">
        ← Portföy
      </Link>

      <header className="mt-3 mb-6">
        <h1 className="text-xl font-semibold text-slate-900">{musteri.unvan}</h1>
        <p className="mt-1 text-sm text-slate-600">{musteri.sektor}</p>
      </header>

      {sikisma && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <strong className="font-semibold">Sıkışma uyarısı:</strong> mevcut tahsilat temposuyla{' '}
          {sikisma.gun}. günde kasa {tl(sikisma.beklenen)} seviyesine düşüyor. Gecikmiş alacakların
          tahsili öne alınmazsa maaş/SGK ödemesi riske giriyor.
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <OlcuKarti baslik="Kasa" deger={tl(musteri.kasa)} altBilgi="Bugün itibarıyla" />
        <OlcuKarti baslik="Açık alacak" deger={tl(acikAlacakToplami(musteri))} />
        <OlcuKarti
          baslik="Gecikmiş"
          deger={tl(gecikmisAlacakToplami(musteri))}
          vurgu={gecikmisAlacakToplami(musteri) > 0 ? 'kotu' : undefined}
        />
        <OlcuKarti
          baslik="Aylık sabit gider"
          deger={tl(musteri.sabitGiderler.reduce((t, g) => t + g.tutar, 0))}
          altBilgi="Maaş, SGK, kira, KDV"
        />
      </div>

      <Kart className="mb-6 p-5">
        <div className="mb-1 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Nakit tahmini — 30/60/90 gün</h2>
          <span className="text-xs text-slate-500">Gölgeli alan = senaryo aralığı</span>
        </div>
        <p className="mb-4 text-xs text-slate-500">
          Alt sınır riskli carilerin hiç ödemediği, üst sınır hepsinin ödediği durumu gösterir.
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={grafikVerisi} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
              <XAxis dataKey="etiket" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={tlKisa}
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip
                // "bant" serisi [alt, üst] dizisi döndürüyor, tekil sayı değil.
                formatter={(deger) =>
                  Array.isArray(deger)
                    ? `${tl(Number(deger[0]))} – ${tl(Number(deger[1]))}`
                    : tl(Number(deger))
                }
                labelStyle={{ color: '#0f172a', fontWeight: 600 }}
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
              />
              <Area dataKey="bant" stroke="none" fill="#0f766e" fillOpacity={0.12} name="Senaryo aralığı" />
              <Line
                dataKey="beklenen"
                stroke="#0f766e"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#0f766e' }}
                name="Beklenen"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Kart>

      <div className="grid gap-6 lg:grid-cols-2">
        <Kart className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Önce kimi aramalı</h2>
            <p className="mt-0.5 text-xs text-slate-500">Risk skoruna göre sıralı</p>
          </div>
          <ul className="divide-y divide-slate-100">
            {cariler.map(({ cari, sinyaller, sinif }) => (
              <li key={cari.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900">{cari.unvan}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{riskGerekcesi(sinyaller)}</div>
                  </div>
                  <RiskRozeti sinif={sinif} />
                </div>
                <div className="mt-2 flex gap-4 text-xs text-slate-600">
                  <span>
                    Açık: <span className="tabular-nums font-medium">{tl(sinyaller.acikTutar)}</span>
                  </span>
                  {sinyaller.gecikmisTutar > 0 && (
                    <span className="text-red-600">
                      Gecikmiş:{' '}
                      <span className="tabular-nums font-medium">{tl(sinyaller.gecikmisTutar)}</span>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Kart>

        <Kart className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Açık faturalar</h2>
            <p className="mt-0.5 text-xs text-slate-500">Vadeye göre sıralı</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="sutun-basligi">Cari</th>
                  <th className="sutun-basligi">Vade</th>
                  <th className="sutun-basligi text-right">Tutar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {acikFaturalar.map((fatura) => {
                  const cari = musteri.cariler.find((c) => c.id === fatura.cariId)
                  const gecikti = vadesiGectiMi(fatura)
                  return (
                    <tr key={fatura.id}>
                      <td className="px-4 py-3 text-slate-700">{cari?.unvan ?? '—'}</td>
                      <td className="px-4 py-3">
                        <div className={gecikti ? 'font-medium text-red-600' : 'text-slate-700'}>
                          {tarih(fatura.vadeTarihi)}
                        </div>
                        {gecikti && (
                          <div className="text-xs text-red-500">
                            {gunFarki(fatura.vadeTarihi)} gün gecikmiş
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-900">
                        {tl(fatura.tutar)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Kart>
      </div>
    </div>
  )
}
