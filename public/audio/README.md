# Opt-In Audio Packs (Tier 2 — 24–32 kbps Mono Opus)

Audio files placed in this folder are **excluded from the default Service Worker precache**
(`astro.config.mjs`) and are only downloaded when a learner explicitly taps the audio button.

## Encoding Command (FFmpeg)
To keep each 60-second narration under ~180 KB:

```bash
ffmpeg -i source.wav -c:a libopus -b:a 24k -ac 1 -ar 16000 -application voip modul-1.opus
```

For a 6-second Module 1 WhatsApp voice-note scam example (~18 KB):

```bash
ffmpeg -i scam-sample.wav -c:a libopus -b:a 24k -ac 1 -ar 16000 -application voip modul-1-wa.opus
```

Once a file exists here, add the matching `audioPack` field in `src/content/modules/*.json`:

```json
"audioPack": {
  "url": "/audio/modul-1.opus",
  "sizeKb": 180
}
```
