import fs from 'node:fs';
import path from 'node:path';
const source = path.resolve(process.argv[2] || '../../kurgu-calismasi');
const target = path.resolve('app/sinavlar/reviewed-reading-blueprints.json');
const outcomes = JSON.parse(fs.readFileSync('app/sinavlar/meb-2026-grade5-official-catalog.json', 'utf8')).officialLayers.outcomes;
const records = [];
for (const file of fs.readdirSync(source).filter(f => /^(01|0[3-9]|1\d|2[0-2])-.*\.md$/.test(f)).sort()) {
  const text = fs.readFileSync(path.join(source, file), 'utf8');
  const number = Number(file.slice(0, 2));
  const outcomeCode = `T.O.5.${number}`;
  const official = outcomes.find(o => o.code === outcomeCode);
  const start = number === 1 ? 0 : text.search(/^## (?:13 Ekim 2026 — Denetim|İlk geçerlik incelemesi)/m);
  if (start < 0) throw Error(`Düzeltilmiş kayıt yok: ${file}`);
  const corrected = text.slice(start);
  const pattern = number === 1 ? /^### ([AB])(\d) — (.+)$/gm : /^(?:### ([abcç])\/(\d) — (.+)|\*\*([abcç])\/(\d) — (.+?)\*\*)/gm;
  const matches = [...corrected.matchAll(pattern)];
  const expected = official.processComponents.length * 5;
  if (matches.length !== expected) throw Error(`${file}: ${matches.length}, beklenen ${expected}`);
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const letter = (m[1] || m[4]).toLocaleLowerCase('tr');
    const index = Number(m[2] || m[5]);
    const title = (m[3] || m[6]).replace(/:.*$/, '').trim();
    const componentId = `${outcomeCode}/${letter}`;
    if (!official.processComponents.some(c => c.id === componentId)) throw Error(`Bileşen yok: ${componentId}`);
    const chunk = corrected.slice(m.index, matches[i + 1]?.index ?? corrected.length);
    // Keep the complete corrected paragraph/list, but not the next component or summary.
    const guidance = chunk.split(/\n(?:## |### (?![abcç]\/)|\*\*(?:[abcç] ortak))/)[0].trim();
    const conditional = number === 17 && index === 5;
    let materialMode = [1, 3, 4, 7, 22].includes(number) || number === 5 && letter === 'c' ? 'additional-material' : 'single-text';
    if (number === 6 && letter === 'a' && index === 5 || number === 10 && index === 5) materialMode = 'additional-material';
    const common = corrected.match(/^## (?:Düzeltilmiş ortak|Denetim sonucu|Ortak üretim|Ortak kapsam|Ortak değerlendirme)[\s\S]*?(?=^## Sıradaki|$(?![\s\S]))/m)?.[0] || '';
    records.push({id:`reviewed-reading:${outcomeCode}:${letter}:${index}`,outcomeCode,componentId,index,title,guidance,commonGuidance:common,materialMode,status:conditional?'conditional':'content-reviewed-draft',sourceFile:file});
  }
}
if (records.length !== 245 || new Set(records.map(r=>r.id)).size !== records.length) throw Error('245 benzersiz kayıt gerekli.');
fs.writeFileSync(target, JSON.stringify({version:'reading-review-2026-10-13',records}, null, 2)+'\n');
console.log(`${records.length} kayıt; ${records.filter(r=>r.status==='conditional').length} koşullu; ${records.filter(r=>r.materialMode==='single-text').length} tek metin adayı.`);
