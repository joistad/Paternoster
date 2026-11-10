# Paternoster

The Lord's Prayer in French, Spanish, Mandarin, Cantonese, Thai and Japanese, for learning it by heart.

Every push to `main` builds a debug APK and publishes it under **Releases**. Open the latest release on your phone and download `Paternoster.apk`.

- `www/index.html`: the app
- `www/audio/`: ElevenLabs clips per word and line (`scripts/make-audio.mjs` regenerates them; keys come from environment variables)
- `build-apk.ps1`: build locally on Windows instead
