<p align="center"><img src="assets/icon-only.png" width="120" alt="Paternoster icon"></p>

<h1 align="center">Paternoster</h1>

<p align="center"><b>Learn the Lord's Prayer by heart in six languages, word by word.</b></p>

<p align="center">
  <a href="https://joistad.github.io/paternoster-android/"><b>Open the web app</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/joistad/paternoster-android/releases/latest/download/Paternoster.apk"><b>Download the Android app (APK)</b></a>
</p>

---

Paternoster shows the Lord's Prayer in **Latin, French, Spanish, Mandarin, Cantonese and Japanese**, one line at a time, and helps you learn it by heart.

- **Tap any word** to hear it, see what it means, its dictionary form (the infinitive, the singular, the plain form) and its grammar.
- **Hear each line, or the whole prayer**, read by a native voice.
- **Test yourself**: hide the lines, or show only the first letter of each word, then tap to check and mark the lines you know.
- **Colour coding** you can switch on and off: gender for Latin, French and Spanish nouns; tones for Mandarin and Cantonese; pitch accent for Japanese.
- **Readings** on and off: pinyin, Jyutping and furigana.
- **Grammar notes** on every line: cases, the subjunctive, particles, classical Japanese and more.
- **In all six**: compare any line across all six languages.
- **Watch it prayed**: a recording of the whole prayer in each language, played in the app.

The texts are the ones in common use: the Roman Missal (Latin), the 2017 liturgical text (French), the common liturgical text (Spanish), the 1919 Union Version (Mandarin, and the same text read in Cantonese), and the classical Japanese text of 1880.

## Install

**Web app:** open [joistad.github.io/paternoster-android](https://joistad.github.io/paternoster-android/) on any phone or computer. On a phone you can add it to your home screen from the browser menu.

**Android:** download [Paternoster.apk](https://github.com/joistad/paternoster-android/releases/latest/download/Paternoster.apk) on your phone and open it. Android will ask you to allow installs from your browser or file manager; allow it once. Every new release installs as an update over the previous one. All builds are listed under [Releases](https://github.com/joistad/paternoster-android/releases).

## Credits

- Word and line audio: voices from [ElevenLabs](https://elevenlabs.io). Latin is read by a native Italian voice in church pronunciation. The chosen voices are listed in [`scripts/voices.json`](scripts/voices.json).
- Videos: each recording belongs to its YouTube channel, named under the video in the app.
- Pitch accent data: [Kanjium](https://github.com/mifunetoshiro/kanjium). Colour scheme after Migaku.

## For developers

- `www/` is the app: one HTML file plus the audio clips. The same folder is the web app (GitHub Pages) and the Android app ([Capacitor](https://capacitorjs.com)).
- **Build APK** workflow: every push to `main` builds `Paternoster.apk` and publishes it as a release. `build-apk.ps1` builds it locally on Windows.
- **Web app** workflow: every change to `www/` republishes the web app.
- **Make audio** workflow: picks a native ElevenLabs voice per language, makes all clips, checks them with Whisper (`audition/check.md`) and starts a new build. It needs the repository secret `ELEVENLABS_API_KEY`.
- The APK is a debug build, signed with the key in `assets/signing/` so that updates install in place.
