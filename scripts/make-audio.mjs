// Paternoster audio: picks a native ElevenLabs voice for each language and makes one clip
// per word and per line into www/audio/<lang>/, plus www/audio/manifest.json.
//
//   node scripts/make-audio.mjs                    all languages, only clips that are missing
//   node scripts/make-audio.mjs --redo             remake every clip
//   node scripts/make-audio.mjs --langs la,ja --redo
//   node scripts/make-audio.mjs --audition         also save each language's top voice previews to audition/
//   node scripts/make-audio.mjs --repick --langs es   choose a new voice even if one is pinned
//
// The key comes from ELEVENLABS_API_KEY (a GitHub secret in the "Make audio" workflow), never from a file.
// Chosen voices are pinned in scripts/voices.json so later runs use the same ones. To use a voice you
// picked yourself, put its id (and public_owner_id for a library voice) there.
//
// Library voices are added to your ElevenLabs account for the run and removed again afterwards
// (they are named "PN …"), so the run never uses up your voice slots. --keep-voices keeps them.
import { readFile, writeFile, mkdir, rm, rename, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const API = 'https://api.elevenlabs.io/v1';
const KEY = process.env.ELEVENLABS_API_KEY;
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = ROOT + 'www/audio';
const argv = process.argv.slice(2);
const flag = n => argv.includes(n);
const opt = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };

