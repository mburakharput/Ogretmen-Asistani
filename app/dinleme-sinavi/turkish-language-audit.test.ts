import assert from "node:assert/strict";
import test from "node:test";
import {applyTurkishSuggestion,auditTurkish} from "./turkish-language-audit";

test("yazım önerisi metni öğretmen onayı olmadan değiştirmez",()=>{
  const source="Bir çok öğrenci herşey hakkında konuştu.";
  const results=auditTurkish(source);
  assert.equal(source,"Bir çok öğrenci herşey hakkında konuştu.");
  assert.ok(results.some(r=>r.suggestion==="birçok"));
  assert.ok(results.some(r=>r.suggestion==="her şey"));
  const first=results.find(r=>r.suggestion==="birçok");
  assert.ok(first);
  assert.equal(applyTurkishSuggestion(source,first),"birçok öğrenci herşey hakkında konuştu.");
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
  const first=auditTurkish(text).find(f=>f.suggestion==="birkaç");
  assert.ok(first);
  const updated=applyTurkishSuggestion(text,first);
  assert.equal(updated,"birkaç öğrenci yada öğretmen.");
  assert.ok(auditTurkish(updated).some(f=>f.suggestion==="ya da"));
});
