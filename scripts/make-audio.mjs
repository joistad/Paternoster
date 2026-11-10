// Makes one audio clip per word and per line, into www/audio, plus www/audio/manifest.json.
// Run from the project folder (build-apk.ps1 does this for you):
//   node scripts/make-audio.mjs [elevenLabsVoiceId]
// Keys come from environment variables, never from this file:
//   ELEVENLABS_API_KEY   French, Spanish, Mandarin, Japanese, Thai
//   AZURE_SPEECH_KEY + AZURE_SPEECH_REGION (e.g. westeurope)   Cantonese (optional)
// Re-running skips clips that already exist, so it is safe to resume.
//
// Native voices per language (picked from the ElevenLabs voice library):
//   node scripts/make-audio.mjs --redo ja,es        remake Japanese and Spanish with native voices
//   node scripts/make-audio.mjs --redo es --voice es=<voiceId>   use a voice you chose yourself
//   node scripts/make-audio.mjs --list ja           show candidate voices and stop
import { writeFile, mkdir, access, readFile } from 'node:fs/promises';

const OUT = 'www/audio';
const EL = process.env.ELEVENLABS_API_KEY;
const AZ = process.env.AZURE_SPEECH_KEY, AZR = process.env.AZURE_SPEECH_REGION;
const API = 'https://api.elevenlabs.io/v1';
// ElevenLabs model per language. Thai is only in v3.
const MODEL = { fr: ['eleven_turbo_v2_5', 'fr'], es: ['eleven_multilingual_v2', 'es'], zh: ['eleven_turbo_v2_5', 'zh'],
                ja: ['eleven_multilingual_v2', 'ja'], th: ['eleven_v3', 'th'] };
