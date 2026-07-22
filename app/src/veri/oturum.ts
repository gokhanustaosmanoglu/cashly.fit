import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

/**
 * Oturum durumu.
 *
 * İki kaynaktan besleniyor: açılışta `getSession()` (localStorage'daki mevcut
 * oturumu okur), sonrasında `onAuthStateChange` (giriş/çıkış/token yenileme).
 * İkincisi olmadan kullanıcı giriş yaptıktan sonra sayfa kendiliğinden
 * güncellenmez -- e-posta bağlantısıyla dönüşte ekran boş kalırdı.
 */
export function useOturum() {
  const [oturum, setOturum] = useState<Session | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    let iptal = false

    supabase.auth.getSession().then(({ data }) => {
      if (iptal) return
      setOturum(data.session)
      setYukleniyor(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_olay, yeni) => {
      if (!iptal) setOturum(yeni)
    })

    return () => {
      iptal = true
      data.subscription.unsubscribe()
    }
  }, [])

  return { oturum, yukleniyor }
}

/** Oturumdaki müşavirin görünen adı. Google'dan gelirse ad soyad, yoksa e-posta. */
export function oturumAdi(oturum: Session | null): string {
  if (!oturum) return ''
  const meta = oturum.user.user_metadata as { full_name?: string; name?: string }
  return meta.full_name || meta.name || oturum.user.email || 'Müşavir'
}

/** Baş harfler -- üst bardaki yuvarlak rozet için. */
export function basHarfler(ad: string): string {
  const parcalar = ad.split(/[\s@.]+/).filter(Boolean)
  return parcalar
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase('tr-TR') ?? '')
    .join('')
}

export async function cikisYap(): Promise<void> {
  await supabase.auth.signOut()
}
