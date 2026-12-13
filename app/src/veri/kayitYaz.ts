import { supabase } from './supabase'
import type { Cek } from '../alan/tipler'

/**
 * Cari, fatura ve çek yazma işlemleri.
 *
 * `musavir_id` burada da geçmiyor: veritabanında varsayılanı `auth.uid()`.
 * `mukellef_id` + `musavir_id` birleşik yabancı anahtarı sayesinde bir müşavir
 * başka müşavirin mükellefine kayıt ekleyemez -- RLS'e ek ikinci kilit.
 */

export interface YeniFatura {
  cariId: string
  faturaNo: string
  tutar: number
  kesimTarihi: string // YYYY-AA-GG
  vadeTarihi: string
  /** Boş = fatura hâlâ açık. */
  tahsilTarihi: string
}

export interface YeniCek {
  cariId: string
  tutar: number
  vadeTarihi: string
  durum: Cek['durum']
}

/** Bugünün tarihi, yerel saatle YYYY-AA-GG. (toISOString UTC'ye çevirir, gece yarısı bir gün kayar.) */
export function bugunIso(): string {
  const d = new Date()
  const iki = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`
}

/** YYYY-AA-GG tarihine gün ekler. Vade varsayılanı için. */
export function gunEkle(iso: string, gun: number): string {
  const [y, a, g] = iso.split('-').map(Number)
  const d = new Date(y, a - 1, g + gun)
  const iki = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`
}

/**
 * Formu göndermeden önce istemcide kontrol. Aynı kurallar veritabanında
 * `check` kısıtı olarak da var; buradaki amaç kullanıcıya anlaşılır mesaj vermek.
 */
export function faturaHatasi(f: YeniFatura): string | null {
  if (!f.cariId) return 'Cari seçin.'
  if (!(f.tutar > 0)) return 'Tutar sıfırdan büyük olmalı.'
  if (!f.kesimTarihi || !f.vadeTarihi) return 'Kesim ve vade tarihi zorunlu.'
  if (f.vadeTarihi < f.kesimTarihi) return 'Vade tarihi kesim tarihinden önce olamaz.'
  if (f.tahsilTarihi && f.tahsilTarihi < f.kesimTarihi) return 'Tahsil tarihi kesim tarihinden önce olamaz.'
  return null
}

export function cekHatasi(c: YeniCek): string | null {
  if (!c.cariId) return 'Cari seçin.'
  if (!(c.tutar > 0)) return 'Tutar sıfırdan büyük olmalı.'
  if (!c.vadeTarihi) return 'Vade tarihi zorunlu.'
  return null
}

function hatayiCevir(kod: string | undefined, ham: string): Error {
  if (kod === '23505')
    return new Error('Aynı tutar ve tarihte bir fatura zaten kayıtlı. Farklı bir faturaysa fatura no girin.')
  if (kod === '23514') return new Error('Tutar sıfırdan büyük olmalı, vade kesim tarihinden önce olamaz.')
  if (kod === '23503') return new Error('Seçilen cari bulunamadı. Sayfayı yenileyip tekrar deneyin.')
  if (kod === '42501') return new Error('Oturumunuz düşmüş görünüyor. Sayfayı yenileyip tekrar deneyin.')
  return new Error(ham)
}

export async function cariEkle(mukellefId: string, unvan: string): Promise<string> {
  const { data, error } = await supabase
    .from('cari')
    .insert({ mukellef_id: mukellefId, unvan: unvan.trim() })
    .select('id')
    .single()

  if (error) throw hatayiCevir(error.code, `Cari eklenemedi: ${error.message}`)
  return data.id
}

export async function faturaEkle(mukellefId: string, f: YeniFatura): Promise<void> {
  const { error } = await supabase.from('fatura').insert({
    mukellef_id: mukellefId,
    cari_id: f.cariId,
    fatura_no: f.faturaNo.trim() || null,
    tutar: f.tutar,
    kesim_tarihi: f.kesimTarihi,
    vade_tarihi: f.vadeTarihi,
    tahsil_tarihi: f.tahsilTarihi || null,
  })

  if (error) throw hatayiCevir(error.code, `Fatura eklenemedi: ${error.message}`)
}

/** Açık faturayı kapatır. Silmez: ödeme geçmişi risk skorunun girdisi. */
export async function faturaTahsilEt(faturaId: string, tahsilTarihi: string): Promise<void> {
  const { error } = await supabase.from('fatura').update({ tahsil_tarihi: tahsilTarihi }).eq('id', faturaId)
  if (error) throw hatayiCevir(error.code, `Fatura kapatılamadı: ${error.message}`)
}

export async function cekEkle(mukellefId: string, c: YeniCek): Promise<void> {
  const { error } = await supabase.from('cek').insert({
    mukellef_id: mukellefId,
    cari_id: c.cariId,
    tutar: c.tutar,
    vade_tarihi: c.vadeTarihi,
    durum: c.durum,
  })

  if (error) throw hatayiCevir(error.code, `Çek eklenemedi: ${error.message}`)
}

export async function cekDurumGuncelle(cekId: string, durum: Cek['durum']): Promise<void> {
  const { error } = await supabase.from('cek').update({ durum }).eq('id', cekId)
  if (error) throw hatayiCevir(error.code, `Çek güncellenemedi: ${error.message}`)
}
