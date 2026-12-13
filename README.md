# Rubik Küpü Modelleme ve Çözücü Simülasyonu

Rubik küpünü matematiksel olarak modelleyen ve **kendi geliştirdiğim katman katman çözüm yöntemini** koda döken, tarayıcıda çalışan etkileşimli 3B simülasyon. TypeScript ve Three.js ile yazıldı. Çözücü sıfırdan yazıldı, hazır bir küp çözücü kütüphanesi kullanılmıyor.

Amaç en hızlı çözümü bulmak değil. Amaç, insanın küpü çözerken verdiği kararları (parça nerede, nasıl duruyor, hangi hamle dizisi uygulanır) bir bilgisayar modelinin üzerinde adım adım uygulamak.

> **Durum: geliştirme aşamasında.** Şu an ilk katmanın beyaz haçı çözülüyor. Beyaz köşeler, 2. katman ve 3. katman ilerleyen aşamalarda eklenecek (bkz. [Yol haritası](#yol-haritası)).

## Ekranda neler var

- 3B küp, fare ile sürükleyerek döndürülebilir.
- R, L, U, D, F, B hamleleri için `X`, `X'`, `X2` butonları.
- **Karıştır:** 20 hamlelik rastgele karıştırma uygular. Karıştırma sırasında butonlar kilitlenir, sadece çözme butonu açık kalır.
- **Artıyı Çöz:** Beyaz artıyı çözen hamleleri hesaplar ve küp üzerinde adım adım oynatır.

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # Vitest ile testler (npx vitest run)
npm run build    # canlıya almak için derleme
```

## Nasıl çalışıyor

Proje iki küpü aynı anda tutar ve ikisi aynı hamle notasyonunu (`R`, `R'`, `R2` ...) konuşur.

1. **Matematiksel model** (`src/model/`). Küp dört dizi ile tutulur: köşe konumu ve yönelimi (`cp`, `co`), kenar konumu ve yönelimi (`ep`, `eo`). Her hamle bir permütasyon ve yönelim değişimidir. Çözücü sadece bu modelle çalışır.
2. **3B görünüm** (`src/cube.ts`, `src/animation.ts`). Three.js ile çizilen 27 küçük küpten oluşur. Hamleler bir kuyruğa alınır, sırayla animasyonla oynatılır. Her hamle sonunda konumlar yuvarlanarak ondalık hata birikmesi önlenir.
3. **Senkronizasyon** (`src/main.ts`). Ekrandaki her hamle matematiksel modele de uygulanır. Böylece çözücü her zaman ekrandaki küpün gerçek durumuyla çalışır.

## Çözüm yöntemi

Yöntem katman katman ilerler. Beyaz yüz üstte (U) tutulur.

### Referans yüz ve koordinat dönüştürücü

Her algoritmayı dört yan yüz için ayrı yazmak yerine algoritmalar **tek bir yerel görünümde** (referans yüz F) yazılır. `CoordinateTransformer`, küpü seçilen referans yüze göre "döndürür":

- yerel hamleyi gerçek hamleye çevirir (referans yüz R iken yerel `F` gerçekte `R` olur),
- yerel kenar konumunu gerçek konuma çevirir ve tersini yapar.

Referans yüz, parçanın **bulunduğu yere** göre seçilir. Her aday parça için dört referans yüz denenir ve öncelik listesinde en yüksekteki durum seçilir.

### Beyaz haç (şu an çalışan kısım)

Hedef kenarın yerel konumuna göre hazırlık, ardından yerleştirme uygulanır. Öncelik sırası: `FR` → `UF` → `DF` → `FL`.

| Hedef konumu | Hazırlık (hedefi FR'ye getirir) |
| --- | --- |
| FR | yok |
| UF | `F` |
| DF | `F'` |
| FL | `F2` |

FR'deki kenar, beyaz sticker'ın yönüne göre yerleştirilir:

| Beyaz sticker | Hamleler |
| --- | --- |
| Önde (F) | `U' R U` |
| Sağda (R) | `F'` |

Hedefin evi her zaman yerel UF olmayabilir. Bu yüzden yerleştirmeden önce U katmanı çevrilerek ev UF'ye getirilir, yerleştirme yapılır ve U geri alınır. Böylece daha önce çözülmüş kenarlar bozulmaz. Art arda gelen aynı yüz hamleleri çözüm listesine eklenirken sadeleştirilir (`U U` → `U2`, `U U'` → hiçbir şey).

Geliştirme sırasında her kenardan sonra çalışan bir doğrulama (`checkCross`) vardır. Çözülmüş kenarlardan biri bozulursa hata fırlatır. Çözücü güvenilir hale gelince kaldırılacak.


## Proje yapısı

```
src/
├── main.ts                 arayüz, butonlar, iki modelin senkronizasyonu
├── cube.ts                 Three.js küp ve küçük küpler
├── animation.ts            hamle kuyruğu ve animasyon
├── style.css                
├── tests/
│   ├── cubeInvariants.test.ts
│   ├── firstLayerCrossInsertion.test.ts
│   ├── moveEngine.test.ts
│   └── moveSequence.test.ts
├── model/
│   ├── cubeState.ts        küp durumu (cp, co, ep, eo) ve parça isimleri
│   ├── moveEngine.ts       hamle tabloları ve hamle uygulama
│   ├── edgeQueries.ts      kenarın sticker'ının hangi yüzde olduğu
│   └── scramble.ts         rastgele karıştırma üretici
└── solver/
    ├── coordinateTransformer.ts   yerel ve gerçek koordinat dönüşümü
    └── fbfSolver.ts               çözücü (şu an: beyaz haç)
```

## Yol haritası

Yöntem aynı yapı üzerinde ilerleyecek: durumu tespit et, hangi hamle dizisinin uygulanacağını seç, önceki katmanları bozmadığını test et.

- [x] Matematiksel küp modeli ve hamle motoru
- [x] 3B küp, animasyon ve iki modelin senkronizasyonu
- [x] Rastgele karıştırma
- [x] Beyaz haç
- [ ] **Beyaz köşeler** (1. katmanın tamamlanması)
- [ ] **2. katman** kenarları
- [ ] **3. katman** (sarı haç, köşelerin yönlendirilmesi ve yerleştirilmesi, kenarların yerleştirilmesi)
- [ ] Tam çözümün tek tuşla uygulanması

## Notlar

- **1. katmandaki** hamle dizilerini kendim buldum. **2. ve 3. katmanda** bilinen hamle dizileri kullanılacak. Durum tespiti, hamle dizisi seçimi ve çözücünün tamamı bu projede sıfırdan yazıldı.
- Çözüm bilinçli olarak en kısa çözüm değil. Amaç insan mantığını koda dökmek.
