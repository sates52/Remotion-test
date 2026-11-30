# american-psycho

> Bu kitabın **hub klasörü**. Kitaba dair her şey (config, meta, prompt, upload pack) burada; render çıktıları `public/` ve `out/` altında, aşağıda linkli.

## Dosyalar

| | Konum | Not |
|---|---|---|
| 🎬 Final video | `out/american-psycho.mp4` _(yok)_ | render çıktısı |
| 🖼️ Thumbnail | `out/thumbnail-american-psycho.png` _(yok)_ | YouTube kapak |
| 📝 YouTube pack | `books/american-psycho/youtube.md` _(yok)_ | başlık/açıklama/tag/bölümler |
| 💬 Captions (CC) | `public/captions/american-psycho.clean.vtt` _(yok)_ | YouTube'a "With timing" yükle |
| 💬 Captions (ham) | [`public/captions/american-psycho.vtt`](../../public/captions/american-psycho.vtt) | kelime-zamanlı (karaoke kaynağı) |
| 🎙️ Audio | `public/audio/american-psycho.m4a` _(yok)_ | NotebookLM sesi |
| 🖼️ Scene images | [`public/scenes/american-psycho/`](../../public/scenes/american-psycho) | Flux görselleri |
| ✍️ NotebookLM prompt | [`books/american-psycho/prompt.notebooklm.md`](prompt.notebooklm.md) | orijinal analiz açısı |
| 📖 Manifest | [`books/american-psycho/book.json`](book.json) | book.json (slug/başlık/engine) |
| ⚙️ Vox config | `books/american-psycho/config.vox.json` _(yok)_ | render config (beats/captions) |
| ⚙️ YouTube meta | `books/american-psycho/youtube-meta.json` _(yok)_ | SEO/meta + thumbnail brief |
| 🎞️ Render chunks | `out_Vox-american-psycho_chunks/` _(yok)_ | ara mp4 parçaları + parts.txt |

## Yükleme sırası
1. `out/american-psycho.mp4` yükle
2. Başlık + açıklama (bölümler tıklanabilir olur) + tag → [youtube.md](youtube.md)
3. Thumbnail → `out/thumbnail-american-psycho.png`
4. CC → `american-psycho.clean.vtt` ("With timing")
5. **Altered content = Yes** (sentetik ses)

## Yeniden üretmek
```bash
node scripts/make-book.js --slug=american-psycho --title="american-psycho"
```