const AZ_VOICE = 'zh-HK-HiuMaanNeural';
const jobs = {"fr":["Notre Père, qui es aux cieux,","Notre","notre","Père","père","qui","es","être","aux","cieux","ciel","que ton nom soit sanctifié,","que","ton","nom","soit","sanctifié","sanctifier","que ton règne vienne,","règne","vienne","venir","que ta volonté soit faite sur la terre comme au ciel.","ta","volonté","faite","faire","sur","la","le","terre","comme","au","Donne-nous aujourd’hui notre pain de ce jour.","Donne","donner","nous","aujourd’hui","pain","de","ce","jour","Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés.","Pardonne","pardonner","nos","offenses","offense","pardonnons","aussi","à","ceux","celui","ont","avoir","offensés","offenser","Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal.","Et","et","ne","laisse","laisser","pas","entrer","en","tentation","mais","délivre","délivrer","du","Mal","mal","Car c’est à toi qu’appartiennent le règne, la puissance et la gloire, pour les siècles des siècles.","Car","car","est","toi","appartiennent","appartenir","puissance","gloire","pour","les","siècles","siècle","des","Amen.","Amen","amen"],"es":["Padre nuestro, que estás en el cielo,","Padre","padre","nuestro","que","estás","estar","en","el","cielo","santificado sea tu Nombre;","santificado","santificar","sea","ser","tu","Nombre","nombre","venga a nosotros tu reino;","venga","venir","a","nosotros","reino","hágase tu voluntad en la tierra como en el cielo.","hágase","hacer","voluntad","la","tierra","como","Danos hoy nuestro pan de cada día;","Danos","dar","hoy","pan","de","cada","día","perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden;","perdona","perdonar","nuestras","ofensas","ofensa","también","perdonamos","los","nos","ofenden","ofender","no nos dejes caer en la tentación, y líbranos del mal.","no","dejes","dejar","caer","tentación","y","líbranos","librar","del","mal","Tuyo es el reino, tuyo el poder y la gloria, por siempre, Señor.","Tuyo","tuyo","es","poder","gloria","por","siempre","Señor","señor","Amén.","Amén","amén"],"zh":["我们在天上的父，","我们","在","天上","的","父","愿人都尊你的名为圣。","愿","人","都","尊","你","名","为","圣","愿你的国降临；","国","降临","愿你的旨意行在地上，如同行在天上。","旨意","行","地上","如同","我们日用的饮食，今日赐给我们。","日用","饮食","今日","赐给","免我们的债，如同我们免了人的债。","免","债","了","不叫我们遇见试探；救我们脱离凶恶。","不","叫","遇见","试探","救","脱离","凶恶","因为国度、权柄、荣耀，全是你的，直到永远。","因为","国度","权柄","荣耀","全","是","直到","永远","阿们！","阿们"],"yue":["我們在天上的父，","我們","在","天上","的","父","願人都尊你的名為聖。","願","人","都","尊","你","名","為","聖","願你的國降臨；","國","降臨","願你的旨意行在地上，如同行在天上。","旨意","行","地上","如同","我們日用的飲食，今日賜給我們。","日用","飲食","今日","賜給","免我們的債，如同我們免了人的債。","免","債","了","不叫我們遇見試探；救我們脫離兇惡。","不","叫","遇見","試探","救","脫離","兇惡","因為國度、權柄、榮耀，全是你的，直到永遠。","因為","國度","權柄","榮耀","全","是","直到","永遠","阿們！","阿們"],"th":["ข้าแต่พระบิดาแห่งข้าพระองค์ทั้งหลาย ผู้ทรงสถิตในสวรรค์","ข้าแต่","พระบิดา","แห่ง","ข้าพระองค์","ทั้งหลาย","ผู้","ทรง","สถิต","ใน","สวรรค์","ขอให้พระนามของพระองค์เป็นที่เคารพสักการะ","ขอให้","พระนาม","ของ","พระองค์","เป็นที่","เคารพ","สักการะ","ขอให้แผ่นดินของพระองค์มาตั้งอยู่","แผ่นดิน","มา","ตั้งอยู่","ขอให้เป็นไปตามพระทัยของพระองค์ ในสวรรค์เป็นอย่างไร ก็ให้เป็นไปอย่างนั้นในแผ่นดินโลก","เป็นไป","ตาม","พระทัย","เป็น","อย่างไร","ก็","ให้","อย่างนั้น","แผ่นดินโลก","ขอทรงโปรดประทานอาหารประจำวันแก่ข้าพระองค์ทั้งหลายในกาลวันนี้","ขอ","โปรด","ประทาน","อาหาร","ประจำวัน","แก่","กาล","วันนี้","และขอทรงโปรดยกบาปผิดของข้าพระองค์ เหมือนข้าพระองค์ยกโทษผู้ที่ทำผิดต่อข้าพระองค์นั้น","และ","ยก","บาปผิด","เหมือน","ยกโทษ","ที่","ทำผิด","ต่อ","นั้น","และขออย่านำข้าพระองค์เข้าไปในการทดลอง แต่ขอให้พ้นจากซึ่งชั่วร้าย","อย่า","นำ","เข้าไป","การทดลอง","แต่","พ้น","จาก","ซึ่ง","ชั่วร้าย","เหตุว่าราชอำนาจและฤทธิ์เดชและพระสิริเป็นของพระองค์สืบๆไปเป็นนิตย์","เหตุว่า","ราชอำนาจ","ฤทธิ์เดช","พระสิริ","สืบๆ","ไป","เป็นนิตย์","อาเมน"],"ja":["てんにましますわれらの父よ、","てん","天","に","まします","われら","我ら","の","ちち","父","よ","願わくはみなをあがめさせたまえ。","ねがわくわ","願う","みな","名","お","あがめさせ","たまえ","みくにをきたらせたまえ。","みくに","国","きたらせ","来たる","みこころのてんになるごとく、ちにもなさせたまえ。","みこころ","なる","成る","ごとく","ち","地","も","なさせ","われらの日用のかてをきょうも与えたまえ。","にちよう","日用","かて","糧","きょう","今日","あたえ","与える","われらに罪を犯すものをわれらがゆるすごとく、われらの罪をもゆるしたまえ。","つみ","罪","おかす","犯す","もの","者","が","ゆるす","赦す","おも","ゆるし","われらを試みにあわせず、あくより救い出したまえ。","こころみ","試み","あわせず","あく","悪","より","すくいだし","救い出す","くにと力とさかえとは、限りなくなんじのものなればなり。","くに","と","ちから","力","さかえ","栄え","とわ","かぎりなく","限りない","なんじ","汝","物","なれば","なり","アーメン。","アーメン"]};

