# Electron ile Masaüstüne Paketleme (Özet - Altta Tamamı var)

**Kısaca**: tüm paketleri kur,

```
npm i
```

2. BrowserRouter'in HashRouter olduğundan emin ol,

```
import { HashRouter, Route, Routes } from 'react-router-dom'
```

![Router](image-1.png)

3. vite.config.ts'nin böyle göründüğünden emin ol.

![Config](image.png)

4. PATH'ı kontrol et, /frontend/dist de olması gerek hepsi.

```fix
  win.loadFile(path.join(__dirname, 'frontend', 'dist', 'index.html'))
```

# ToprakApp — Electron ile React/Vite Web Uygulamasını Masaüstüne Paketleme

**Kısa:** Bu repo, `frontend` (Vite/React) ile hazırlanmış bir web uygulamasını Electron içine gömüp masaüstü uygulaması (`.exe`) haline getirir. Bu README, geliştirme, build ve hata ayıklama adımlarını açık ve pratiktir şekilde anlatır.

> Not: Bu rehber *frontend/dist* içerisinde build edilmiş (Vite) dosyaların (`index.html`, `assets/`) bulunduğunu varsayar.

---

## Proje yapısı (örnek)

```fix
electron-wrapper/
├─ main.js            # Electron main process
├─ package.json       # Electron + builder config + scripts
├─ frontend/          # Vite/React projesi
│  └─ dist/           # `npm run build` ile oluşturulan statik dosyalar
└─ assets/            # (opsiyonel) icon.ico vb
```

---

## Hızlı Başlangıç — Geliştirme (Dev)

1. Frontend dizinine gir ve geliştirme sunucusunu çalıştır:

```bash
cd frontend
npm install
npm run dev   # (Vite) genelde http://localhost:5173
```

2. Ana dizinde Electron'u başlat (ayrı terminal):

```bash
cd ..
npm install
npm start     # electron . komutu çalışır ve localhost:5173'i yükler
```

> Bu mod hot-reload sağlar — frontend değişiklikleri anında görünür.

---

## Build (Release) — Tek Komutla .exe oluşturma

1. Frontend build (Vite)

```bash
cd frontend
npm run build    # dist/ oluşacak
```

2. Ana dizine dön ve electron-builder ile paketle

```bash
cd ..
npm install    # eğer daha önce yapılmadıysa
npm run build     # electron-builder . -> build/ içinde installer ve unpacked exe
```

3. Çıktı dizini: `build/`

* `build/ToprakApp Setup x.y.z.exe` (installer)
* `build/win-unpacked/ToprakApp.exe` (portable)

---

## Önemli Konfigürasyon Notları

* **Vite:** `vite.config.js` içinde aşağıdaki ayarlar olmalı:

```js
export default defineConfig({
  plugins: [react()],
  base: './',       // --> relative asset path (file:// için gerekli)
  build: { outDir: 'dist' }
})
```

* **Router:** Electron + static dosya ile çalışırken `BrowserRouter` 404 atabilir. Bu nedenle geliştirip paketlerken `HashRouter` kullanmak en stabil yöntem:

```tsx
import { HashRouter as Router } from 'react-router-dom'
```

* **main.js:** `win.loadFile(path.join(__dirname, 'frontend', 'dist', 'index.html'))` şeklinde dosya yüklemelidir. `loadURL` yerine `loadFile` kullan.

---

## package.json (Electron tarafı) - örnek scriptler

```json
"scripts": {
  "start": "electron .",
  "build": "electron-builder"
}
```

`build` alanında `files` dizisine `frontend/dist/**/*` eklendiğinden emin ol (aksi halde statik dosyalar paketlenmez).

---

## Yaygın Hatalar & Çözümleri

* **Boş/beyaz ekran (white screen)**

  * Genelde `index.html` yüklense bile JS bundle yüklenemiyor. Sebep: `src="/assets/..."` gibi **absolute** path. Çözüm: `vite.config.js` içinde `base: './'` yapıp yeniden build al.
  * DevTools (Ctrl+Shift+I) açarak Console ve Network hatalarını kontrol et.

* **404 hatası**

  * React Router `BrowserRouter` kullanıyorsan Electron `file://` ile 404 döner. `HashRouter` kullan.

* **Assets (ikon vb) görünmüyor**

  * `package.json` içindeki `build.files` bölümüne gerekli dosya/pattern eklenmeli.

* **Installer açılıyor ama uygulama açılmıyor**

  * `win-unpacked` içindeki `ToprakApp.exe`'yi `--enable-logging` ile çalıştırarak debug loglarını elde edebilirsin.

---

## Debugging Adımları

1. `win.webContents.openDevTools()` ile renderer devtools'u aç. Console hatalarını oku.
2. `index.html`'i doğrudan tarayıcıda açıp `/assets/...js` dosyalarının yüklenip yüklenmediğini kontrol et.
3. Electron ile pack edilmiş hal için `%APPDATA%/../Local/Programs/<productName>/` dizinine bak — resources/app.asar içinde dosyalar vardır.
4. Eğer `Uncaught SyntaxError` veya `ReferenceError` görüyorsan genelde bundle ya yanlış yüklenmiş ya da `base` hatası vardır.

---

## Tek komutla Frontend + Electron Build (Opsiyonel)

Root `package.json`'a şu script eklenebilir:

```json
"fullbuild": "cd frontend && npm run build && cd .. && npm run build"
```

Bu komut önce frontend'i buildler sonra electron-builder'ı çalıştırır.

---

## Security & İzinler

* `webPreferences.nodeIntegration` ve `contextIsolation` ayarlarını güvenlik ihtiyaçlarına göre düzenle:

  * Prod için `nodeIntegration: false` ve `contextIsolation: true` tavsiye edilir.
  * Renderer ile native kod iletişimi gerekiyorsa `preload.js` dosyası kullan.

---

## Ekstra İpuçları

* Masaüstü kısayolu, installer dizini, ikon vb. NSIS ayarları `package.json > build > nsis` altında yönetilir.
* Windows için `oneClick: false` ve `allowToChangeInstallationDirectory: true` ayarı kurulum dizinini değiştirilebilir yapar.

---

## Lisans & Katkı

Bu repo örnek amaçlıdır. Kullandığın üçüncü parti kütüphanelerin lisanslarına dikkat et.

---