import assert from "node:assert/strict";
import {test} from "node:test";
import {fileCategory} from "./account-files";
test("uploaded files retain their originating section regardless of file name",()=>{
 assert.equal(fileCategory("tarama.jpg","owner/exam/file.jpg"),"exam");
 assert.equal(fileCategory("sınav.pdf","owner/plan/file.pdf"),"plan");
 assert.equal(fileCategory("cevaplar.docx","owner/reading/file.docx"),"reading");
});
test("legacy plans and petitions are not mixed into exam files",()=>{
 assert.equal(fileCategory("5-sınıf-türkçe-yıllık-plan.docx"),"plan");
 assert.equal(fileCategory("Sınav uygulama tutanağı.pdf"),"document");
 assert.equal(fileCategory("5. sınıf Türkçe 1. yazılı cevap anahtarı.pdf"),"exam");
 assert.equal(fileCategory("Kitap değerlendirme.pdf"),"reading");
 assert.equal(fileCategory("tarama.jpg"),"document");
});
