const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'../app/sinavlar/fable-language-revisions.json');
const data=JSON.parse(fs.readFileSync(file,'utf8'));
const changes={
 'maarif-local-text-v1-O001':[
  ['Bir fare, uyuyan aslanın yüzünden geçiverdi.','Bir gün küçük bir fare, uyuyan aslanın yüzünden geçivermiş.'],
  ['pençesine aldı.','pençesine almış.'],['korkudan titriyordu:','korkudan titriyormuş:'],['bu söze güldü.','bu söze gülmüş.'],['yardım edebilirdi?','yardım edebilirmiş?'],['fareyi bıraktı.','fareyi bırakmış.'],['Aradan günler geçti.','Aradan günler geçmiş.'],['iplerle bağladı.','iplerle bağlamış.'],['Aslan çırpındı, kükredi; ipleri koparamadı.','Aslan çırpınmış, kükremiş; ipleri koparamamış.'],['koşup geldi.','koşup gelmiş.'],['kemirmeye başladı.','kemirmeye başlamış.'],['birer birer koptu.','birer birer kopmuş.'],['ayağa kalktı.','ayağa kalkmış.'],['fareye baktı; bu kez ona gülmedi.','fareye bakmış; bu kez ona gülmemiş.']
 ],
 'maarif-local-text-v1-O002':[
  ['Karga çok susamıştı.','Günün birinde bir karga çok susamış.'],['kenarına kondu.','kenarına konmuş.'],['su vardı.','su varmış.'],['Gagasını uzattı, eğildi; ama suya yetişemedi.','Gagasını uzatmış, eğilmiş; ama suya yetişememiş.'],['içemiyordu.','içemiyormuş.'],['taşları fark etti.','taşları fark etmiş.'],['içine bıraktı.','içine bırakmış.'],['azıcık yükseldi.','azıcık yükselmiş.'],['Bir taş daha attı,','Bir taş daha atmış,'],['devam etti.','devam etmiş.'],['suya değdi.','suya değmiş.'],['yudum içti.','yudum içmiş.'],['uçup gitti.','uçup gitmiş.']
 ],
 'maarif-local-text-v1-O003':[
  ['Rüzgâr ile Güneş tartışıp duruyordu.','Bir zamanlar Rüzgâr ile Güneş tartışıp dururmuş.'],['söylüyordu.','söylüyormuş.'],['bir yolcu geçti.','bir yolcu geçmiş.'],['dediler.','demişler.'],['Rüzgâr başladı.','Rüzgâr başlamış.'],['Öyle sert esti ki','Öyle sert esmiş ki'],['sımsıkı sarıldı.','sımsıkı sarılmış.'],['hızlandı; yolcu giysisini bırakmadı.','hızlanmış; yolcu giysisini bırakmamış.'],['Rüzgâr yoruldu.','Rüzgâr yorulmuş.'],['ısıtmaya başladı.','ısıtmaya başlamış.'],['pelerinini gevşetti.','pelerinini gevşetmiş.'],['onu çıkardı.','onu çıkarmış.'],['dönüp gülümsedi.','dönüp gülümsemiş.']
 ],
 'maarif-local-text-v1-O004':[
  ['Tilki bir akşam Turna’yı yemeğe çağırdı.','Günün birinde Tilki, Turna’yı akşam yemeğine çağırmış.'],['tabağa koydu.','tabağa koymuş.'],['içiyordu.','içiyormuş.'],['tabağa uzattı, ama çorbayı alamadı.','tabağa uzatmış, ama çorbayı alamamış.'],['gülüp durdu.','gülüp durmuş.'],['aç kalktı.','aç kalkmış.'],['Tilki’yi çağırdı.','Tilki’yi çağırmış.'],['içindeydi.','içindeymiş.'],['rahatça yedi.','rahatça yemiş.'],['sokmaya çalıştı.','sokmaya çalışmış.'],['Bir o yana döndü, bir bu yana; başı sığmadı.','Bir o yana dönmüş, bir bu yana; başı sığmamış.'],['geliyordu, ama bir lokma bile yiyemedi.','geliyormuş, ama bir lokma bile yiyememiş.']
 ],
 'maarif-local-text-v1-O007':[
  ['Tavşan, Kaplumbağa’nın yavaş yürüyüşüne gülüyordu.','Bir zamanlar bir tavşan, Kaplumbağa’nın yavaş yürüyüşüne gülüp dururmuş.'],['dayanamayıp seslendi:','dayanamayıp seslenmiş:'],['kabul etti.','kabul etmiş.'],['yerini gösterdi; yarış başladı.','yerini göstermiş; yarış başlamış.'],['öne geçti.','öne geçmiş.'],['Arkasına baktı; Kaplumbağa çok uzaktaydı.','Arkasına bakmış; Kaplumbağa çok uzaktaymış.'],['kenarına uzandı.','kenarına uzanmış.'],['adımlarla yürüdü.','adımlarla yürümüş.'],['durmadan ilerledi.','durmadan ilerlemiş.'],['yerinden fırladı.','yerinden fırlamış.'],['bitişe koştu.','bitişe koşmuş.'],['Kaplumbağa oradaydı; yarışı çoktan bitirmişti.','Kaplumbağa oradaymış; yarışı çoktan bitirmiş.']
 ],
 'maarif-local-text-v1-O008':[
  ['Rüzgâr öyle sert esmişti ki koca meşe kökünden sökülüp dereye devrildi.','Bir gün rüzgâr öyle sert esmiş ki koca meşe kökünden sökülüp dereye devrilmiş.'],['sazlara baktı.','sazlara bakmış.'],['hâlâ ayaktaydı.','hâlâ ayaktaymış.'],['diye sordu.','diye sormuş.'],['cevap verdi:','cevap vermiş:'],['bakmayı sürdürdü.','bakmayı sürdürmüş.'],['bir yana yatıyor, sonra yeniden doğruluyordu.','bir yana yatıyor, sonra yeniden doğruluyormuş.']
 ],
 'maarif-local-literature-v2-N001':[
  ['Bir karınca su içmek için ırmağın kıyısına indi.','Bir gün bir karınca, su içmek için ırmağın kıyısına inmiş.'],['çırpınmaya başladı.','çırpınmaya başlamış.'],['onu gördü.','onu görmüş.'],['yanına bıraktı.','yanına bırakmış.'],['yaprağa tırmandı.','yaprağa tırmanmış.'],['Yaprak suyun üzerinde ilerledi; karınca da kıyıya çıkıp kurtuldu.','Yaprak suyun üzerinde ilerlemiş; karınca da kıyıya çıkıp kurtulmuş.'],['bir avcı geldi.','bir avcı gelmiş.'],['tuzak hazırlıyordu.','tuzak hazırlıyormuş.'],['ayağını soktu.','ayağını sokmuş.'],['dalları düşürdü.','dalları düşürmüş.'],['açıp uçtu.','açıp uçmuş.'],['tuzağı boş kaldı.','tuzağı boş kalmış.']
 ],
 'prepared-fable-scorpion-frog-v1':[['Akrep, ırmağın kıyısında karşıya geçmenin yolunu arıyormuş.','Günün birinde bir akrep, ırmağın kıyısında karşıya geçmenin yolunu arıyormuş.']]
};
for(const [id,pairs] of Object.entries(changes)){
 const item=data[id];if(item.note.includes('Geleneksel giriş ve duyulan geçmiş'))continue;
 for(const [from,to] of pairs){if(!item.text.includes(from))throw Error(id+': ifade bulunamadı: '+from);item.text=item.text.replaceAll(from,to);}
 item.note+=' Geleneksel giriş ve duyulan geçmiş anlatımı uygulandı; karakterlerin konuşmaları korundu.';
}
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');console.log('Sekiz fablın giriş ve anlatıcı zamanı düzenlendi.');
