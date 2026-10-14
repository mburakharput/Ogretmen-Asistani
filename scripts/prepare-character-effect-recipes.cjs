const fs=require('node:fs'),path=require('node:path');
const bank=require('../app/sinavlar/prepared-reading-text-data.json');
const definitions=[
 ['maarif-local-literature-v2-N001',[
  ['güvercin','güvercinin','karıncayı','Karınca','Yaprağı karıncanın yakınına bırakması','Karıncanın yaprağa çıkarak güvenle kıyıya ulaşması',['Ağaçtan kopardığı yaprağı karıncanın yakınına bıraktı.','Karınca yaprağın üzerine çıktı ve suyun üzerinde ilerleyerek güvenle kıyıya ulaştı.']],
  ['karınca','karıncanın','güvercini','Güvercin','Avcının ayağını sokması','Avcının düşürdüğü dallardan çıkan sesle uyarılan güvercinin uçup kurtulması',['Avcının ne yapmak istediğini fark eden karınca, adamın ayağını soktu.','Adam acıyla tuzak için kullandığı dalları elinden düşürdü.','Çıkan gürültü güvercini uyardı; güvercin kanatlarını açarak uçup gitti.']]
 ]],
 ['maarif-local-literature-v2-N002',[
  ['küçük yardımcılar','küçük yardımcıların','ayakkabıcıyı','Ayakkabıcı','Kesilmiş derileri dikerek ayakkabıları tamamlamaları','Ayakkabıcının işlerinin düzelmesi',['Bu yardım sürdükçe işleri düzeldi.','Gece yarısı gelen iki küçük yardımcı, kesilmiş derileri ustalıkla dikerek ayakkabıları tamamladı.']]
 ]],
 ['prepared-fable-scorpion-frog-v1',[
  ['akrep','akrebin','kurbağayı','Kurbağa','Kurbağayı sokması','Kurbağanın gücünün azalması ve artık yüzememesi',['Akrep onu sokmuş.','Zehir vücuduna yayılırken kurbağanın gücü azalmış.','Kurbağa artık yüzemiyormuş.']]
 ]]
];
const recipes=definitions.map(([id,rows])=>{const source=bank.find(t=>t.id===id);return {textId:id,sourceText:source.text,connections:rows.map(([actor,actorPossessive,affectedAccusative,affected,action,effect,evidence])=>({actor,actorPossessive,affectedAccusative,affected,action,effect,evidence}))};});
fs.writeFileSync(path.join(__dirname,'../app/sinavlar/character-effect-recipes.json'),JSON.stringify({version:'character-effect-recipes-v1',teacherApproved:false,recipes},null,2)+'\n');
console.log('Üç kaynak sürümü, dört bağımsız bağlantı kaydedildi. Öğretmen onayı verilmedi.');
