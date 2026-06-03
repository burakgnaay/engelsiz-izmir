# 🚇 Engelsiz İzmir — İzmir Metro & İZBAN Erişilebilirlik Uygulaması

Hocaya sunum için hazırlanmış tam fonksiyonlu React Native / Expo demo uygulaması.

---

## 📱 Ekranlar

| Ekran | Açıklama |
|-------|----------|
| Giriş Ekranı | Telefon numarasıyla giriş |
| OTP Doğrulama | 6 haneli kod ekranı (demo: herhangi kod girer) |
| Ana Sayfa | Durak arama, filtreleme, hızlı erişim kartları |
| Harita | Simüle edilmiş İzmir haritası, marker'lar |
| Favoriler | Metro / İZBAN sekmeli favori duraklar |
| Duyurular | Hizmet duyuru kartları |
| Geri Bildirim | Öneri / İstek / Şikayet formu |
| Profil | Kullanıcı bilgileri, ayarlar menüsü |
| KVKK | Aydınlatma metni |

---

## 🚀 Kurulum ve Çalıştırma

### Ön Gereksinimler
- Node.js 18+ (https://nodejs.org)
- Expo Go uygulaması (telefona indir)
  - iOS: App Store'dan "Expo Go"
  - Android: Play Store'dan "Expo Go"

### Adımlar

```bash
# 1. Klasöre gir
cd ErisimHat

# 2. Bağımlılıkları yükle (ilk kez)
npm install

# 3. Uygulamayı başlat
npx expo start
```

### Telefonda Açma
1. `npx expo start` komutunu çalıştır
2. Terminalde bir QR kodu görünür
3. **Android**: Expo Go uygulamasını aç → "Scan QR Code"
4. **iOS**: Kamerayı QR koda tut → Expo Go'da aç

### Emülatörde Açma
```bash
# Android emülatör (Android Studio kurulu olmalı)
npx expo start --android

# iOS simülatör (Mac + Xcode gerekli)
npx expo start --ios
```

---

## 🎨 Tasarım Renk Paleti

| Renk | Kullanım | Kod |
|------|----------|-----|
| Lacivert | Header, primary | `#0f2444` |
| Kırmızı | Butonlar, vurgu | `#dc2626` |
| Turkuaz | İZBAN badge | `#0e7490` |
| Yeşil | Çalışıyor durumu | `#16a34a` |
| Sarı | Bilinmiyor durumu | `#d97706` |

---

## 📁 Proje Yapısı

```
ErisimHat/
├── App.js                    # Giriş noktası
├── src/
│   ├── data/
│   │   ├── mockData.js       # Sahte durak & duyuru verileri
│   │   └── AppContext.js     # Global state (favoriler, kullanıcı)
│   ├── components/
│   │   └── StationCard.js    # Durak kartı bileşeni
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── OTPScreen.js
│   │   ├── HomeScreen.js
│   │   ├── FavoritesScreen.js
│   │   ├── MapScreen.js
│   │   ├── AnnouncementsScreen.js
│   │   └── ProfileScreen.js
│   └── navigation/
│       ├── RootNavigator.js  # Auth akışı
│       └── MainTabs.js       # Alt tab bar
```

---

## 💡 Demo Notları

- **OTP**: Herhangi 6 haneli sayı gir, giriş yapar
- **Harita**: Simüle edilmiş harita (gerçek GPS yok, OpenStreetMap embed edilmedi)
- **Durak verileri**: Tamamı sahte/demo veri
- **Favoriler**: Oturum boyunca saklanır (uygulama kapanınca sıfırlanır)