const exists = p => access(p).then(() => true, () => false);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let manifest = {};
try { manifest = JSON.parse(await readFile(`${OUT}/manifest.json`, 'utf8')); } catch {}

async function eleven(text, lang, voice) {
  const [model_id, language_code] = MODEL[lang];
  const url = `${API}/text-to-speech/${voice}?output_format=mp3_44100_64`;
  const h = { 'xi-api-key': EL, 'content-type': 'application/json' };
  let r = await fetch(url, { method: 'POST', headers: h, body: JSON.stringify({ text, model_id, language_code }) });
  if (r.status === 400 || r.status === 422) r = await fetch(url, { method: 'POST', headers: h, body: JSON.stringify({ text, model_id }) });
  return r;
}
async function azure(text) {
  const esc = text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return fetch(`https://${AZR}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': AZ, 'Content-Type': 'application/ssml+xml',
               'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'paternoster' },
    body: `<speak version="1.0" xml:lang="zh-HK"><voice name="${AZ_VOICE}">${esc}</voice></speak>` });
}

// ---- arguments
const argv = process.argv.slice(2);
const opt = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const REDO = new Set((opt('--redo') || '').split(',').filter(Boolean));
const LIST = opt('--list');
const PICK = Object.fromEntries((opt('--voice') || '').split(',').filter(x => x.includes('=')).map(x => x.split('=')));
let voice = argv.find(a => !a.startsWith('--') && !Object.values({ r: opt('--redo'), l: opt('--list'), v: opt('--voice') }).includes(a));
// What "native" means per language: library language + accepted locales/accents.
const NATIVE = { ja: { language: 'ja', locales: ['ja-JP'], accents: ['standard', 'tokyo', 'japanese'] },
                 es: { language: 'es', locales: ['es-ES'], accents: ['peninsular', 'castilian', 'spain', 'spanish'] },
                 fr: { language: 'fr', locales: ['fr-FR'], accents: ['parisian', 'standard', 'french'] },
                 zh: { language: 'zh', locales: ['cmn-CN', 'zh-CN'], accents: ['standard', 'mandarin', 'beijing'] },
                 th: { language: 'th', locales: ['th-TH'], accents: ['standard', 'central', 'thai', 'bangkok'] } };
async function libraryVoices(lang) {
  const n = NATIVE[lang]; const q = new URLSearchParams({ language: n.language, page_size: '100', sort: 'cloned_by_count' });
  const r = await fetch(`${API}/shared-voices?${q}`, { headers: { 'xi-api-key': EL } });
  if (!r.ok) throw new Error(`voice library ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const all = (await r.json()).voices || [];
  const native = v => n.locales.includes(v.locale) || n.accents.some(a => (v.accent || '').toLowerCase().includes(a));
  const calm = v => /narrat|audiobook|educat|inform|meditat|calm|soft|warm/i.test(`${v.use_case} ${v.descriptive} ${v.description}`);
  const ok = all.filter(v => v.language === n.language && native(v) && !/kid|child|cartoon|anime|asmr|whisper|character/i.test(`${v.use_case} ${v.descriptive} ${v.description} ${v.name}`));
  return ok.sort((a, b) => (calm(b) - calm(a)) || ((b.cloned_by_count || 0) - (a.cloned_by_count || 0)));
}
async function addVoice(v) {
  const mine = await fetch(`${API}/voices`, { headers: { 'xi-api-key': EL } }).then(r => r.json()).catch(() => ({ voices: [] }));
  const have = (mine.voices || []).find(x => x.voice_id === v.voice_id || x.name === `PN ${v.name}`);
  if (have) return have.voice_id;
  const r = await fetch(`${API}/voices/add/${v.public_owner_id}/${v.voice_id}`, {
    method: 'POST', headers: { 'xi-api-key': EL, 'content-type': 'application/json' }, body: JSON.stringify({ new_name: `PN ${v.name}` }) });
  if (!r.ok) throw new Error(`could not add "${v.name}" to your voices: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).voice_id;
}
const show = v => `${v.name} | ${v.gender || '?'}, ${v.age || '?'} | ${v.accent || v.locale || '?'} | ${v.use_case || ''} | used by ${v.cloned_by_count || 0} | id ${v.voice_id}`;
if (LIST) {
  if (!EL) { console.error('Set ELEVENLABS_API_KEY first.'); process.exit(1); }
  for (const v of (await libraryVoices(LIST)).slice(0, 15)) console.log(show(v));
  process.exit(0);
}
const VOICE_FOR = {};
for (const lang of REDO) {
  if (!EL) break;
  if (PICK[lang]) { VOICE_FOR[lang] = PICK[lang]; continue; }
  const cands = await libraryVoices(lang);
  if (!cands.length) { console.error(`No native ${lang} voice found in the library. Use --list ${lang}, then --voice ${lang}=<id>.`); process.exit(1); }
  console.log(`\n${lang}: picked  ${show(cands[0])}`);
  for (const v of cands.slice(1, 5)) console.log(`    other  ${show(v)}`);
  VOICE_FOR[lang] = await addVoice(cands[0]);
}
if (EL && !voice) {
  const r = await fetch(`${API}/voices`, { headers: { 'xi-api-key': EL } });
  if (!r.ok) { console.error('ElevenLabs refused the key:', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  const v = (await r.json()).voices[0];
  voice = v.voice_id; console.log(`ElevenLabs voice: ${v.name} (${voice})`);
}
if (!EL) console.log('ELEVENLABS_API_KEY not set: skipping French, Spanish, Mandarin, Japanese, Thai.');
if (!(AZ && AZR)) console.log('AZURE_SPEECH_KEY/REGION not set: Cantonese will use the phone voice.');

let made = 0, failed = 0; const done = new Set();
for (const [lang, texts] of Object.entries(jobs)) {
  const useAz = lang === 'yue';
  if (useAz ? !(AZ && AZR) : !(EL && MODEL[lang])) continue;
  await mkdir(`${OUT}/${lang}`, { recursive: true }); manifest[lang] = manifest[lang] || {};
  for (let i = 0; i < texts.length; i++) {
    const file = `${lang}/${String(i).padStart(3, '0')}.mp3`;
    if (REDO.size && !REDO.has(lang)) { manifest[lang][texts[i]] = file; continue; }
    if (!(await exists(`${OUT}/${file}`)) || (REDO.has(lang) && !done.has(file))) {
      const r = useAz ? await azure(texts[i]) : await eleven(texts[i], lang, VOICE_FOR[lang] || voice);
      if (r.status === 429) { console.log('Rate limited, waiting 20 s'); await sleep(20000); i--; continue; }
      if (!r.ok) { failed++; console.error(`Failed ${lang} "${texts[i]}": ${r.status} ${(await r.text()).slice(0, 160)}`); continue; }
      await writeFile(`${OUT}/${file}`, Buffer.from(await r.arrayBuffer()));
      made++; done.add(file); console.log('ok', file, texts[i]);
    }
    manifest[lang][texts[i]] = file;
  }
}
await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest));
console.log(`Done: ${made} new clips, ${failed} failed. Manifest at ${OUT}/manifest.json`);
if (failed) process.exitCode = 2;
