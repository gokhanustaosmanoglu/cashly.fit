import { supabase } from './supabase'

/**
 * Mükellef yazma işlemleri.
 *
 * `musavir_id` hiçbir yerde geçmiyor -- veritabanında varsayılanı `auth.uid()`.
 * Uygulamanın o alandan haberi yok, dolayısıyla yanlış yazamaz.
 */

export interface YeniMukellef {
  unvan: string
  sektor: string
  vkn: string
  telefon: string
  kasa: number
  aylikOrtalamaTahsilat: number
}

/** Türk telefon numarasını +90XXXXXXXXXX biçimine getirir. Tanıyamazsa olduğu gibi bırakır. */
export function telefonNormalize(ham: string): string {
  const rakamlar = ham.replace(/\D/g, '')
  if (!rakamlar) return ''
  if (rakamlar.startsWith('90') && rakamlar.length === 12) return `+${rakamlar}`
  if (rakamlar.startsWith('0') && rakamlar.length === 11) return `+90${rakamlar.slice(1)}`
  if (rakamlar.length === 10) return `+90${rakamlar}`
  return ham.trim()
}

/** VKN 10, TCKN 11 hane. Boş bırakmak serbest -- sonradan girilebilir. */
export function vknGecerliMi(vkn: string): boolean {
  const t = vkn.trim()
  return t === '' || /^\d{10}$/.test(t) || /^\d{11}$/.test(t)
}

export async function mukellefEkle(yeni: YeniMukellef): Promise<string> {
  const { data, error } = await supabase
    .from('mukellef')
    .insert({
      unvan: yeni.unvan.trim(),
      sektor: yeni.sektor.trim(),
      vkn: yeni.vkn.trim() || null,
      telefon: telefonNormalize(yeni.telefon) || null,
      kasa: yeni.kasa,
      aylik_ortalama_tahsilat: yeni.aylikOrtalamaTahsilat,
    })
    .select('id')
    .single()

  if (error) {
    // Postgres hata kodlarını müşavirin anlayacağı dile çeviriyoruz.
    // Ham mesaj ("duplicate key value violates unique constraint ...") kimseye
    // bir şey anlatmıyor.
    if (error.code === '23505') throw new Error('Bu VKN ile kayıtlı bir mükellefiniz zaten var.')
    if (error.code === '23514') throw new Error('VKN 10, TCKN 11 haneli olmalı.')
    if (error.code === '42501') throw new Error('Oturumunuz düşmüş görünüyor. Sayfayı yenileyip tekrar deneyin.')
    throw new Error(`Mükellef eklenemedi: ${error.message}`)
  }

  return data.id
}
