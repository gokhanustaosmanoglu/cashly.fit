import { createClient } from '@supabase/supabase-js'

/**
 * Supabase istemcisi. Tek örnek -- her modül bunu import eder.
 *
 * Buradaki anahtar publishable (eski adıyla anon) anahtarı; tarayıcıya gitmesi
 * normal. Veriyi koruyan şey anahtarın gizliliği değil, veritabanındaki RLS
 * politikaları: oturum açmamış istek hiçbir satır göremez, açmış olan da yalnızca
 * kendi musavir_id'sine ait satırları görür.
 */

const url = import.meta.env.VITE_SUPABASE_URL
const anahtar = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anahtar) {
  // Sessiz başarısızlık yerine gürültülü hata: .env.local eksikse uygulama
  // "veri gelmiyor" diye değil, doğrudan sebebiyle patlasın.
  throw new Error(
    'VITE_SUPABASE_URL veya VITE_SUPABASE_ANON_KEY tanımlı değil. ' +
      'app/.env.local dosyasını kontrol et.',
  )
}

export const supabase = createClient(url, anahtar)
