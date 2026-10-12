import {test} from 'node:test';
import assert from 'node:assert/strict';
import {minuteTemplates,minuteBody} from './ready-texts';
import {minuteTextIds} from './minute-texts';
import {newToolDocument} from './tool-model';
import {refreshDocumentText,selectDocumentTemplate} from './document-drafting';
import {toolHtml} from './tool-html';
test('all minute types use separate narratives and retain supplied type information',()=>{
 assert.deepEqual([...minuteTextIds].sort(),minuteTemplates.map(t=>t.id).sort());
 const bodies=new Set<string>();
 for(const t of minuteTemplates){
  const v:Record<string,string>={templateId:t.id,place:'Öğretmenler odası',time:'10:30',facts:'Doğrulanmış gözlem',involved:'Ayşe Kaya · 5/A · okul no 12'};
  t.fields.forEach(f=>v[f.key]='Bilgi-'+f.key);
  const body=minuteBody(t.title,'2026-10-12',v);bodies.add(body);
  assert.ok(body.includes('12.10.2026'));assert.ok(body.includes("10.30'da"));assert.ok(body.includes('Ayşe Kaya'));assert.ok(body.includes('5/A'));assert.ok(body.includes('12 okul numaralı'));assert.ok(body.includes(v.facts));
  for(const f of t.fields)assert.ok(body.includes(v[f.key]),t.id+': '+f.key);
  assert.doesNotMatch(body,/\[|gerçekleştirilen işlemler|açıklamalar aşağıda sunulmuştur/i);
 }
 assert.equal(bodies.size,minuteTemplates.length);
});
test('missing optional details never invent people, statements, technical causes or notifications',()=>{
 for(const t of minuteTemplates){
  const body=minuteBody(t.title,'2026-10-12',{templateId:t.id,detail0:'Konu',place:'Derslik',facts:'Gözlenen durum.'});
  assert.doesNotMatch(body,/\[|bilgilendirilmiştir|teslim alınmıştır|suçlu|teknik neden/i);
 }
 const body=minuteBody('Malzeme teslim / tesellüm','2026-10-12',{templateId:'teslim',detail0:'12 kitap',place:'Derslik',facts:'12 kitap sayıldı.',actions:'Müdür yardımcısına bildirilmiştir.'});
 assert.ok(body.includes('Müdür yardımcısına bildirilmiştir.'));
});
test('new minutes preserve manual text and format narrative paragraphs',()=>{
 const template=minuteTemplates.find(t=>t.id==='teslim')!;
 const doc=selectDocumentTemplate(newToolDocument('tutanak',{schoolName:'Örnek Okul',teacherName:'Ali Kaya',academicYear:'2026–2027'}),template);
 const next=refreshDocumentText({...doc,fields:{...doc.fields,detail0:'12 kitap',detail1:'Ali Kaya',detail2:'Ayşe Kaya',place:'Okul',facts:'12 kitap sayıldı.'}});
 assert.ok(next.fields.body.includes('Ali Kaya'));
 assert.ok(next.fields.signers.includes('Türkçe Öğretmeni'));
 const manual={...next,fields:{...next.fields,body:'Öğretmenin metni',facts:'Yeni tespit'}};
 assert.equal(refreshDocumentText(manual).fields.body,'Öğretmenin metni');
 const html=toolHtml(next);assert.ok(html.includes('<h2>TUTANAKTIR</h2>'));assert.ok(!html.includes('<h2>Örnek Okul</h2>'));assert.equal(next.fields.body.split('\n\n').length,2);assert.ok(html.includes('text-indent:8mm'));assert.ok(!html.includes('Katılımcı öğrenci listesi'));assert.ok(!html.includes('İmza sahipleri'));assert.ok(!html.includes('<table'));assert.ok(html.includes('Ali Kaya<br>Türkçe Öğretmeni'));assert.ok(!html.includes('<h3>Ekler</h3>'));
});
