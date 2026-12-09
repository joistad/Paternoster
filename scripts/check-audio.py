"""Listens to every line clip with Whisper and checks it is the right language and the right words.
Writes audition/check.md. Run after make-audio.mjs:  python scripts/check-audio.py"""
import json, re, sys, unicodedata, difflib, pathlib
from faster_whisper import WhisperModel

ROOT = pathlib.Path(__file__).resolve().parent.parent
lines = json.loads((ROOT / 'scripts/audio-lines.json').read_text(encoding='utf-8'))
manifest = json.loads((ROOT / 'www/audio/manifest.json').read_text(encoding='utf-8'))
# Whisper's code for what it should hear. Latin is read the Italian church way, so Italian also passes.
EXPECT = {'la': {'la', 'it', 'sl', 'es', 'pt'}, 'fr': {'fr'}, 'es': {'es'}, 'zh': {'zh'}, 'yue': {'yue', 'zh'}, 'ja': {'ja'}, 'en': {'en'}, 'de': {'de'}, 'it': {'it'}, 'pt': {'pt'}, 'ko': {'ko'}, 'ru': {'ru'}, 'hi': {'hi'}, 'ar': {'ar'}}
FORCE = {'la': 'la', 'fr': 'fr', 'es': 'es', 'zh': 'zh', 'yue': 'yue', 'ja': 'ja', 'en': 'en', 'de': 'de', 'it': 'it', 'pt': 'pt', 'ko': 'ko', 'ru': 'ru', 'hi': 'hi', 'ar': 'ar'}
small = WhisperModel('small', device='cpu', compute_type='int8')
big = None  # Whisper small has no Cantonese; large-v3 does, so it checks yue
ONLY = set(sys.argv[1].split(',')) if len(sys.argv) > 1 and sys.argv[1] else None

def norm(s):
    s = unicodedata.normalize('NFKC', s).lower()
    return ''.join(ch for ch in s if ch.isalnum())

out = ['# Audio check', '', 'Whisper (small) listened to each line clip. Language = what it heard, unprompted. '
       'Match = how close its transcript is to the text, with the language set (1.00 = identical). '
       'Japanese and Chinese scores run lower because Whisper writes its own mix of kanji and kana, or simplified forms. '
       'Amen lines are never flagged (Whisper calls a lone amen English). Whisper has weak Latin and often names it Slovenian or Italian.', '']
flags = 0
for lang, texts in lines.items():
    if ONLY and lang not in ONLY: continue
    if lang == 'yue' and big is None: big = WhisperModel('large-v3', device='cpu', compute_type='int8')
    model = big if lang == 'yue' else small
    m = manifest.get(lang, {})
    out += [f'## {lang}', '', '| Line | Language heard | Match | Whisper heard |', '|---|---|---|---|']
    for i, t in enumerate(texts, 1):
        f = m.get(t)
        if not f or not (ROOT / 'www/audio' / f).exists():
            out.append(f'| {i} | no clip | | |'); continue
        path = str(ROOT / 'www/audio' / f)
        _, info = model.transcribe(path, beam_size=1)
        segs, _ = model.transcribe(path, language=FORCE[lang], beam_size=5)
        heard = ''.join(s.text for s in segs).strip()
        score = difflib.SequenceMatcher(None, norm(t), norm(heard)).ratio()
        low = 0.35 if lang in ('ja', 'zh', 'yue', 'ko', 'ar', 'hi') else 0.6
        amen = norm(t) in ('amen', 'amén', 'amém', '阿们', '阿們', 'アーメン', '아멘', 'аминь', 'आमीन', norm('آمِينَ'))
        bad = not amen and (info.language not in EXPECT[lang] or score < low)
        flags += bad
        out.append(f'| {i}{" ⚠" if bad else ""} | {info.language} ({info.language_probability:.2f}) | {score:.2f} | {heard.replace("|", "/")} |')
    out.append('')
out.insert(2, f'**{flags} line(s) flagged.**\n')
(ROOT / 'audition').mkdir(exist_ok=True)
(ROOT / 'audition/check.md').write_text('\n'.join(out), encoding='utf-8')
print('\n'.join(out))