// Native-voice rules per language. Latin is not an ElevenLabs language: it is read by a native
// Italian voice with Italian rules, which is how the church pronounces Latin (caelis = ché-lis).
const LANG = {
  la:  { label: 'Latin', queries: [{ language: 'it' }], code: 'it',
         locales: ['it-IT'], accents: ['standard', 'italian', 'neutral', 'roman', 'central'], avoid: /swiss|sicil|napol|neapol|sardin|romanesco|roman dialect|milanese|venet|tuscan|toscan/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  fr:  { label: 'French', queries: [{ language: 'fr' }], code: 'fr',
         locales: ['fr-FR'], accents: ['parisian', 'standard', 'france', 'neutral', 'metropolitan'], avoid: /canad|québ|quebec|belg|swiss|afric|caribb|marseill|southern/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  es:  { label: 'Spanish (Spain)', queries: [{ language: 'es' }], code: 'es',
         locales: ['es-ES'], accents: ['peninsular', 'castilian', 'spain', 'madrid', 'european', 'standard'], avoid: /mexic|latin|argentin|colomb|chile|caribb|peru|venez|cuba|puerto|andalu|canar/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  zh:  { label: 'Mandarin', queries: [{ language: 'zh' }], code: 'zh',
         locales: ['cmn-CN', 'zh-CN'], accents: ['standard', 'mandarin', 'beijing', 'mainland', 'neutral', 'putonghua'], avoid: /taiwan|cantonese|hong kong|singapor|malaysia|sichuan|dongbei|northeast/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  yue: { label: 'Cantonese', queries: [{ language: 'yue' }, { language: 'zh', search: 'cantonese' }, { search: 'cantonese' }], code: 'yue',
         locales: ['yue-HK', 'zh-HK', 'yue-CN'], accents: ['cantonese', 'hong kong', 'guangzhou'], must: /cantonese|hong kong|yue|廣東|粵/i, avoid: /taiwan|mandarin only/i,
         models: ['eleven_v4', 'eleven_v3'] },
  en:  { label: 'English (British)', queries: [{ language: 'en', accent: 'british' }, { language: 'en' }], code: 'en',
         locales: ['en-GB'], accents: ['british', 'received', 'rp', 'english', 'london', 'standard british'], avoid: /americ|scott|irish|austral|indian|cockney|southern us|canad|new zealand|south afric|welsh|northern|yorkshire|liverpool|manchester/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  de:  { label: 'German', queries: [{ language: 'de' }], code: 'de',
         locales: ['de-DE'], accents: ['standard', 'hochdeutsch', 'german', 'neutral', 'high german'], avoid: /austria|swiss|schweiz|bavar|bayer|saxon|sächs|berlin|kölsch|cologne/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  it:  { label: 'Italian', queries: [{ language: 'it' }], code: 'it',
         locales: ['it-IT'], accents: ['standard', 'italian', 'neutral'], avoid: /swiss|sicil|napol|neapol|sardin|romanesco|roman dialect|milanese|venet|tuscan|toscan/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  pt:  { label: 'Portuguese (Brazil)', queries: [{ language: 'pt' }], code: 'pt',
         locales: ['pt-BR'], accents: ['brazil', 'brasil', 'paulista', 'são paulo', 'sao paulo', 'carioca', 'rio'], avoid: /portugal|european|lisbo|angol|mozamb|cabo verde/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  ko:  { label: 'Korean', queries: [{ language: 'ko' }], code: 'ko',
         locales: ['ko-KR'], accents: ['standard', 'seoul', 'korean', 'neutral'], avoid: /busan|gyeongsang|jeolla|north korea|pyongyang|jeju/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  ru:  { label: 'Russian', queries: [{ language: 'ru' }], code: 'ru',
         locales: ['ru-RU'], accents: ['standard', 'moscow', 'russian', 'neutral'], avoid: /ukrain|belarus|kazakh|georgian|caucas/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  hi:  { label: 'Hindi', queries: [{ language: 'hi' }], code: 'hi',
         locales: ['hi-IN'], accents: ['standard', 'hindi', 'north indian', 'delhi', 'neutral'], avoid: /bhojpuri|haryanv|rajasthan|tamil|telugu|bengal|english/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  ar:  { label: 'Arabic (Modern Standard)', queries: [{ language: 'ar' }], code: 'ar',
         locales: ['ar-SA', 'ar-AE', 'ar-JO', 'ar-LB', 'ar-SY', 'ar-EG'], accents: ['modern standard', 'standard', 'msa', 'fusha', 'fuṣḥā', 'classical'], avoid: /moroc|darija|algeri|tunis|gulf|khaleeji|iraqi|sudan|maghreb/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
  ja:  { label: 'Japanese', queries: [{ language: 'ja' }], code: 'ja',
         locales: ['ja-JP'], accents: ['standard', 'tokyo', 'japanese', 'neutral', 'hyojungo'], avoid: /kansai|osaka|kyoto|hakata|tohoku/i,
         models: ['eleven_v4', 'eleven_v3', 'eleven_multilingual_v2'] },
};
const NOT_FOR_PRAYER = /child|kid|cartoon|anime|asmr|whisper|character|villain|monster|robot|seduct|sexy|flirt|meme|game|trailer|announcer|hype|energetic|sales|advert|shout|crazy|angry|scary|horror|suspense|cinematic|dramatic|urgent|hasty|rapid|fast-paced|guttural|raspy|gravel|modulated|epic|intense|thrill|villain/i;
const CALM = /narrat|audiobook|educat|inform|meditat|calm|soft|warm|gentle|spiritual|relax|clear|sooth|documentary|reading|mature|deep|serene|peaceful|wise/i;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const exists = p => access(p).then(() => true, () => false);
const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 12);
const H = (extra = {}) => ({ 'xi-api-key': KEY, ...extra });
async function api(path, init = {}) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + path, { ...init, headers: H(init.headers) });
    if (r.status === 429 && attempt < 6) { console.log('  rate limited, waiting 20 s'); await sleep(20000); continue; }
    if (r.status >= 500 && attempt < 3) { await sleep(5000); continue; }
    return r;
  }
}
const text = async r => (await r.text()).slice(0, 300);
const fields = v => [v.accent, v.locale, v.language, v.description, v.descriptive, v.use_case, v.name,
  ...(v.verified_languages || []).flatMap(x => [x.accent, x.locale, x.language])].filter(Boolean).join(' ');

function nativeScore(v, L) {
  const vls = [{ locale: v.locale, accent: v.accent, language: v.language }, ...(v.verified_languages || [])];
  const all = fields(v);
  const home = L.queries[0].language;  // the voice's own first language must be this one, not just "verified" for it
  if (v.language && home && v.language !== home && !(home === 'yue' && v.language === 'zh')) return -1;
  if (L.avoid && L.avoid.test(vls.map(x => `${x.accent || ''} ${x.locale || ''}`).join(' '))) return -1;
  if (L.must && !L.must.test(all)) return -1;
  if (vls.some(x => x.locale && L.locales.includes(x.locale))) return 2;
  if (vls.some(x => x.accent && L.accents.some(a => x.accent.toLowerCase().includes(a)))) return 1;
  return 0;
}
async function candidates(id, freeTier) {
  const L = LANG[id]; const seen = new Map();
  for (const q of L.queries) {
    for (const extra of [{}, { use_cases: 'narrative_story' }, { use_cases: 'informative_educational' }]) {
      const qs = new URLSearchParams({ page_size: '100', ...q, ...extra });
      const r = await api(`/shared-voices?${qs}`);
      if (!r.ok) { console.log(`  library search failed: ${r.status} ${await text(r)}`); continue; }
      for (const v of (await r.json()).voices || []) seen.set(v.voice_id, v);
    }
  }
  return [...seen.values()]
    .filter(v => !NOT_FOR_PRAYER.test(`${v.use_case} ${v.descriptive} ${v.description} ${v.name}`))
    .filter(v => !(freeTier && v.free_users_allowed === false))
    .map(v => ({ v, n: nativeScore(v, L) }))
    .filter(x => x.n > 0)
    .map(x => ({ ...x, s: x.n * 10 + (CALM.test(fields(x.v)) ? 4 : 0) + (x.v.category === 'professional' ? 1 : 0)
                         + Math.log10((x.v.cloned_by_count || 0) + 1) }))
    .sort((a, b) => b.s - a.s).map(x => x.v);
}
const describe = v => [v.name, v.gender, v.age, v.language && `lang ${v.language}`, v.locale, v.accent, v.use_case, v.descriptive].filter(Boolean).join(' · ');

// ---------------------------------------------------------------- main
if (!KEY) { console.error('Set ELEVENLABS_API_KEY first.'); process.exit(1); }
const jobs = JSON.parse(await readFile(ROOT + 'scripts/audio-jobs.json', 'utf8'));
const linesByLang = JSON.parse(await readFile(ROOT + 'scripts/audio-lines.json', 'utf8'));
const pinsPath = ROOT + 'scripts/voices.json';
const pins = JSON.parse(await readFile(pinsPath, 'utf8').catch(() => '{}'));
let manifest = JSON.parse(await readFile(OUT + '/manifest.json', 'utf8').catch(() => '{}'));
const wanted = (opt('--langs') || 'all') === 'all' ? Object.keys(jobs) : opt('--langs').split(',');
const REDO = flag('--redo'), REPICK = flag('--repick'), AUDITION = flag('--audition'), KEEP = flag('--keep-voices');

const sub = await api('/user/subscription');
let plan = {};
if (sub.ok) plan = await sub.json();
else {
  const body = await text(sub);
  console.log(`Could not read the plan (${sub.status}): ${body}`);
  if (/invalid_api_key|invalid api key|unauthor/i.test(body) && !/permission/i.test(body)) {
    console.error('ElevenLabs does not accept this key. Check the ELEVENLABS_API_KEY secret (no spaces or quotes).'); process.exit(1);
  }
  console.log('Carrying on: the key may just lack permission to read account details.');
}
const freeTier = (plan.tier || '').toLowerCase() === 'free';
const left = plan.character_limit != null ? plan.character_limit - plan.character_count : null;
console.log(`Plan: ${plan.tier || 'unknown'}${left != null ? `, ${left} credits left this period` : ''}`);
const need = wanted.filter(l => jobs[l]).reduce((n, l) => n + jobs[l].reduce((a, t) => a + t.length, 0), 0);
console.log(`This run needs about ${need} characters if every clip is remade.`);

const mine = await api('/voices').then(async r => { if (!r.ok) console.log(`Could not list your voices (${r.status}): ${await text(r)}`); return r.ok ? r.json() : { voices: [] }; });
const added = [];
async function useVoice(pin) {
  if ((mine.voices || []).some(x => x.voice_id === pin.voice_id)) return pin.voice_id;
  if (!pin.public_owner_id) throw new Error(`voice ${pin.voice_id} is not on your account and has no public_owner_id`);
  let r = await api(`/voices/add/${pin.public_owner_id}/${pin.voice_id}`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ new_name: `PN ${pin.lang} ${pin.name}`.slice(0, 60) }) });
  if (!r.ok && /limit|slot|maximum/i.test(await r.clone().text())) {
    // make room by removing voices an earlier Paternoster run left behind
    for (const v of (mine.voices || []).filter(v => /^PN /.test(v.name))) await api(`/voices/${v.voice_id}`, { method: 'DELETE' });
    r = await api(`/voices/add/${pin.public_owner_id}/${pin.voice_id}`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ new_name: `PN ${pin.lang} ${pin.name}`.slice(0, 60) }) });
  }
  if (!r.ok) throw new Error(`could not add "${pin.name}" to your voices: ${r.status} ${await text(r)}`);
  const id = (await r.json()).voice_id; added.push(id); return id;
}
async function tts(t, voiceId, L, state) {
  const models = state.model ? [state.model] : L.models;
  for (const model_id of models) {
    const r = await api(`/text-to-speech/${voiceId}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: t, model_id, language_code: L.code }) });
    if (r.ok) { state.model = model_id; return Buffer.from(await r.arrayBuffer()); }
    const body = await text(r);
    if (/quota|credits|insufficient/i.test(body)) throw Object.assign(new Error('Out of ElevenLabs credits: ' + body), { fatal: true });
    if (!state.model && [400, 403, 404, 422].includes(r.status)) { console.log(`  ${model_id} not usable here (${r.status}), trying the next model`); continue; }
    throw new Error(`${r.status} ${body}`);
  }
  throw new Error('no model accepted this language');
}

const report = [];
let failedTotal = 0, fatal = null;
for (const id of wanted) {
  const L = LANG[id]; if (!L || !jobs[id]) { console.log(`Skipping ${id}: unknown language.`); continue; }
  console.log(`\n== ${L.label} (${id})`);
  let pin = pins[id];
  let cands = [];
  if (!pin || REPICK || AUDITION) cands = await candidates(id, freeTier);
  if (!pin || REPICK) {
    if (!cands.length) { console.log(`  No native ${L.label} voice found in the library.`); report.push({ id, error: 'no native voice found' }); failedTotal++; continue; }
    const v = cands[0];
    pin = pins[id] = { lang: id, voice_id: v.voice_id, public_owner_id: v.public_owner_id, name: v.name, about: describe(v), preview: v.preview_url || '' };
  }
  console.log(`  voice: ${pin.about || pin.name} (${pin.voice_id})`);
  if (AUDITION && cands.length) {
    const dir = ROOT + `audition/${id}`; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
    let k = 0;
    for (const v of cands.slice(0, 4)) {
      k++; if (!v.preview_url) continue;
      const r = await fetch(v.preview_url); if (!r.ok) continue;
      const slug = v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'voice';
      await writeFile(`${dir}/${k}-${slug}${v.voice_id === pin.voice_id ? '-PICKED' : ''}.mp3`, Buffer.from(await r.arrayBuffer()));
    }
    report.push({ id, alternatives: cands.slice(0, 4).map(v => ({ name: v.name, id: v.voice_id, owner: v.public_owner_id, about: describe(v), picked: v.voice_id === pin.voice_id })) });
  }

  let voiceId;
  try { voiceId = await useVoice(pin); }
  catch (e) { console.log('  ' + e.message); report.push({ id, error: e.message }); failedTotal++; continue; }

  const texts = jobs[id]; const tmp = `${OUT}/.tmp-${id}`; const old = manifest[id] || {};
  await rm(tmp, { recursive: true, force: true }); await mkdir(tmp, { recursive: true });
  const map = {}; const state = { model: pin.model || null }; let made = 0, kept = 0, failed = 0;
  for (const t of texts) {
    const file = `${id}/${hash(t)}.mp3`;
    if (!REDO && old[t] && await exists(`${OUT}/${old[t]}`)) {
      await writeFile(`${tmp}/${hash(t)}.mp3`, await readFile(`${OUT}/${old[t]}`)); map[t] = file; kept++; continue;
    }
    try { await writeFile(`${tmp}/${hash(t)}.mp3`, await tts(t, voiceId, L, state)); map[t] = file; made++; }
    catch (e) { failed++; console.log(`  failed "${t}": ${e.message}`); if (e.fatal) { fatal = e.message; break; } }
  }
  if (failed) {
    console.log(`  ${failed} clips failed, so ${L.label} keeps its previous audio.`);
    await rm(tmp, { recursive: true, force: true }); failedTotal += failed;
    report.push({ id, error: `${failed} clips failed`, voice: pin });
  } else {
    await rm(`${OUT}/${id}`, { recursive: true, force: true }); await rename(tmp, `${OUT}/${id}`);
    manifest[id] = map; pin.model = state.model || pin.model; pin.made = new Date().toISOString().slice(0, 10);
    console.log(`  done: ${made} new, ${kept} kept, model ${pin.model}`);
    report.push({ id, ok: true, made, kept, voice: pin, lineClips: (linesByLang[id] || []).map(t => map[t]) });
  }
  if (fatal) break;
}

for (const id of added) if (!KEEP) await api(`/voices/${id}`, { method: 'DELETE' });
await mkdir(OUT, { recursive: true });
await writeFile(OUT + '/manifest.json', JSON.stringify(manifest));
await writeFile(pinsPath, JSON.stringify(pins, null, 2) + '\n');
await mkdir(ROOT + 'audition', { recursive: true });
await writeFile(ROOT + 'audition/run.json', JSON.stringify({ date: new Date().toISOString(), plan: plan.tier, report }, null, 2));
if (fatal) { console.error('\n' + fatal); process.exit(2); }
console.log(`\nFinished. ${failedTotal ? failedTotal + ' problems, see above.' : 'No problems.'}`);
process.exit(failedTotal ? 2 : 0);
