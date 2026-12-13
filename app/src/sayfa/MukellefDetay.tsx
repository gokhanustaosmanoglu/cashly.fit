import { useState } from 'react'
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
import { demoModuMu, yol } from '../veri/mukellefler'
import { bugunIso, cekDurumGuncelle, faturaTahsilEt } from '../veri/kayitYaz'
import { VeriGirisi } from './VeriGirisi'
import type { Cek, Musteri } from '../alan/tipler'

/** Bu sayıdan az cari varsa arama kutusu gösterilmez -- kısa listede gürültü olur. */
const ARAMA_ESIGI = 20

const CEK_DURUM_YAZISI: Record<Cek['durum'], string> = {
  portfoyde: 'Portföyde',
  tahsil: 'Tahsil edildi',
  karsiliksiz: 'Karşılıksız',
}

export function MukellefDetay() {
  const { id } = useParams()
  const { veri, hata, yukleniyor, yenile } = useMukellef(id)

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
        <Link to={yol('/')} className="mt-3 inline-block text-sm text-teal-700 hover:underline">
          ← Portföye dön
        </Link>
      </div>
    )
  }

  return <DetayIcerik musteri={veri} yenile={yenile} />
}

function DetayIcerik({ musteri, yenile }: { musteri: Musteri; yenile: () => void }) {
  // Demo verisi salt okunur: örnek set tarayıcıda duruyor, yazılacak veritabanı satırı yok.
  const duzenlenebilir = !demoModuMu()
  const [arama, setArama] = useState('')
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null)

  async function islem(is: () => Promise<void>) {
    setIslemHatasi(null)
    try {
      await is()
      yenile()
    } catch (e) {
      setIslemHatasi((e as Error).message)
    }
  }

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

  const aramaAcik = cariler.length >= ARAMA_ESIGI
  const aranan = arama.trim().toLocaleLowerCase('tr')
  const gorunenCariler =
    aramaAcik && aranan ? cariler.filter((c) => c.cari.unvan.toLocaleLowerCase('tr').includes(aranan)) : cariler

  const cekler = [...musteri.cekler].sort((a, b) => a.vadeTarihi.localeCompare(b.vadeTarihi))

  const acikFaturalar = musteri.faturalar
    .filter((f) => f.tahsilTarihi === null)
    .sort((a, b) => a.vadeTarihi.localeCompare(b.vadeTarihi))

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Link to={yol('/')} className="text-sm text-slate-500 hover:text-teal-700">
        ← Portföy
      </Link>

      <header className="mt-3 mb-6">
        <h1 className="text-xl font-semibold text-slate-900">{musteri.unvan}</h1>
        <p className="mt-1 text-sm text-slate-600">{musteri.sektor}</p>
      </header>

      {duzenlenebilir && <VeriGirisi mukellefId={musteri.id} cariler={musteri.cariler} kaydedildi={yenile} />}

      {islemHatasi && (
        <p className="mb-6 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{islemHatasi}</p>
      )}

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
            {aramaAcik && (
              <input
                type="search"
                value={arama}
                onChange={(e) => setArama(e.target.value)}
                placeholder="Cari ara…"
                aria-label="Cari ara"
                className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            )}
          </div>
          {gorunenCariler.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              {cariler.length === 0 ? 'Henüz cari eklenmedi.' : 'Aramayla eşleşen cari yok.'}
            </p>
          )}
          <ul className="divide-y divide-slate-100">
            {gorunenCariler.map(({ cari, sinyaller, sinif }) => (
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
          {acikFaturalar.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">Açık fatura yok.</p>
          )}
          <div className={acikFaturalar.length === 0 ? 'hidden' : 'overflow-x-auto'}>
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="sutun-basligi">Cari</th>
                  <th className="sutun-basligi">Vade</th>
                  <th className="sutun-basligi text-right">Tutar</th>
                  {duzenlenebilir && <th className="sutun-basligi" />}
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
                      {duzenlenebilir && (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => islem(() => faturaTahsilEt(fatura.id, bugunIso()))}
                            className="whitespace-nowrap text-xs font-medium text-teal-700 hover:underline"
                          >
                            Tahsil edildi
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Kart>
      </div>

      {cekler.length > 0 && (
        <Kart className="mt-6 overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Çekler</h2>
            <p className="mt-0.5 text-xs text-slate-500">Vadeye göre sıralı</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="sutun-basligi">Cari</th>
                  <th className="sutun-basligi">Vade</th>
                  <th className="sutun-basligi text-right">Tutar</th>
                  <th className="sutun-basligi">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cekler.map((cek) => (
                  <tr key={cek.id}>
                    <td className="px-4 py-3 text-slate-700">
                      {musteri.cariler.find((c) => c.id === cek.cariId)?.unvan ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{tarih(cek.vadeTarihi)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-900">{tl(cek.tutar)}</td>
                    <td className="px-4 py-3">
                      {duzenlenebilir ? (
                        <select
                          aria-label="Çek durumu"
                          value={cek.durum}
                          onChange={(e) => islem(() => cekDurumGuncelle(cek.id, e.target.value as Cek['durum']))}
                          className={`rounded-md border border-slate-300 bg-white px-2 py-1 text-xs ${cek.durum === 'karsiliksiz' ? 'font-medium text-red-600' : 'text-slate-700'}`}
                        >
                          {Object.entries(CEK_DURUM_YAZISI).map(([deger, yazi]) => (
                            <option key={deger} value={deger}>
                              {yazi}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={cek.durum === 'karsiliksiz' ? 'font-medium text-red-600' : 'text-slate-700'}>
                          {CEK_DURUM_YAZISI[cek.durum]}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Kart>
      )}
    </div>
  )
}
