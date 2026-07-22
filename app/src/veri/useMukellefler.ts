import { useEffect, useState } from 'react'
import type { Musteri } from '../alan/tipler'
import { mukellefGetir, mukellefleriGetir } from './mukellefler'

/**
 * Asenkron veri için üç durum: yükleniyor / hata / veri.
 *
 * Bilinçli olarak react-query gibi bir kütüphane eklemedik -- şu an tek bir
 * sorgu var ve önbellek ihtiyacı yok. Sorgu sayısı artınca yeniden bakılır.
 *
 * `iptal` bayrağı, bileşen sorgu bitmeden ekrandan kalkarsa setState çağrısını
 * engelliyor. Olmazsa React uyarısı ve sızıntı olur.
 */

interface Durum<T> {
  veri: T | null
  hata: string | null
  yukleniyor: boolean
}

export function useMukellefler(): Durum<Musteri[]> {
  const [veri, setVeri] = useState<Musteri[] | null>(null)
  const [hata, setHata] = useState<string | null>(null)

  useEffect(() => {
    let iptal = false
    mukellefleriGetir()
      .then((m) => !iptal && setVeri(m))
      .catch((e: Error) => !iptal && setHata(e.message))
    return () => {
      iptal = true
    }
  }, [])

  return { veri, hata, yukleniyor: veri === null && hata === null }
}

export function useMukellef(id: string | undefined): Durum<Musteri> {
  const [veri, setVeri] = useState<Musteri | null>(null)
  const [hata, setHata] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setHata('Mükellef numarası eksik.')
      return
    }
    let iptal = false
    mukellefGetir(id)
      .then((m) => {
        if (iptal) return
        if (m) setVeri(m)
        else setHata('Mükellef bulunamadı.')
      })
      .catch((e: Error) => !iptal && setHata(e.message))
    return () => {
      iptal = true
    }
  }, [id])

  return { veri, hata, yukleniyor: veri === null && hata === null }
}
