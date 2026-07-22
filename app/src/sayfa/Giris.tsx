import { useState } from 'react'
import { supabase } from '../veri/supabase'

/**
 * Müşavir girişi.
 *
 * İki yol var ve bilinçli olarak farklı olgunlukta:
 *  - E-posta bağlantısı: Supabase'in kendi e-posta sağlayıcısı, dışarıdan hiçbir
 *    kurulum istemiyor, BUGÜN çalışıyor. Ücretsiz katmanda saatlik gönderim
 *    limiti var; pilot büyüyünce kendi SMTP'miz bağlanır.
 *  - Google: Supabase panelinden sağlayıcı açılana kadar hata döner. Butonu
 *    şimdiden koyuyoruz ama hatayı yutmuyoruz -- "neden çalışmadı" görünsün.
 *
 * SMS (PRD US-004) burada yok: harici sağlayıcı hesabı + mesaj başına ücret
 * gerektiriyor, e-posta bedava. Önce bu çalışsın.
 */

type Durum = { tur: 'bos' } | { tur: 'gonderiliyor' } | { tur: 'gonderildi' } | { tur: 'hata'; mesaj: string }

export function Giris() {
  const [eposta, setEposta] = useState('')
  const [durum, setDurum] = useState<Durum>({ tur: 'bos' })

  async function baglantiGonder(olay: React.FormEvent) {
    olay.preventDefault()
    setDurum({ tur: 'gonderiliyor' })

    const { error } = await supabase.auth.signInWithOtp({
      email: eposta.trim(),
      options: { emailRedirectTo: window.location.origin },
    })

    setDurum(error ? { tur: 'hata', mesaj: error.message } : { tur: 'gonderildi' })
  }

  async function googleIleGir() {
    setDurum({ tur: 'gonderiliyor' })
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) setDurum({ tur: 'hata', mesaj: error.message })
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-teal-700">Cashly</h1>
        <p className="mt-2 text-sm text-slate-600">
          Mükelleflerinizin nakit akışı ve alacak riski, tek ekranda.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {durum.tur === 'gonderildi' ? (
          <div className="text-center">
            <div className="mx-auto grid size-11 place-items-center rounded-full bg-teal-50 text-xl">
              ✉️
            </div>
            <h2 className="mt-3 text-sm font-semibold text-slate-900">Bağlantı gönderildi</h2>
            <p className="mt-1 text-sm text-slate-600">
              <span className="font-medium">{eposta}</span> adresine giriş bağlantısı yolladık.
              Bağlantıya tıklayınca panele düşeceksiniz.
            </p>
            <button
              type="button"
              onClick={() => setDurum({ tur: 'bos' })}
              className="mt-4 text-sm text-teal-700 hover:underline"
            >
              Farklı adres kullan
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={baglantiGonder}>
              <label htmlFor="eposta" className="block text-sm font-medium text-slate-700">
                E-posta adresiniz
              </label>
              <input
                id="eposta"
                type="email"
                required
                autoComplete="email"
                value={eposta}
                onChange={(e) => setEposta(e.target.value)}
                placeholder="ornek@musavirlik.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
              <button
                type="submit"
                disabled={durum.tur === 'gonderiliyor'}
                className="mt-3 w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-600 disabled:opacity-60"
              >
                {durum.tur === 'gonderiliyor' ? 'Gönderiliyor…' : 'Giriş bağlantısı gönder'}
              </button>
              <p className="mt-2 text-xs text-slate-500">
                Şifre yok. Adresinize tek kullanımlık bir bağlantı gelir.
              </p>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              veya
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={googleIleGir}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Google ile devam et
            </button>
          </>
        )}

        {durum.tur === 'hata' && (
          <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{durum.mesaj}</p>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        Sadece bakmak mı istiyorsunuz?{' '}
        <a href="/?demo=1" className="font-medium text-teal-700 hover:underline">
          Örnek portföyü açın
        </a>
      </p>
    </div>
  )
}
