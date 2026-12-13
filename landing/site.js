/*
 * Cashly ana sayfa grafikleri.
 *
 * Buradaki kasa serileri panelin tahmin mantığının sadeleştirilmiş hali:
 * her gün ortalama tahsilat girer, maaş ve vergi günlerinde toplu çıkış olur.
 * Tarihler ziyaretçinin bugününden hesaplanır, o yüzden vergi günleri gerçektir.
 * Tutarlar örnek veridir.
 */
(function () {
  'use strict'

  var GUN = 90
  var AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
  var bugun = new Date()
  bugun = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate())

  function gunTarihi(n) {
    return new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() + n)
  }
  function kisaTarih(d) {
    return d.getDate() + ' ' + AYLAR[d.getMonth()]
  }
  function aySonuMu(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getDate() === 1
  }
  function tl(n) {
    var isaret = n < 0 ? '−' : ''
    var bin = Math.abs(Math.round(n / 1000))
    if (bin >= 1000) return isaret + (bin / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' milyon TL'
    return isaret + bin.toLocaleString('tr-TR') + ' bin TL'
  }

  /** Bir günde hangi kalemler çıkıyor. Takvim: maaş 5, muhtasar 26, KDV 28, SGK ay sonu. */
  var KALEMLER = [
    { ad: 'Maaş', anahtar: 'maas', gunMu: function (d) { return d.getDate() === 5 } },
    { ad: 'Muhtasar', anahtar: 'muhtasar', gunMu: function (d) { return d.getDate() === 26 } },
    { ad: 'KDV', anahtar: 'kdv', gunMu: function (d) { return d.getDate() === 28 } },
    { ad: 'SGK', anahtar: 'sgk', gunMu: aySonuMu },
  ]

  function cikis(m, d) {
    var t = 0
    KALEMLER.forEach(function (k) {
      if (k.gunMu(d)) t += m[k.anahtar]
    })
    return t
  }

  /** Günlük tahsilat çarpanına göre 0..90 kasa serisi. */
  function seri(m, carpan) {
    var kasa = m.kasa
    var dizi = [kasa]
    for (var n = 1; n <= GUN; n++) {
      kasa += m.gunlukTahsilat * carpan - cikis(m, gunTarihi(n))
      dizi.push(kasa)
    }
    return dizi
  }

  function ilkEksiGun(dizi) {
    for (var n = 0; n < dizi.length; n++) if (dizi[n] < 0) return n
    return -1
  }

  var MUKELLEFLER = [
    { ad: 'Anadolu Mobilya İmalat', sektor: 'Mobilya imalat', kasa: 92, gunlukTahsilat: 26, maas: 410, muhtasar: 95, kdv: 240, sgk: 185, neden: 'En büyük carinin çeki karşılıksız, iki faturası 77 gündür açık' },
    { ad: 'Demir Tekstil', sektor: 'Konfeksiyon', kasa: 310, gunlukTahsilat: 34, maas: 520, muhtasar: 120, kdv: 290, sgk: 230, neden: 'İhracat alacağı 40 gün gecikmiş, maaş ve SGK aynı haftada' },
    { ad: 'Kaya Metal', sektor: 'Metal işleme', kasa: 540, gunlukTahsilat: 29, maas: 360, muhtasar: 80, kdv: 260, sgk: 160, neden: 'Tahsilat temposu sabit giderin biraz altında' },
    { ad: 'Öz Kardeşler Gıda', sektor: 'Toptan gıda', kasa: 420, gunlukTahsilat: 46, maas: 480, muhtasar: 110, kdv: 330, sgk: 210, neden: 'Geciken alacağı yok' },
    { ad: 'Nar Reklam', sektor: 'Reklam ajansı', kasa: 180, gunlukTahsilat: 18, maas: 210, muhtasar: 45, kdv: 120, sgk: 90, neden: 'Geciken alacağı yok' },
  ].map(function (m) {
    // Tutarlar bin TL yazıldı; hesap TL üzerinden.
    ;['kasa', 'gunlukTahsilat', 'maas', 'muhtasar', 'kdv', 'sgk'].forEach(function (a) { m[a] *= 1000 })
    m.beklenen = seri(m, 1)
    m.eksiGun = ilkEksiGun(m.beklenen)
    return m
  })

  var NS = 'http://www.w3.org/2000/svg'
  function svgEl(ad, oz) {
    var e = document.createElementNS(NS, ad)
    for (var k in oz) e.setAttribute(k, oz[k])
    return e
  }

  /**
   * Kasa serisini çizer. Sıfırın altı kırmızıya boyanır: aynı alan iki kez
   * çizilip sıfır çizgisinin üstü ve altı ayrı kırpılıyor.
   */
  function grafik(hedef, m, secenek) {
    var G = secenek.genislik, Y = secenek.yukseklik
    var diziler = [m.beklenen]
    if (secenek.bant) diziler.push(seri(m, 1.3), seri(m, 0.7))
    var hepsi = [].concat.apply([], diziler).concat([0])
    var enAz = Math.min.apply(null, hepsi), enCok = Math.max.apply(null, hepsi)
    var pay = (enCok - enAz) * 0.08
    enAz -= pay; enCok += pay

    function x(n) { return (n / GUN) * G }
    function y(v) { return Y - ((v - enAz) / (enCok - enAz)) * Y }
    function yol(dizi) {
      return dizi.map(function (v, n) { return (n ? 'L' : 'M') + x(n).toFixed(1) + ' ' + y(v).toFixed(1) }).join(' ')
    }

    var kimlik = 'k' + Math.random().toString(36).slice(2, 8)
    var svg = svgEl('svg', { viewBox: '0 0 ' + G + ' ' + Y, preserveAspectRatio: 'none', 'aria-hidden': 'true' })
    var sifir = y(0)

    var tanim = svgEl('defs', {})
    var ust = svgEl('clipPath', { id: kimlik + 'u' })
    ust.appendChild(svgEl('rect', { x: 0, y: 0, width: G, height: sifir }))
    var alt = svgEl('clipPath', { id: kimlik + 'a' })
    alt.appendChild(svgEl('rect', { x: 0, y: sifir, width: G, height: Y - sifir }))
    tanim.appendChild(ust); tanim.appendChild(alt)
    svg.appendChild(tanim)

    // Vergi ve maaş günleri
    for (var n = 1; n <= GUN; n++) {
      if (cikis(m, gunTarihi(n)) > 0) {
        svg.appendChild(svgEl('line', { x1: x(n), x2: x(n), y1: 0, y2: Y, class: 'g-gun' }))
      }
    }

    if (secenek.bant) {
      var iyi = seri(m, 1.3), kotu = seri(m, 0.7)
      var d = yol(iyi) + ' ' + kotu.slice().reverse().map(function (v, i) {
        return 'L' + x(GUN - i).toFixed(1) + ' ' + y(v).toFixed(1)
      }).join(' ') + ' Z'
      svg.appendChild(svgEl('path', { d: d, class: 'g-bant' }))
    }

    var alan = yol(m.beklenen) + ' L' + G + ' ' + sifir.toFixed(1) + ' L0 ' + sifir.toFixed(1) + ' Z'
    svg.appendChild(svgEl('path', { d: alan, class: 'g-arti', 'clip-path': 'url(#' + kimlik + 'u)' }))
    svg.appendChild(svgEl('path', { d: alan, class: 'g-eksi', 'clip-path': 'url(#' + kimlik + 'a)' }))
    svg.appendChild(svgEl('line', { x1: 0, x2: G, y1: sifir, y2: sifir, class: 'g-sifir' }))
    svg.appendChild(svgEl('path', { d: yol(m.beklenen), class: 'g-cizgi', 'vector-effect': 'non-scaling-stroke' }))

    hedef.appendChild(svg)
    return { x: x, y: y, G: G, Y: Y }
  }

  /* ---------- Hero: triyaj listesi ---------- */
  var liste = document.getElementById('triyaj-liste')
  if (liste) {
    document.getElementById('triyaj-aralik').textContent = kisaTarih(bugun) + ' – ' + kisaTarih(gunTarihi(GUN))

    MUKELLEFLER.slice()
      .sort(function (a, b) {
        var ag = a.eksiGun < 0 ? 999 : a.eksiGun, bg = b.eksiGun < 0 ? 999 : b.eksiGun
        return ag - bg
      })
      .forEach(function (m) {
        var li = document.createElement('li')
        var sikisik = m.eksiGun >= 0
        li.className = sikisik ? 'sikisik' : ''

        var kim = document.createElement('div')
        kim.className = 'kim'
        var ad = document.createElement('strong')
        ad.textContent = m.ad
        var durum = document.createElement('span')
        durum.className = 'durum'
        durum.textContent = sikisik
          ? m.eksiGun + ' gün sonra eksiye düşüyor (' + kisaTarih(gunTarihi(m.eksiGun)) + ')'
          : '90 gün boyunca artıda'
        var neden = document.createElement('span')
        neden.className = 'neden'
        neden.textContent = m.neden
        kim.appendChild(ad); kim.appendChild(durum); kim.appendChild(neden)

        var serit = document.createElement('div')
        serit.className = 'serit'
        grafik(serit, m, { genislik: 300, yukseklik: 54, bant: false })

        li.appendChild(kim); li.appendChild(serit)
        liste.appendChild(li)
      })
  }

  /* ---------- Okuma grafiği + vergi takvimi ---------- */
  var okuma = document.getElementById('okuma-grafik')
  if (okuma) {
    var m = MUKELLEFLER[0]
    grafik(okuma, m, { genislik: 900, yukseklik: 300, bant: true })

    var takvim = document.getElementById('takvim')
    KALEMLER.forEach(function (k) {
      var satir = document.createElement('div')
      satir.className = 'takvim-satir'
      var ad = document.createElement('span')
      ad.className = 'takvim-ad'
      ad.textContent = k.ad
      var iz = document.createElement('span')
      iz.className = 'takvim-iz'
      for (var n = 1; n <= GUN; n++) {
        var d = gunTarihi(n)
        if (!k.gunMu(d)) continue
        var nokta = document.createElement('i')
        nokta.style.left = (n / GUN) * 100 + '%'
        nokta.title = k.ad + ': ' + kisaTarih(d)
        var yazi = document.createElement('b')
        yazi.textContent = kisaTarih(d)
        nokta.appendChild(yazi)
        iz.appendChild(nokta)
      }
      satir.appendChild(ad); satir.appendChild(iz)
      takvim.appendChild(satir)
    })

    var enDusuk = Math.min.apply(null, m.beklenen)
    var enKotu = Math.min.apply(null, seri(m, 0.7))
    document.getElementById('okuma-ozet').textContent =
      'Bugün kasada ' + tl(m.kasa) + ' var. Beklenen senaryoda ' + kisaTarih(gunTarihi(m.eksiGun)) +
      ' günü eksiye geçiyor ve 90 gün içinde en düşük ' + tl(enDusuk) + ' görüyor. Kötü senaryoda bu ' + tl(enKotu) + '.'
  }
})()
