import {test} from 'node:test';
import assert from 'node:assert/strict';
import {studentName,studentReference} from './document-student';
test('student names use Turkish initials and school number precedes the name',()=>{
 assert.equal(studentName('HÜSEYİN ÇOLAK'),'Hüseyin Çolak');
 assert.equal(studentName('İSMAİL IŞIK'),'İsmail Işık');
 assert.equal(studentReference('AHMET BİLMEMNEY','85'),'85 okul numaralı Ahmet Bilmemney adlı öğrenci');
 assert.equal(studentReference('AHMET BİLMEMNEY','85','6/B'),'6/B sınıfından 85 okul numaralı Ahmet Bilmemney adlı öğrenci');
});
