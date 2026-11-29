# Paternoster

The Lord's Prayer in Latin, French, Spanish, Mandarin, Cantonese and Japanese, for learning it by heart.

Every push to `main` builds a debug APK and publishes it under **Releases**. Open the latest release on your phone and download `Paternoster.apk`.

- `www/index.html`: the app
- `www/audio/`: ElevenLabs clips per word and line, one native voice per language (pinned in `scripts/voices.json`)
- **Make audio** workflow (Actions tab › Make audio › Run workflow): picks voices, remakes clips, checks them with Whisper
  (`audition/check.md`), saves voice previews to `audition/`, commits, and starts a new APK build.
  Needs the repository secret `ELEVENLABS_API_KEY`. Latin is read by a native Italian voice (church pronunciation).
- `build-apk.ps1`: build locally on Windows instead
