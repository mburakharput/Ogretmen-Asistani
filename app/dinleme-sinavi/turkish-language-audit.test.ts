import assert from "node:assert/strict";
import test from "node:test";
import {applyTurkishSuggestion,auditTurkish} from "./turkish-language-audit";

test("yazım önerisi metni öğretmen onayı olmadan değiştirmez",()=>{
  const source="Bir çok öğrenci herşey hakkında konuştu.";
  const results=auditTurkish(source);
  assert.equal(source,"Bir çok öğrenci herşey hakkında konuştu.");
  assert.ok(results.some(r=>r.suggestion==="Birçok"));
  assert.ok(results.some(r=>r.suggestion==="her şey"));
  const first=results.find(r=>r.suggestion==="Birçok");
  assert.ok(first);
  assert.equal(applyTurkishSuggestion(source,first),"Birçok öğrenci herşey hakkında konuştu.");
});

test("aynı konumdaki eski öneri sonradan değişmiş metne uygulanmaz",()=>{
  const original="Bir çok öğrenci.";
  const finding=auditTurkish(original)[0];
  assert.equal(applyTurkishSuggestion("Bir öğrenci.",finding),null);
});

test("üslup gözlemi metni otomatik değiştiremez",()=>{
  const text="Bu bağlamda söz konusu olay anlatılıyor.";
  const findings=auditTurkish(text);
  assert.equal(findings.length,2);
  assert.ok(findings.every(item=>item.category==="uslup" && item.suggestion===undefined));
  assert.equal(applyTurkishSuggestion(text,findings[0]),null);
});

test("kısa ve boş sorular özel puan üretmez",()=>{
  assert.deepEqual(auditTurkish(""),[]);
  assert.deepEqual(auditTurkish("Olay nerede geçiyor?"),[]);
});

test("farklı öneriler kendi metin aralığını değiştirir",()=>{
  const text="Bir kaç öğrenci yada öğretmen.";
  const first=auditTurkish(text).find(f=>f.suggestion==="Birkaç");
  assert.ok(first);
  const updated=applyTurkishSuggestion(text,first);
  assert.equal(updated,"Birkaç öğrenci yada öğretmen.");
  assert.ok(auditTurkish(updated).some(f=>f.suggestion==="ya da"));
});

test("Türkçe harflerle biten yanlış yazımları ve büyük harfli örnekleri bulur",()=>{
  const samples=[
    ["Bir kaç kişi geldi.","Birkaç"],
    ["HERŞEY hazır.","HER ŞEY"],
    ["Hiçbirşey unutulmadı.","Hiçbir şey"],
    ["Yanısıra birkaç kişi vardı.","Yanı sıra"],
  ];
  for(const [source,expected] of samples){
    assert.ok(auditTurkish(source).some(item=>item.suggestion===expected),source);
  }
});

test("daha uzun bir sözcüğün içindeki kalıbı yanlışlıkla işaretlemez",()=>{
  assert.deepEqual(auditTurkish("yalnızadayız ve konuştuk"),[]);
  assert.deepEqual(auditTurkish("Yadaköy"),[]);
});

test("öneri cümlenin diğer bölümünü veya cevabı değiştirmez",()=>{
  const original="Bir kaç kişi 1878 yılında Adana'ya gitti.";
  const hit=auditTurkish(original).find(item=>item.suggestion==="Birkaç");
  assert.ok(hit);
  assert.equal(applyTurkishSuggestion(original,hit),"Birkaç kişi 1878 yılında Adana'ya gitti.");
});


test("açıkça yanlış yazılan sık sözcükleri bulur, otomatik değiştirmez",()=>{
 const source="Herkez yalnış yaptı ama yanlız değildi. Şuan birşey yazdı, malesef şöför görmedi.";
 const fixes=["Herkes","yanlış","yalnız","Şu an","bir şey","maalesef","şoför"];
 const findings=auditTurkish(source);
 for(const expected of fixes)assert.ok(findings.some(f=>f.suggestion===expected),expected);
 assert.equal(source,"Herkez yalnış yaptı ama yanlız değildi. Şuan birşey yazdı, malesef şöför görmedi.");
});
