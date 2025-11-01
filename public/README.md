# İçerik Üretimi

Bu dizinde ses ve video dosyaları saklanacak.

## Kullanım

Tüm videoları ve sesleri önceden oluşturmak için:

```bash
npm run generate-content
```

Bu komut tüm 18 cümle için:
- ElevenLabs ile ses dosyaları oluşturur
- HeyGen ile video dosyaları oluşturur
- Dosyaları `public/audio/` ve `public/videos/` klasörlerine kaydeder

**Not:** Bu işlem uzun sürebilir (her video ~5 dakika). Toplam ~1.5 saat sürebilir.
