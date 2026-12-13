import { supabase } from './supabase'
import { musteriyeCevir, type MukellefSatiri } from '../alan/donusum'
import type { Musteri } from '../alan/tipler'
import { musteriler as demoMusteriler } from '../alan/ornekVeri'

/**
 * Mükellef verisi erişimi.
 *
 * Tek sorguda mükellef + carileri + faturaları + çekleri + sabit giderleri
 * çekiyoruz. Supabase iç içe select destekliyor; alternatifi mükellef başına
 * dört ayrı istek atmak olurdu (50 mükellefte 200 istek).
 *
 * RLS sayesinde `where musavir_id = ...` yazmıyoruz -- veritabanı zaten
 * oturumdaki müşavirin satırlarını döndürüyor. Filtreyi buraya yazmak yanlış
 * güven duygusu verirdi: asıl koruma politikalarda.
 */

const ALANLAR = `
  id, unvan, sektor, vkn, telefon, kasa, aylik_ortalama_tahsilat,
  cari ( id, unvan, ortalama_gecikme_gun, kapanmis_fatura_sayisi ),
  fatura ( id, cari_id, tutar, kesim_tarihi, vade_tarihi, tahsil_tarihi ),
  cek ( id, cari_id, tutar, vade_tarihi, durum ),
  sabit_gider ( ad, tutar, ayin_gunu, donem, aylar, vergi_mi )
`

/** URL'de ?demo=1 varsa gerçek veri yerine örnek set döner. Satış görüşmesi için. */
export function demoModuMu(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('demo') === '1'
}

export async function mukellefleriGetir(): Promise<Musteri[]> {
  if (demoModuMu()) return demoMusteriler

  const { data, error } = await supabase
    .from('mukellef')
    .select(ALANLAR)
    .eq('arsivlendi', false)
    .order('unvan')

  if (error) {
    // Hatayı yutmuyoruz: çağıran taraf kullanıcıya gösterecek.
    throw new Error(`Mükellefler getirilemedi: ${error.message}`)
  }

  return (data as unknown as MukellefSatiri[]).map(musteriyeCevir)
}

/**
 * Uygulama içi adres. Demo modundaysa ?demo=1 ekler; yoksa bir mükellefe
 * tıklanınca demo modu düşer ve örnek veri gerçek veritabanında aranır.
 */
export function yol(adres: string): string {
  if (!demoModuMu()) return adres
  return adres + (adres.includes('?') ? '&' : '?') + 'demo=1'
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function mukellefGetir(id: string): Promise<Musteri | null> {
  if (demoModuMu()) return demoMusteriler.find((m) => m.id === id) ?? null

  // Demo adresi ?demo=1 olmadan açılırsa id "anadolu-mobilya" gibi bir kısa ad olur;
  // Postgres bunu uuid'e çeviremeyip ham hata döner. Sorguya hiç gitme.
  if (!UUID.test(id)) return null

  const { data, error } = await supabase
    .from('mukellef')
    .select(ALANLAR)
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(`Mükellef getirilemedi: ${error.message}`)
  if (!data) return null

  return musteriyeCevir(data as unknown as MukellefSatiri)
}
