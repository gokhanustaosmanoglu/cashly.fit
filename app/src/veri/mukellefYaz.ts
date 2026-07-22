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

/** Postgres hata kodlarını müşavirin anlayacağı dile çevirir. */
function hatayiCevir(kod: string | undefined, ham: string): Error {
  if (kod === '23505') return new Error('Bu VKN ile kayıtlı bir mükellefiniz zaten var.')
  if (kod === '23514') return new Error('VKN 10, TCKN 11 haneli olmalı.')
  if (kod === '42501') return new Error('Oturumunuz düşmüş görünüyor. Sayfayı yenileyip tekrar deneyin.')
  if (kod === '23503') return new Error('Bu mükellefe bağlı kayıtlar var, önce onlar silinmeli.')
  return new Error(ham)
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

  if (error) throw hatayiCevir(error.code, `Mükellef eklenemedi: ${error.message}`)

  return data.id
}

export async function mukellefGuncelle(id: string, yeni: YeniMukellef): Promise<void> {
  const { error } = await supabase
    .from('mukellef')
    .update({
      unvan: yeni.unvan.trim(),
      sektor: yeni.sektor.trim(),
      vkn: yeni.vkn.trim() || null,
      telefon: telefonNormalize(yeni.telefon) || null,
      kasa: yeni.kasa,
      aylik_ortalama_tahsilat: yeni.aylikOrtalamaTahsilat,
    })
    .eq('id', id)

  if (error) throw hatayiCevir(error.code, `Mükellef güncellenemedi: ${error.message}`)
}

/**
 * Arşivle: kaydı silmez, listeden çıkarır.
 *
 * Mali veride varsayılan davranış bu olmalı. Müşavir bir mükellefle yollarını
 * ayırdığında geçmiş kayıtların kaybolması istenmez -- ileride bir soru gelirse
 * ("2026'da bu firmanın alacağı neydi?") cevap verebilmek gerekir.
 */
export async function mukellefArsivle(id: string): Promise<void> {
  const { error } = await supabase.from('mukellef').update({ arsivlendi: true }).eq('id', id)
  if (error) throw hatayiCevir(error.code, `Arşivlenemedi: ${error.message}`)
}

export async function mukellefArsivdenCikar(id: string): Promise<void> {
  const { error } = await supabase.from('mukellef').update({ arsivlendi: false }).eq('id', id)
  if (error) throw hatayiCevir(error.code, `Geri alınamadı: ${error.message}`)
}

/**
 * Kalıcı sil: mükellef + tüm carileri, faturaları, çekleri, giderleri.
 *
 * Veritabanındaki `on delete cascade` bağlı kayıtları da götürür -- bu yüzden
 * geri dönüşü YOK. Arşivlemenin varlığına rağmen bunu tutuyoruz: deneme amaçlı
 * girilen kaydın sonsuza kadar arşivde durması da doğru değil. Ama arayüz
 * kullanıcıyı önce arşivlemeye yönlendirmeli, silmeye değil.
 */
export async function mukellefKaliciSil(id: string): Promise<void> {
  const { error } = await supabase.from('mukellef').delete().eq('id', id)
  if (error) throw hatayiCevir(error.code, `Silinemedi: ${error.message}`)
}
