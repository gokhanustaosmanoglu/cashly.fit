import { useEffect, useRef, useState } from 'react'

/**
 * Satır sonundaki üç nokta menüsü.
 *
 * Yıkıcı eylemler (arşivle / kalıcı sil) burada bilinçli olarak farklı
 * ağırlıkta duruyor: arşivleme normal bir seçenek, kalıcı silme ayrı bir
 * bölümde ve kırmızı. Mali veride varsayılan davranış saklamak olmalı;
 * silmek kullanıcının ısrarla seçtiği şey olsun, kazara tıkladığı değil.
 */

export interface MenuEylemi {
  etiket: string
  calistir: () => void
  yikici?: boolean
  ayirici?: boolean
}

export function SatirMenusu({ eylemler, etiket = 'İşlemler' }: { eylemler: MenuEylemi[]; etiket?: string }) {
  const [acik, setAcik] = useState(false)
  const kutu = useRef<HTMLDivElement>(null)

  // Dışarı tıklayınca ve Esc'e basınca kapansın. İkisi de olmazsa menü ekranda
  // takılı kalır ve kullanıcı başka satıra tıklayamaz.
  useEffect(() => {
    if (!acik) return

    function disariTiklandi(e: MouseEvent) {
      if (kutu.current && !kutu.current.contains(e.target as Node)) setAcik(false)
    }
    function tusaBasildi(e: KeyboardEvent) {
      if (e.key === 'Escape') setAcik(false)
    }

    document.addEventListener('mousedown', disariTiklandi)
    document.addEventListener('keydown', tusaBasildi)
    return () => {
      document.removeEventListener('mousedown', disariTiklandi)
      document.removeEventListener('keydown', tusaBasildi)
    }
  }, [acik])

  return (
    <div ref={kutu} className="relative flex justify-end">
      <button
        type="button"
        aria-label={etiket}
        aria-haspopup="menu"
        aria-expanded={acik}
        onClick={() => setAcik((a) => !a)}
        className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <span className="text-lg leading-none">⋯</span>
      </button>

      {acik && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {eylemler.map((e) => (
            <div key={e.etiket}>
              {e.ayirici && <div className="my-1 h-px bg-slate-100" />}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAcik(false)
                  e.calistir()
                }}
                className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                  e.yikici ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-700'
                }`}
              >
                {e.etiket}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
