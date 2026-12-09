<p align="center"><img src="assets/icon-only.png" width="120" alt="Paternoster icon"></p>

<h1 align="center">Paternoster</h1>

<p align="center"><b>Learn the Lord's Prayer by heart in six languages, word by word.</b></p>

<p align="center">
  <a href="https://joistad.github.io/paternoster/"><b>Open the web app</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/joistad/paternoster/releases/latest/download/Paternoster.apk"><b>Download the Android app (APK)</b></a>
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

## Why one prayer

I come to a new language already knowing this text. The English sits under every line, so the meaning is settled and I can listen for how the language says something familiar. The same prayer is there in Latin, French, Spanish, Mandarin, Cantonese and Japanese: the same lines, and the same small vocabulary, father, name, kingdom, will, bread, forgive, temptation. A few lines hold a way of addressing someone, a possessive, a relative clause, a wish, a command, a negation and a comparison. Those jobs repeat in every language, so the next language is a comparison I can set beside the last.

**In all six**, on any line, puts the six versions side by side, and I can hear each one. I stay with a sentence whose meaning I already have, and I listen for what each language does with it.

The notes help while a line is still loose in my memory. **Grammar notes**, at the top, turns them on. Under the line, each note is a short heading and a few sentences on the one point that line is using: a case, the subjunctive, a particle, a piece of the classical Japanese. I tap the word. The card shows the meaning and the form used in the prayer. When the prayer uses a different shape from the dictionary form, the card gives that too: the infinitive, the singular or the plain form. I can hear the word again, slowly. I learn the line with the notes open. To test it, I switch to **Initials** or **Veiled**, turn the notes off, and say the line from the English before I tap to check. If a point slips, **Grammar in this prayer**, under the lines, lists every note for that language and jumps back to it.

[![Tim Ferriss, How to Learn a New Language Fast](https://img.youtube.com/vi/Axwz5vgdo8w/hqdefault.jpg)](https://www.youtube.com/watch?v=Axwz5vgdo8w&t=32s)

*Tim Ferriss, "How to Learn a New Language Fast," on Cardinal Mezzofanti learning languages from the Lord's Prayer. The story starts at 0:32.*

## Install

**Web app:** open [joistad.github.io/paternoster](https://joistad.github.io/paternoster/) on any phone or computer. On a phone you can add it to your home screen from the browser menu.

**Android:** download [Paternoster.apk](https://github.com/joistad/paternoster/releases/latest/download/Paternoster.apk) on your phone and open it. Android will ask you to allow installs from your browser or file manager; allow it once. Every new release installs as an update over the previous one. All builds are listed under [Releases](https://github.com/joistad/paternoster/releases).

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
