<p align="center"><img src="assets/icon-only.png" width="120" alt="Paternoster icon"></p>

<h1 align="center">Paternoster</h1>

<p align="center"><b>Learn the Lord's Prayer by heart in fourteen languages, word by word.</b></p>

<p align="center">
  <a href="https://joistad.github.io/paternoster/"><b>Open the web app</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/joistad/paternoster/releases/latest/download/Paternoster.apk"><b>Download the Android app (APK)</b></a>
</p>

---

Paternoster shows the Lord's Prayer in **Latin, French, Spanish, Mandarin, Cantonese, Japanese, English, German, Italian, Portuguese, Korean, Russian, Hindi and Arabic**, one line at a time, and helps you learn it by heart. Pick up to eight of them to keep in your row.

- **Tap any word** to hear it, see what it means, its dictionary form (the infinitive, the singular, the plain form) and its grammar.
- **Hear each line, or the whole prayer**, read by a native voice.
- **Test yourself**: hide the lines, or show only the first letter of each word, then tap to check and mark the lines you know.
- **Colour coding** you can switch on and off: noun gender for the European languages, Hindi and Arabic; tones for Mandarin and Cantonese; pitch accent for Japanese.
- **Readings** on and off: pinyin, Jyutping, furigana, Korean and Hindi romanisation, Russian stress marks and Arabic vowel signs.
- **Grammar notes** on every line: cases, the subjunctive, particles, classical Japanese and more.
- **Side by side**: compare any line across your chosen languages.
- **Watch it prayed**: a recording of the whole prayer in each language, played in the app.

The texts are the ones in common use: the Roman Missal (Latin), the 2017 liturgical text (French), the common liturgical text (Spanish), the 1919 Union Version (Mandarin, and the same text read in Cantonese), the classical Japanese text of 1880, the traditional English text, the 1971 ecumenical German text, the 2020 Italian Missal, the Brazilian liturgical text (Portuguese), the Catholic Korean text, the Russian Synodal Bible, the Hindi Bible and the Van Dyck Arabic Bible.

## Why the Lord's Prayer?

Cardinal Giuseppe Mezzofanti (1774–1849), a Bologna priest said to have spoken at least thirty languages, often began a new one by asking a native speaker to recite the Lord's Prayer. He already knew exactly what it meant, so he could listen for how the language put it together. Tim Ferriss later picked up the story and built his own version of the trick: a short set of sentences that shows a language's grammar on a single page:

[![Tim Ferriss, How to Learn a New Language Fast](https://img.youtube.com/vi/Axwz5vgdo8w/hqdefault.jpg)](https://www.youtube.com/watch?v=Axwz5vgdo8w&t=32s)

*Tim Ferriss, "How to Learn a New Language Fast," on Cardinal Mezzofanti learning languages from the Lord's Prayer. The story starts at 0:32.*

The prayer works for this because it is short, you already know the meaning, and it packs a lot of everyday grammar into a few lines:

- **Talking to someone**: "Our Father…" (the form you use to call or address a person)
- **Belonging**: our Father, your name, your kingdom, our bread
- **Describing with a clause**: "…who art in heaven"
- **Wishes**: "hallowed be your name", "your kingdom come" (in many languages a verb form of its own)
- **Things being done**: "your will be done"
- **Asking and commanding**: "give us", "forgive us", "deliver us"
- **Who gives what to whom**: "give *us* this day our daily *bread*"
- **Comparing**: "on earth as in heaven", "as we forgive"
- **Saying don't**: "lead us not into temptation"
- **Where, into and from**: in heaven, into temptation, from evil

The app includes specific grammar notes relevant for each language, both line-by-line and at the end. 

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
