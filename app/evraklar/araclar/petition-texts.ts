import type {ReadyText} from './ready-texts';
const sentence=(s:string)=>{const value=s.trim().replace(/[.!?]+$/u,'');return value?value[0].toLocaleUpperCase('tr-TR')+value.slice(1)+'.':'';};
const day=(s:string)=>/^(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar)$/iu.test(s)?s.toLocaleLowerCase('tr-TR'):s;
function dateSpanPhrase(raw:string,mode:'between'|'for'|'cover'='between'){
 const s=raw.trim().replace(/[.!?]+$/u,'');
 if(!s)return '';
 const isNaturalDay=/^(bugün|yarın|bu hafta|önümüzdeki|gelecek|geçen|yarıyıl|yaz tatili|1\. dönem|2\. dönem)/iu.test(s);
 const hasDuration=/(gün|günü|günleri|hafta|ay|yıl|süre|süreyle|boyunca|dönem|döneminde|arası|arasında|itibaren)$/iu.test(s);
 if(mode==='cover'){
  if(/^bugün$/iu.test(s))return 'bugünü kapsayan';
  if(/^yarın$/iu.test(s))return 'yarını kapsayan';
  if(/^bugün ve yarın$/iu.test(s))return 'bugün ve yarını kapsayan';
  if(/(dönemi|süresi|hafta|tarihleri)$/iu.test(s))return `${s} dönemini kapsayan`;
  return `${s} tarih aralığını kapsayan`;
 }
 if(mode==='for'){
  if(isNaturalDay||hasDuration)return `${s} için`;
  return `${s} tarihleri için`;
 }
 if(/^bugün$/iu.test(s)||/^yarın$/iu.test(s))return s;
 if(/(döneminde|süresince|boyunca|süreyle|itibaren|günü|günleri)$/iu.test(s))return s.replace(/Pazartesi/g,'pazartesi').replace(/Salı/g,'salı').replace(/Çarşamba/g,'çarşamba').replace(/Perşembe/g,'perşembe').replace(/Cuma/g,'cuma');
 if(hasDuration)return `${s} boyunca`;
 if(/[-–—]/.test(s))return `${s} tarihleri arasında`;
 return `${s} tarihinde`;
}
function fromDatePhrase(raw:string){
 const s=raw.trim().replace(/[.!?]+$/u,'');
 if(/^bugün$/iu.test(s))return 'bugünden itibaren';
 if(/(itibaren|sonra|bitişinde)$/iu.test(s))return s;
 return `${s} tarihinden itibaren`;
}
function reasonLink(reason:string,request:string){
 const s=reason.trim().replace(/[.!?]+$/u,'');
 if(/^ailevi (sebep|neden)ler(den)?$/iu.test(s))return `Ailevi sebeplerden dolayı ${request}`;
 if(/(?:gerekiyor|gerekmektedir|katılıyorum|katılmaktayım|bulunuyorum|bulunmaktayım|zorundayım|yaşıyorum|yaşamaktayım|vardır|var|olmaktadır|ediyorum|etmekteyim|istemiyorum|yapıyorum|yapmaktayım)$/iu.test(s))return `${sentence(s)} Bu nedenle ${request}`;
 if(/(?:nedeniyle|sebebiyle|dolayı|için|gereği)$/iu.test(s))return sentence(`${s} ${request}`);
 return sentence(`${s} nedeniyle ${request}`);
}
export const petitionTextIds=['mazeret','yillik','ayliksiz','refakat','dogum','sut','evlilik','vefat','rapor','program','nobet','nobet-muaf','gorev','gorev-degis','sinav','sinav-mazeret','kurs','seminer','lisansustu','kulup','gezi','materyal','onarim','hizmet','bordro','ozluk','ekders','bilgi','itiraz','aciklama','durum','sevk','engel','dogum-ayliksiz','yer-degis','es-durumu','norm','cekilme','emeklilik','terfi','hizmet-birlestirme','askerlik','intibak','aile-yardimi','odeme-iade','banka','zimmet','serbest'] as const;
export function naturalPetitionBody(t:ReadyText,v:Record<string,string>):string{
 const value=(i:number)=>v['detail'+i]?.trim().replace(/[.!?]+$/u,'')||`[${t.fields.find(f=>f.key==='detail'+i)?.label.toLocaleLowerCase('tr-TR')||'bilgi'}]`;
 const a=value(0),b=value(1),c=value(2);
 const opening=`${v.school||'[okul adı]'} bünyesinde ${v.role?.trim()||'Türkçe Öğretmeni'} olarak görev yapmaktayım.`;
 let content:string[];
 switch(t.id){
 case 'mazeret':content=[reasonLink(b,`${dateSpanPhrase(a,'between')} mazeret izni verilmesini talep ediyorum.`)];break;
 case 'yillik':content=[`${dateSpanPhrase(a,'between')} yıllık izin kullanmak istiyorum.`,`${sentence(b)} İzin talebimin değerlendirilmesini talep ediyorum.`];break;
 case 'ayliksiz':content=[reasonLink(b,`${a} için aylıksız izin talebimin değerlendirilmesini istiyorum.`)];break;
 case 'refakat':content=[`${sentence(a)} Bu kapsamda ${dateSpanPhrase(b,'for')} refakat izni talebimin ${c} belgesi doğrultusunda değerlendirilmesini istiyorum.`];break;
 case 'dogum':content=[`Doğum ve bakım nedeniyle ${a} talebinde bulunuyorum. ${b} için başvurumun değerlendirilmesini istiyorum.`,sentence(c)];break;
 case 'sut':content=[`${fromDatePhrase(b)} süt iznimi ${a} saatlerinde kullanmak istiyorum. Görev düzenimin bu talebim doğrultusunda değerlendirilmesini talep ediyorum.`,sentence(c)];break;
 case 'evlilik':content=[`Evlilik tarihim ${a} olarak belirlenmiştir. Bu nedenle ${dateSpanPhrase(b,'between')} evlilik nedeniyle izin verilmesini talep ediyorum.`];break;
 case 'vefat':content=[`${sentence(a)} Yakınımın vefatı nedeniyle ${dateSpanPhrase(b,'between')} izin verilmesini talep ediyorum.`];break;
 case 'rapor':content=[`${dateSpanPhrase(a,'cover')} ve ${b} bilgilerini taşıyan sağlık raporumu sunuyorum. Raporun izin ve devam kayıtlarıma işlenmesini talep ediyorum.`];break;
 case 'program':content=[reasonLink(b,`ders programımda ${a} düzenlemesinin yapılmasını talep ediyorum.`)];break;
 case 'nobet':content=[reasonLink(b,`nöbet günümün ${day(c)} olarak değiştirilmesini talep ediyorum.`)];break;
 case 'nobet-muaf':content=[reasonLink(b,`nöbet görevime ilişkin ${a} talebimin değerlendirilmesini istiyorum.`)];break;
 case 'gorev':content=[`${a} görevinde ${b} için görevlendirilmek istiyorum. Başvurumun değerlendirilmesini talep ediyorum.`,sentence(c)];break;
 case 'gorev-degis':content=[`${a} kapsamında görevlendirilmiş bulunmaktayım.`,`${sentence(b)} Bu doğrultuda görevlendirmemin yeniden düzenlenmesini talep ediyorum.`];break;
 case 'sinav':content=[`${a} sınavında ${b} için görev almak istiyorum. Başvurumun değerlendirilmesini talep ediyorum.`];break;
 case 'sinav-mazeret':content=[/görev/iu.test(a)?sentence(`Tarafıma ${a} verilmiştir`):sentence(`${a} kapsamında sınav görevim bulunmaktadır`),reasonLink(b,'görevlendirmemin yeniden değerlendirilmesini talep ediyorum.')];break;
 case 'kurs':content=[`${a} çalışmasını ${b} takviminde, ${c} grubuna yönelik yürütmek istiyorum. Bu çalışma için görevlendirme talebimin değerlendirilmesini istiyorum.`];break;
 case 'seminer':content=[`${a} eğitimine ${b} bilgileri doğrultusunda katılmak istiyorum. Katılımım için gerekli izin ve görevlendirme işlemlerinin değerlendirilmesini talep ediyorum.`,sentence(c)];break;
 case 'lisansustu':content=[`${a} kapsamında lisansüstü öğrenimime devam etmekteyim. ${sentence(b)} Öğrenimime devam edebilmem için ders programımın bu doğrultuda düzenlenmesini talep ediyorum.`];break;
 case 'kulup':content=[`${a} görevini yürütmekteyim.`,`${sentence(b)} Bu doğrultuda kulüp veya komisyon görevimin yeniden değerlendirilmesini talep ediyorum.`];break;
 case 'gezi':content=[`${a} bilgileri doğrultusunda bir gezi veya etkinlik düzenlemek istiyorum. Katılımcılar ve etkinliğin amacı ${b} olarak belirlenmiştir. Etkinliğin gerçekleştirilmesi için gerekli onay işlemlerinin yapılmasını talep ediyorum.`];break;
 case 'materyal':content=[`${b} amacıyla kullanılmak üzere ${a} araç ve gereçlerine ihtiyaç duyulmaktadır. Bu ihtiyacın karşılanmasını talep ediyorum.`];break;
 case 'onarim':content=[`${sentence(a)} Bu duruma ilişkin tespit ve açıklamalarım şöyledir: ${b}. Gerekli bakım veya onarım işlemlerinin yapılmasını talep ediyorum.`];break;
 case 'hizmet':content=[`${b} amacıyla kullanılmak üzere ${a} belgesine ihtiyaç duymaktayım. İlgili belgenin düzenlenerek tarafıma verilmesini talep ediyorum.`];break;
 case 'bordro':content=[`${b} amacıyla kullanılmak üzere ${a} bilgilerini içeren bordro veya gelir belgesinin düzenlenerek tarafıma verilmesini talep ediyorum.`];break;
 case 'ozluk':content=[`${b} amacıyla kullanılmak üzere özlük dosyamda bulunan ${a} belgesinin bir örneğinin tarafıma verilmesini talep ediyorum.`];break;
 case 'ekders':content=[`${a} ödemesine ilişkin ${b} hususunda inceleme yapılmasına ihtiyaç duymaktayım. Ücret hesabının kontrol edilmesini, varsa hatanın düzeltilmesini ve sonucun tarafıma bildirilmesini talep ediyorum.`];break;
 case 'bilgi':content=[`${a} hakkında bilgi veya belge talep ediyorum. Başvuruma ilişkin açıklamamı aşağıda sunuyorum.`,sentence(b)];break;
 case 'itiraz':content=[`${a} işlemine ilişkin itirazımı sunuyorum.`,`${sentence(b)} İşlemin bu gerekçeler doğrultusunda yeniden incelenmesini ve sonucun tarafıma bildirilmesini talep ediyorum.`];break;
 case 'aciklama':content=[`${a} yazısında belirtilen konuya ilişkin açıklamalarımı sunuyorum.`,sentence(b),'Açıklamalarımın ilgili işlem kapsamında değerlendirilmesini talep ediyorum.'];break;
 case 'durum':content=[sentence(a),`${sentence(b)} Başvurumun bu bilgiler doğrultusunda değerlendirilmesini talep ediyorum.`];break;
 case 'sevk':content=[`${a} birimine sağlık başvurusunda bulunmak istiyorum.`,`${sentence(b)} Başvurumla ilgili gerekli işlemlerin değerlendirilmesini talep ediyorum.`];break;
 case 'engel':content=[`${a} bilgilerini taşıyan belgemin görevime ilişkin işlemlerde dikkate alınmasını istiyorum. Bu doğrultuda ${b} işleminin değerlendirilmesini talep ediyorum.`];break;
 case 'dogum-ayliksiz':content=[`Doğum sonrası ${a} için aylıksız izin kullanmak istiyorum. Başvurumun aşağıdaki açıklamalar ve belge bilgileri doğrultusunda değerlendirilmesini talep ediyorum.`,sentence(b)];break;
 case 'yer-degis':content=[`${sentence(a)} Görev yeri değişikliği başvurumun ${b} gerekçesi doğrultusunda değerlendirilmesini talep ediyorum.`];break;
 case 'es-durumu':content=[`Eşim ${a} bilgileri doğrultusunda görev yapmaktadır.`,`${sentence(b)} Aile birliğimizin sağlanması amacıyla başvurumun değerlendirilmesini talep ediyorum.`];break;
 case 'norm':content=[`${a} norm kadro işleminin ${b} gerekçesiyle yeniden incelenmesini ve sonucunun tarafıma bildirilmesini talep ediyorum.`];break;
 case 'cekilme':content=[`${a} tarihi itibarıyla görevden çekilmek istiyorum. Başvurumun değerlendirilerek gerekli işlemlerin yapılmasını talep ediyorum.`,sentence(b)];break;
 case 'emeklilik':content=[`${a} tarihi itibarıyla emeklilik talebinde bulunuyorum. Hizmet ve belge bilgilerim ${b} şeklindedir. Emeklilik başvurumun hizmet kayıtlarım üzerinden değerlendirilmesini talep ediyorum.`];break;
 case 'terfi':content=[`${a} derece veya kademe işlemime ilişkin ${b} bilgilerinin dikkate alınarak kayıtlarımın incelenmesini ve gerekli düzeltmelerin yapılmasını talep ediyorum.`];break;
 case 'hizmet-birlestirme':content=[`${a} kapsamında geçen hizmetlerimin birleştirilerek hizmet kayıtlarımda değerlendirilmesini talep ediyorum. Önceki hizmetlerime ilişkin belge bilgileri ${b} şeklindedir.`];break;
 case 'askerlik':content=[`Askerlik hizmetime ilişkin tarih ve belge bilgileri ${a} şeklindedir. Bu bilgiler doğrultusunda ${b} işleminin değerlendirilmesini talep ediyorum.`];break;
 case 'intibak':content=[`${a} bilgileri doğrultusunda öğrenim durumum değişmiştir. ${b} belgesi esas alınarak öğrenim bilgilerimin güncellenmesini ve intibak işlemlerimin değerlendirilmesini talep ediyorum.`];break;
 case 'aile-yardimi':content=[`${a} nedeniyle aile durumuma ilişkin bilgilerim değişmiştir. ${b} bilgileri doğrultusunda aile yardımı kayıtlarımın güncellenmesini talep ediyorum.`];break;
 case 'odeme-iade':content=[`${a} ödemesine ilişkin başvuruda bulunuyorum.`,`${sentence(b)} Ödeme hesabının incelenmesini ve başvurumun sonucunun tarafıma bildirilmesini talep ediyorum.`];break;
 case 'banka':content=[`${a} döneminden itibaren ödemelerimde kullanılacak banka hesabımın değiştirilmesini talep ediyorum. Yeni hesabıma ilişkin belge bilgileri ${b} şeklindedir.`];break;
 case 'zimmet':content=[`${a} demirbaşına ilişkin durumu bilgilerinize sunuyorum.`,`${sentence(b)} Demirbaş ve zimmet kayıtlarının bu doğrultuda incelenmesini talep ediyorum.`];break;
 case 'serbest':content=[sentence(a),sentence(b)];break;
 default:throw Error('Dilekçe türü için metin kalıbı tanımlanmamış.');
 }
 const first=t.id==='nobet'?`${opening} Okulumuzda nöbet görevimi her hafta ${day(a)} günleri yerine getirmekteyim.`:opening;
 const cap=(p:string)=>{const t=p.trim();return t?t[0].toLocaleUpperCase('tr-TR')+t.slice(1):'';};
 // Resmî dilekçe standardı: ilk paragraf giriş + talep (satır başı girintili), son paragraf "Gereğini arz ederim." (satır başı girintili).
 const mainParagraph=[first,...content,v.involved?.trim()?`Başvuru kapsamında ilgili kişiler ${v.involved.trim().replace(/\n/g,'; ')} olarak belirtilmiştir.`:''].filter(Boolean).map(cap).join(' ');
 return [mainParagraph,'Gereğini arz ederim.'].join('\n\n');
}
