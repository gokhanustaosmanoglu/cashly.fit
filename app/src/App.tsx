import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Panel } from './sayfa/Panel'
import { MukellefDetay } from './sayfa/MukellefDetay'
import { MukellefDuzenle, MukellefEkle } from './sayfa/MukellefEkle'
import { Giris } from './sayfa/Giris'
import { Yukleniyor } from './bilesen/Durum'
import { basHarfler, cikisYap, oturumAdi, useOturum } from './veri/oturum'
import { demoModuMu, yol } from './veri/mukellefler'

function UstBar({ ad, demo }: { ad: string; demo: boolean }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link to={yol('/')} className="flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight text-teal-700">Cashly</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
            Müşavir paneli
          </span>
        </Link>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          {demo ? (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              Örnek veri
            </span>
          ) : (
            <>
              <span className="hidden sm:inline">{ad}</span>
              <span className="grid size-8 place-items-center rounded-full bg-teal-700 text-xs font-medium text-white">
                {basHarfler(ad)}
              </span>
              <button
                type="button"
                onClick={cikisYap}
                className="text-xs text-slate-500 hover:text-slate-900 hover:underline"
              >
                Çıkış
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default function App() {
  const { oturum, yukleniyor } = useOturum()
  const demo = demoModuMu()

  if (yukleniyor) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Yukleniyor satir={3} />
      </div>
    )
  }

  // Demo modu girişsiz açılır: müşavire hesap açtırmadan ürün gösterebilmek için.
  // Gerçek veri isteyen herkes oturum açmak zorunda -- RLS zaten onsuz satır vermiyor,
  // buradaki kontrol sadece ham veritabanı hatası yerine düzgün ekran göstermek için.
  if (!oturum && !demo) {
    return <Giris />
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <UstBar ad={oturumAdi(oturum)} demo={demo} />
        <Routes>
          <Route path="/" element={<Panel />} />
          {/* Statik yol dinamikten önce: /mukellef/yeni, :id olarak eşleşmesin. */}
          <Route path="/mukellef/yeni" element={<MukellefEkle />} />
          <Route path="/mukellef/:id" element={<MukellefDetay />} />
          <Route path="/mukellef/:id/duzenle" element={<MukellefDuzenle />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
