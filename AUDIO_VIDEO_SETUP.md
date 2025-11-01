# 🎬 Ses ve Video Dosyalarını Ekleme Rehberi

## 📁 Dosya Konumları

Video ve ses dosyalarını aşağıdaki klasörlere koyun:

```
public/
  audio/
    a1_1.mp3
    a1_2.mp3
    a2_1.mp3
    ...
  videos/
    a1_1.mp4
    a1_2.mp4
    a2_1.mp4
    ...
```

## 🎯 Dosya İsimlendirme

Dosya isimleri `sentences.ts` içindeki ID'lerle eşleşmeli:

- `a1_1.mp3` ve `a1_1.mp4` → "Hello, how are you today?"
- `a1_2.mp3` ve `a1_2.mp4` → "My name is Anna..."
- `a2_1.mp3` ve `a2_1.mp4` → "Could you please help me..."

## 🎤 Ses Dosyaları Oluşturma

### ElevenLabs ile:
1. https://elevenlabs.io sitesine git
2. API Key: `3c43547266e4910d5c03d75fa10a14bad619dbe9034fdbc32a0f06d90aaeb10b`
3. Cümleleri gir ve MP3 olarak indir
4. `public/audio/` klasörüne doğru isimle kaydet

### Script ile (Otomatik):
```bash
npm run generate:audio
```

## 🎬 Video Dosyaları Oluşturma

### HeyGen ile:
1. https://heygen.com sitesine git
2. API Key: `sk_V2_hgu_kU5Jv5wsWHn_9RIYZXVSrjRkAIcFvUgUxckFqojnFOzp`
3. Avatar: Kristin (public_3_20240108)
4. Cümleleri gir ve MP4 olarak indir
5. `public/videos/` klasörüne doğru isimle kaydet

### Script ile (Otomatik):
```bash
npm run generate:content
```

## ✅ Test Etme

1. Dosyaları klasörlere koy
2. Tarayıcıda `http://localhost:3000` aç
3. Bir seviye seç
4. **Listen** butonuna bas → Video ve ses otomatik oynar
5. **Record** butonuna bas → Mikrofon açılır, konuş
6. Recording biter → Deepgram analiz eder ve sonuç gösterir

## 🎭 Avatar Videosu

**Idle Video** (Loop)
- URL: `https://resource.heygen.ai/video/preview/avatar_Kristin_public_3_20240108.mp4`
- Sürekli arkada döner (sessiz)
- Sentence video oynarken gizlenir

**Sentence Video** 
- Local: `/videos/a1_1.mp4` gibi
- Listen butonuna basınca oynar
- Sesli oynar
- Bitince tekrar idle video gözükür

## 🔧 Sorun Giderme

### Video/Ses Oynatmazsa:
1. Dosya isimlerini kontrol et (küçük harf, alt çizgi)
2. Browser Console'da hata var mı bak (F12)
3. Network tab'da dosyalar yükleniyor mu kontrol et
4. Dosya formatları MP4 (H.264) ve MP3 olmalı

### Mikrofon Çalışmazsa:
1. Tarayıcıya mikrofon izni ver
2. HTTPS veya localhost'ta çalışıyor olmalı
3. Deepgram API key'i doğru olmalı

## 🚀 Hızlı Başlangıç

Tüm dosyaları otomatik oluşturmak için:

```bash
# 1. Ses dosyalarını oluştur
npm run generate:audio

# 2. Video dosyalarını oluştur (uzun sürebilir)
npm run generate:content

# 3. Dev server'ı başlat
npm run dev
```

Artık hazırsın! 🎉
