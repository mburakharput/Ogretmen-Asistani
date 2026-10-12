import {test} from 'node:test';
import assert from 'node:assert/strict';
import {locationIn} from './location-language';
import {minuteBody} from './ready-texts';
test('school locations receive Turkish locative suffixes once',()=>{
 for(const [input,output] of [['sınıf','sınıfta'],['5/A sınıfı','5/A sınıfında'],['öğretmenler odası','öğretmenler odasında'],['okul bahçesi','okul bahçesinde'],['koridor','koridorda'],['derslik','derslikte'],['laboratuvar','laboratuvarda'],['salon','salonda'],['kantin','kantinde'],['oda','odada'],['5/A',"5/A'da"],['5/A sınıfında','5/A sınıfında'],['okul bahçesinde','okul bahçesinde']])assert.equal(locationIn(input),output);
});
test('damage narrative has no field placeholders or generic location fillers',()=>{
 const text=minuteBody('Eşyaya ilişkin hasar tespiti','2026-10-12',{templateId:'esya-zarar',time:'13:30',place:'5/A sınıfı',facts:'cam kırılması',statements:'Sınıf başkanı nöbetçi öğretmeni çağırarak durumu bildirmiş.',actions:'Kırılan camlar toplatılarak öğretmenlere bilgi verilmiş.'});
 assert.match(text,/5\/A sınıfında cam kırılmıştır\./);
 assert.match(text,/bildirmiştir\./);assert.match(text,/bilgi verilmiştir\./);
 assert.doesNotMatch(text,/alanında|yerinde|\[|kayda geçirilmiştir|Konuya ilişkin alınan açıklamaya göre/);
});
