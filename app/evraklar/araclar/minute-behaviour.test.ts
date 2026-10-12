import {test} from 'node:test';
import assert from 'node:assert/strict';
import {minuteBody} from './ready-texts';
test('real behaviour example joins students and nominal event without competing time or leaked prompts',()=>{
 const text=minuteBody('Öğrenciler arası olay','2026-10-12',{templateId:'davranis',detail0:'Ders sırasında',detail1:'Görevli öğretmenin bildirimi; kaynak ayrıca yazılacak',time:'12:50',place:'1. kat koridoru teneffüs esnasında',involved:'AHMET YILMAZ · 5/A · okul no 85\nALİ DEMİR · 5/A · okul no 86\nMEHMET KAYA · 5/A · okul no 87',facts:'adı verilen öğrencilerin birbirlerine bağırarak küfür etmesi'});
 assert.match(text,/1\. kat koridorunda teneffüs esnasında/);
 assert.match(text,/5\/A sınıfından 85 okul numaralı Ahmet Yılmaz, 86 okul numaralı Ali Demir ve 87 okul numaralı Mehmet Kaya adlı öğrenciler birbirlerine bağırarak küfür etmişlerdir\./);
 assert.doesNotMatch(text,/Ders sırasında|kaynak ayrıca|yazılacak|ile ilgili olarak|etmesi|yerinde|alanında/);
});
