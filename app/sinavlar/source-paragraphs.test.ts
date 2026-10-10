import {test} from "node:test";
import assert from "node:assert/strict";
import {cleanSourceParagraphs,selectedSourceParagraphs} from "./source-paragraphs";
const paragraph="Bitkiler, köklerindeki kılcal emici tüylerle suyu ve suda çözünmüş halde bulunan mineralleri emer. Emilen su ve mineraller basınç farkı sonucunda bitkinin tüm organlarına ulaşır.";
test("article body preserves explanation and excludes experiment and taxonomy",()=>{
 assert.deepEqual(cleanSourceParagraphs(["Deney Kutusu köşesinin bu etkinliğinde bitkilerde suyun nasıl taşındığını gözlemliyoruz.","Bilmekte fayda var!",paragraph,"Nelere ihtiyacımız var?","1 adet çiçekli bitki","Ne yapıyoruz?","Bardaklarımıza yeterli miktarda su koyduktan sonra gıda boyalarıyla suları renklendirelim ve deneyin sonuçlarını bekleyelim.","Konu Deney Etkinlikleri Fizik Biyoloji"]),[paragraph]);
});
test("selection cannot invent, substitute outcomes or reorder source paragraphs",()=>{
 const selection={index:0,outcome:"T.O.5.6",evidence:"Bitkiler, köklerindeki",reason:"Açık bilgi içeriyor"};
 assert.equal(selectedSourceParagraphs({selections:[selection]},[paragraph],["T.O.5.6"]).text,paragraph);
 assert.throws(()=>selectedSourceParagraphs({selections:[{...selection,evidence:"Metinde olmayan bir cümle"}]},[paragraph],["T.O.5.6"]));
 assert.throws(()=>selectedSourceParagraphs({selections:[{...selection,outcome:"T.D.5.1"}]},[paragraph],["T.O.5.6"]));
 assert.equal(selectedSourceParagraphs({selections:[]},[paragraph],["T.O.5.6"]).text,"");
});
