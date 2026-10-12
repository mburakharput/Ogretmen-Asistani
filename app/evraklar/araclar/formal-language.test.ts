import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formalText} from './formal-language';
test('Turkish past verbs use formal endings with correct vowel harmony',()=>{
 for(const [input,output] of [['Cam kırıldı.','Cam kırılmıştır'],['Durumu bildirmiş.','Durumu bildirmiştir'],['Evrak teslim edildi.','Evrak teslim edilmiştir'],['Öğrenci sınava girmedi.','Öğrenci sınava girmemiştir'],['Sınıf başkanı nöbetçi öğretmene söyledi.','Sınıf başkanı nöbetçi öğretmene söylemiştir'],['Öğrenci konuştu.','Öğrenci konuşmuştur'],['Telefon görüldü.','Telefon görülmüştür'],['Sınav bitti.','Sınav bitmiştir']])assert.equal(formalText(input),output);
});
test('all sentences are converted without altering dates or existing formal endings',()=>{
 assert.equal(formalText('12.10.2026 tarihinde cam kırıldı. Nöbetçi öğretmene bilgi verildi.'),'12.10.2026 tarihinde cam kırılmıştır. Nöbetçi öğretmene bilgi verilmiştir');
 assert.equal(formalText('Hasar vardır.'),'Hasar vardır');assert.equal(formalText('Kapı açık.'),'Kapı açıktır');assert.equal(formalText('Eksik yok.'),'Eksik yoktur');
 assert.equal(formalText('cam kırılması'),'cam kırılmıştır');
});
