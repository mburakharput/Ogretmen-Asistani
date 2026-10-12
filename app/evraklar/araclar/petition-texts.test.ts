import {test} from 'node:test';
import assert from 'node:assert/strict';
import {petitionTemplates,petitionBody} from './ready-texts';
import {petitionTextIds} from './petition-texts';
import {newToolDocument} from './tool-model';
import {toolHtml} from './tool-html';
test('every petition has an explicit connected text and retains its supplied details',()=>{
 assert.deepEqual([...petitionTextIds].sort(),petitionTemplates.map(t=>t.id).sort());
 for(const t of petitionTemplates){
  const v:Record<string,string>={school:'Örnek Ortaokulu',role:'Türkçe Öğretmeni'};
  t.fields.forEach(f=>v[f.key]=`Bilgi-${f.key}`);
  const body=petitionBody(t,v);
  for(const f of t.fields)assert.ok(body.includes(v[f.key]),`${t.id}: ${f.key} missing`);
  assert.ok(body.endsWith('\n\nGereğini arz ederim.'));
  assert.ok(body.includes('Türkçe Öğretmeni'));
  assert.doesNotMatch(body,/talebimin gerekçesi şudur/i);
  for(const f of t.fields)assert.ok(!body.includes(f.label+':'));
 }
});
test('reference duty petition preserves Turkish days and connected reasons',()=>{
 const t=petitionTemplates.find(t=>t.id==='nobet')!;
 const text=petitionBody(t,{school:'Karacailyas Ortaokulu',role:'Türkçe Öğretmeni',detail0:'Salı',detail2:'Çarşamba',detail1:'Ailevi sebepler'});
 assert.match(text,/her hafta salı günleri/);
 assert.match(text,/Ailevi sebeplerden dolayı nöbet günümün çarşamba/);
 const full=petitionBody(t,{detail0:'Salı',detail2:'Çarşamba',detail1:'Salı günleri derslerime katılmam gerekiyor.'});
 assert.match(full,/gerekiyor\. Bu nedenle/);
});
test('petition output leaves leading space and includes only selected optional details',()=>{
 const doc=newToolDocument('dilekce',{schoolName:'Örnek Ortaokulu',teacherName:'Ayşe Kaya',academicYear:'2026–2027'});
 doc.fields.body='Başvuru metni.\n\nGereğini arz ederim.';
 const html=toolHtml(doc);
 assert.ok(html.includes('petition-top-space'));
 assert.ok(html.includes('ÖRNEK ORTAOKULU MÜDÜRLÜĞÜNE'));
 assert.ok(!html.includes('<h3>Konu</h3>'));
 assert.ok(!html.includes('Adres / iletişim'));
 assert.ok(html.includes('text-indent:8mm'));
 doc.fields.recipientPlace='Akdeniz';doc.fields.address='Adres örneği';doc.fields.includeContact='true';
 assert.ok(toolHtml(doc).includes('AKDENİZ'));
 assert.ok(toolHtml(doc).includes('Adres örneği'));
 doc.fields.includeContact='false';assert.ok(!toolHtml(doc).includes('Adres örneği'));
});
