import type {ReadyText} from './ready-texts';
const sentence=(s:string)=>{const value=s.trim().replace(/[.!?]+$/u,'');return value?value[0].toLocaleUpperCase('tr-TR')+value.slice(1)+'.':'';};
const day=(s:string)=>/^(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar)$/iu.test(s)?s.toLocaleLowerCase('tr-TR'):s;
const lowerStart=(s:string)=>{
 const t=s.trim();
 if(!t)return '';
 // Preserve known acronyms, identifiers and Turkish proper nouns at the start of inserted phrases.
 if(/^(Türkçe|İngilizce|Matematik|Fen|Sosyal|Din|LGS|MEB|SGK|KBB|DYK|IBAN|MEM|Maarif|Millî|Türkiye|A4|e-Devlet|e-Rapor)/u.test(t))return t;
 if(/^[A-ZÇĞİÖŞÜ]{2,}\b/u.test(t)||/^[A-ZÇĞİÖŞÜ][\p{L}]*-/u.test(t))return t;
 return t[0].toLocaleLowerCase('tr-TR')+t.slice(1);
};
const withSuffixOnce=(raw:string,re:RegExp,suffix:string)=>{
 const s=raw.trim().replace(/[.!?]+$/u,'');
 if(!s)return '';
 return re.test(s)?s:`${s} ${suffix}`;
};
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
  if(/(süreyle|boyunca|süresince)$/iu.test(s))return s;
  if(isNaturalDay||hasDuration)return `${s} için`;
  return `${s} tarihleri için`;
 }
 if(/^bugün$/iu.test(s)||/^yarın$/iu.test(s))return s;
 if(/(döneminde|süresince|boyunca|süreyle|itibaren|günü|günleri)$/iu.test(s))return s.replace(/Pazartesi/g,'pazartesi').replace(/Salı/g,'salı').replace(/Çarşamba/g,'çarşamba').replace(/Perşembe/g,'perşembe').replace(/Cuma/g,'cuma');
 if(hasDuration)return `${s} boyunca`;
 if(/tarihler$/iu.test(s))return `${s}de`;
 if(/[-–—]/.test(s))return `${s} tarihleri arasında`;
 return `${s} tarihinde`;
}
function fromDatePhrase(raw:string){
 const s=raw.trim().replace(/[.!?]+$/u,'');
 if(/^bugün$/iu.test(s))return 'bugünden itibaren';
 if(/(itibaren|sonra|bitişinde)$/iu.test(s))return s;
 if(/tarih$/iu.test(s))return `${s} itibarıyla`;
 return `${s} tarihinden itibaren`;
}
function reasonLink(reason:string,request:string){
 const s=reason.trim().replace(/[.!?]+$/u,'');
 if(/^ailevi (sebep|neden)ler(den)?$/iu.test(s))return `Ailevi sebeplerden dolayı ${request}`;
 if(/(?:gerekiyor|gerekmektedir|katılıyorum|katılmaktayım|bulunuyorum|bulunmaktayım|bulunmaktadır|duyulmaktadır|alınmaktadır|yaşanmaktadır|zorundayım|yaşıyorum|yaşamaktayım|vardır|var|olmaktadır|etmiştir|ediyorum|etmekteyim|istemiyorum|yapıyorum|yapmaktayım)$/iu.test(s))return `${sentence(s)} Bu nedenle ${request}`;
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
 case 'yillik':content=[`${dateSpanPhrase(a,'between')} yıllık izin kullanmak istiyorum.`,sentence(b)];break;
 case 'ayliksiz':content=[reasonLink(b,`${/(süreyle|boyunca|süresince)$/iu.test(a)?a:`${a} için`} aylıksız izin talebimin değerlendirilmesini istiyorum.`)];break;
 case 'refakat':content=[sentence(a),`Bu kapsamda ${dateSpanPhrase(b,'for')} refakat izni talebimin ${withSuffixOnce(c,/belge(si)?$/iu,'belgesi')} doğrultusunda değerlendirilmesini istiyorum.`];break;
 case 'dogum':content=[`Doğum ve bakım nedeniyle ${a} talebinde bulunuyorum. ${sentence(`${b} için başvurumun değerlendirilmesini istiyorum`)}`,sentence(c)];break;
 case 'sut':{
  const timePart=/saatlerinde$/iu.test(a)?a:`${a} saatlerinde`;
  const extra=c&&!/talep ediyorum$/iu.test(c)?sentence(c):'';
  content=[`${fromDatePhrase(b)} süt iznimi ${timePart} kullanmak istiyorum.`,extra||'Ders programımın bu talebim doğrultusunda planlanmasını talep ediyorum.'].filter(Boolean);
  break;
 }
 case 'evlilik':content=[`Evlilik nedeniyle ${/belirlenen|tarih/iu.test(a)?`${lowerStart(a)} kapsamında`:`${lowerStart(a)} tarihinde`} ${dateSpanPhrase(b,'between')} izin verilmesini talep ediyorum.`];break;
 case 'vefat':content=[sentence(a),`Yakınımın vefatı nedeniyle ${dateSpanPhrase(b,'between')} izin verilmesini talep ediyorum.`];break;
 case 'rapor':content=[`${dateSpanPhrase(a,'cover')} ${lowerStart(b)}${/rapor(u)?$/iu.test(b)?'':' sağlık raporu'} belgesini ekte sunuyorum. Raporun izin ve devam kayıtlarıma işlenmesini talep ediyorum.`];break;
 case 'program':content=[reasonLink(b,`ders programımda ${lowerStart(a)}${/(alınması|boşaltılması|dengelenmesi|düzenlenmesi)$/iu.test(a)?'':' düzenlemesinin yapılmasını'} talep ediyorum.`.replace('alınması talep ediyorum.','alınmasını talep ediyorum.').replace('boşaltılması talep ediyorum.','boşaltılmasını talep ediyorum.').replace('dengelenmesi talep ediyorum.','dengelenmesini talep ediyorum.').replace('düzenlenmesi talep ediyorum.','düzenlenmesini talep ediyorum.'))];break;
 case 'nobet':content=[reasonLink(b,`nöbet günümün ${day(c)} olarak değiştirilmesini talep ediyorum.`)];break;
 case 'nobet-muaf':content=[reasonLink(b,`${/nöbet/iu.test(a)?lowerStart(a):`nöbet görevime ilişkin ${lowerStart(a)}`} talebimin değerlendirilmesini istiyorum.`)];break;
 case 'gorev':content=[`${withSuffixOnce(a,/görev(i|inde)?$/iu,'görevinde')} ${/(boyunca|süreyle|süresince)$/iu.test(b)?b:`${b} için`} görevlendirilmek istiyorum.`,sentence(c)];break;
 case 'gorev-degis':content=[`${a} kapsamında görevlendirilmiş bulunmaktayım.`,sentence(b),'Bu doğrultuda görevlendirmemin yeniden düzenlenmesini talep ediyorum.'];break;
 case 'sinav':content=[`${withSuffixOnce(a,/sınavı$/iu,'sınavında')} ${b} için görev almak istiyorum.`];break;
 case 'sinav-mazeret':content=[/görev/iu.test(a)?sentence(`Tarafıma ${a} verilmiştir`):sentence(`${a} kapsamında sınav görevim bulunmaktadır`),reasonLink(b,'görevlendirmemin yeniden değerlendirilmesini talep ediyorum.')];break;
 case 'kurs':content=[`${withSuffixOnce(a,/(kursu|çalışması|atölyesi|egzersizi)$/iu,'çalışmasını').replace(/çalışması çal/iu,'çal')} ${b} takviminde, ${withSuffixOnce(c,/öğrencileri$/iu,'grubuna')} yönelik yürütmek istiyorum. Bu çalışma için görevlendirme talebimin değerlendirilmesini istiyorum.`];break;
 case 'seminer':content=[`${withSuffixOnce(a,/(eğitimi|semineri|atölyesi|kursu)$/iu,'eğitimine')} ${withSuffixOnce(b,/(program|takvim|bilgileri)$/iu,'bilgileri')} kapsamında katılmak istiyorum. Katılımım için gerekli izin ve görevlendirme işlemlerinin değerlendirilmesini talep ediyorum.`,sentence(c)];break;
 case 'lisansustu':content=[`${a} kapsamında lisansüstü öğrenimime devam etmekteyim.`,sentence(b),'Öğrenimime devam edebilmem için ders programımın bu doğrultuda düzenlenmesini talep ediyorum.'];break;
 case 'kulup':content=[`${a} görevini yürütmekteyim.`,sentence(b),'Bu doğrultuda kulüp veya komisyon görevimin yeniden değerlendirilmesini talep ediyorum.'];break;
 case 'gezi':content=[`${a} kapsamında bir etkinlik düzenlemek istiyorum. Katılımcılar ve etkinliğin amacı ${lowerStart(b)} olarak belirlenmiştir. Etkinliğin gerçekleştirilmesi için gerekli onay işlemlerinin yapılmasını talep ediyorum.`];break;
 case 'materyal':content=[`${b} amacıyla kullanılmak üzere ${lowerStart(a)} araç ve gereçlerine ihtiyaç duyulmaktadır. Bu ihtiyacın karşılanmasını talep ediyorum.`];break;
 case 'onarim':content=[sentence(a),`Bu duruma ilişkin tespit ve açıklamalarım şöyledir: ${lowerStart(b)}. Gerekli bakım veya onarım işlemlerinin yapılmasını talep ediyorum.`];break;
 case 'hizmet':content=[`${b} amacıyla kullanılmak üzere ${withSuffixOnce(a,/belge(si|sine)?$/iu,'belgesine')} ihtiyaç duymaktayım. İlgili belgenin düzenlenerek tarafıma verilmesini talep ediyorum.`];break;
 case 'bordro':content=[`${b} amacıyla kullanılmak üzere ${lowerStart(a)} bilgilerini içeren bordro veya gelir belgesinin düzenlenerek tarafıma verilmesini talep ediyorum.`];break;
 case 'ozluk':content=[`${b} amacıyla kullanılmak üzere özlük dosyamda bulunan ${lowerStart(a)}${/belge|kararname/iu.test(a)?'':' belgesinin'} bir örneğinin tarafıma verilmesini talep ediyorum.`];break;
 case 'ekders':content=[`${withSuffixOnce(a,/ödemesi$/iu,'ödemesine')} ilişkin ${lowerStart(b)} hususunda inceleme yapılmasına ihtiyaç duymaktayım. Ücret hesabının kontrol edilmesini, varsa hatanın düzeltilmesini ve sonucun tarafıma bildirilmesini talep ediyorum.`];break;
 case 'bilgi':content=[`${a} hakkında bilgi veya belge talep ediyorum.`,sentence(b)];break;
 case 'itiraz':content=[`${withSuffixOnce(a,/işlem(i|ine)?$/iu,'işlemine')} ilişkin itirazımı sunuyorum.`,sentence(b),'İşlemin bu gerekçeler doğrultusunda yeniden incelenmesini ve sonucun tarafıma bildirilmesini talep ediyorum.'];break;
 case 'aciklama':content=[`${withSuffixOnce(a,/yazı(sı|sında)?$/iu,'yazısında')} belirtilen konuya ilişkin açıklamalarımı sunuyorum.`,sentence(b),'Açıklamalarımın ilgili işlem kapsamında değerlendirilmesini talep ediyorum.'];break;
 case 'durum':content=[sentence(a),`${sentence(b)} Başvurumun bu bilgiler doğrultusunda değerlendirilmesini talep ediyorum.`];break;
 case 'sevk':content=[`${a} birimine sağlık başvurusunda bulunmak istiyorum.`,sentence(b)];break;
 case 'engel':content=[`${lowerStart(a)} belgemin görevime ilişkin işlemlerde dikkate alınmasını istiyorum. Bu doğrultuda ${lowerStart(b)} talep ediyorum.`];break;
 case 'dogum-ayliksiz':content=[`${/doğum/iu.test(a)?a:`Doğum sonrası ${a}`} için aylıksız izin kullanmak istiyorum.`,sentence(b)];break;
 case 'yer-degis':content=[sentence(a),`Görev yeri değişikliği başvurumun ${lowerStart(b)} gerekçesi doğrultusunda değerlendirilmesini talep ediyorum.`];break;
 case 'es-durumu':content=[`Eşim ${lowerStart(a)} görev yapmaktadır.`,sentence(b),'Aile birliğimizin sağlanması amacıyla başvurumun değerlendirilmesini talep ediyorum.'];break;
 case 'norm':content=[`${/norm kadro/iu.test(a)?a:`${a} norm kadro`} işleminin ${lowerStart(b)} gerekçesiyle yeniden incelenmesini ve sonucunun tarafıma bildirilmesini talep ediyorum.`];break;
 case 'cekilme':content=[`${fromDatePhrase(a)} görevden çekilmek istiyorum.`,sentence(b)];break;
 case 'emeklilik':content=[`${fromDatePhrase(a)} emeklilik talebinde bulunuyorum. Hizmet ve belge bilgilerim ${lowerStart(b)} şeklindedir. Emeklilik başvurumun hizmet kayıtlarım üzerinden değerlendirilmesini talep ediyorum.`];break;
 case 'terfi':content=[`${/derece|kademe/iu.test(a)?a:`${a} derece veya kademe`} işlemime ilişkin ${lowerStart(b)} bilgilerinin dikkate alınarak kayıtlarımın incelenmesini ve gerekli düzeltmelerin yapılmasını talep ediyorum.`];break;
 case 'hizmet-birlestirme':content=[`${a} kapsamında geçen hizmetlerimin birleştirilerek hizmet kayıtlarımda değerlendirilmesini talep ediyorum. Önceki hizmetlerime ilişkin belge bilgileri ${lowerStart(b)} şeklindedir.`];break;
 case 'askerlik':content=[`Askerlik hizmetime ilişkin dayanak bilgisi ${lowerStart(a)} olarak ekte sunulmuştur. Bu bilgiler doğrultusunda ${lowerStart(b)} işleminin değerlendirilmesini talep ediyorum.`];break;
 case 'intibak':content=[`${a} kapsamında öğrenim durumum değişmiştir. ${withSuffixOnce(b,/(belgesi|örneği)$/iu,'belgesi')} esas alınarak öğrenim bilgilerimin güncellenmesini ve intibak işlemlerimin değerlendirilmesini talep ediyorum.`];break;
 case 'aile-yardimi':content=[`${a} nedeniyle aile durumuma ilişkin bilgilerim değişmiştir. ${lowerStart(b)} doğrultusunda aile yardımı kayıtlarımın güncellenmesini talep ediyorum.`];break;
 case 'odeme-iade':content=[`${withSuffixOnce(a,/ödemesi$/iu,'ödemesine')} ilişkin başvuruda bulunuyorum.`,sentence(b)];break;
 case 'banka':content=[`${/dönemi$/iu.test(a)?`${a}nden itibaren`:`${a} döneminden itibaren`} ödemelerimde kullanılacak banka hesabımın değiştirilmesini talep ediyorum. Yeni hesabıma ilişkin belge ${lowerStart(b)} olarak ekte sunulmuştur.`];break;
 case 'zimmet':content=[`${a} demirbaşına ilişkin durumu bilgilerinize sunuyorum.`,sentence(b),'Demirbaş ve zimmet kayıtlarının bu doğrultuda incelenmesini talep ediyorum.'];break;
 case 'serbest':content=[sentence(a),sentence(b)];break;
 default:throw Error('Dilekçe türü için metin kalıbı tanımlanmamış.');
 }
 const first=t.id==='nobet'?`${opening} Okulumuzda nöbet görevimi her hafta ${day(a)} günleri yerine getirmekteyim.`:opening;
 const cap=(p:string)=>{const txt=p.trim();return txt?txt[0].toLocaleUpperCase('tr-TR')+txt.slice(1):'';};
 // Final cleanups for Turkish particle/word duplicates generated by free-text inputs.
 const tidy=(s:string)=>s
  .replace(/\b(tarih|belgesi|belgesine|sınavı|sınavında|saatlerinde|yazısında|dönemi|çalışması|ödemesi)\s+\1\b/giu,'$1')
  .replace(/\s+([.,;:])/g,'$1')
  .replace(/\.{2,}/g,'.')
  .replace(/\s{2,}/g,' ');
 const mainParagraph=tidy([first,...content,v.involved?.trim()?`Başvuru kapsamında ilgili kişiler ${v.involved.trim().replace(/\n/g,'; ')} olarak belirtilmiştir.`:''].filter(Boolean).map(cap).join(' '));
 return [mainParagraph,'Gereğini arz ederim.'].join('\n\n');
}
