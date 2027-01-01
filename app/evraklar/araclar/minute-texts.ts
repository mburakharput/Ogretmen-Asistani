import {timeAt,during} from "./time-language";
import {formalText} from "./formal-language";
import {locationIn} from "./location-language";
import {studentReference} from "./document-student";
import type {ReadyText} from './ready-texts';
const sentence=(text:string)=>{const s=text.trim().replace(/[.!?]+$/u,'');return s?s[0].toLocaleUpperCase('tr-TR')+s.slice(1)+'.':'';};
const lowerCommon=(s:string)=>{
 const t=s.trim();
 if(!t)return '';
 if(/^(Türkçe|İngilizce|Matematik|Fen|Sosyal|Din|LGS|MEB|SGK|KBB|DYK|IBAN|MEM|Maarif|Millî|Türkiye)/u.test(t))return t;
 if(/^[A-ZÇĞİÖŞÜ]{2,}\b/u.test(t)||/^[A-ZÇĞİÖŞÜ][\p{L}]*-/u.test(t))return t;
 return t[0].toLocaleLowerCase('tr-TR')+t.slice(1);
};
export const minuteTextIds=['davranis','ders','cihaz','ayrilma','esya-zarar','kopya','sinava-girmeme','sinav-teslim','veli-gelmeme','ulasamama','bildirim','teslim','kayip','ariza','serbest'] as const;
export function naturalMinuteBody(t:ReadyText|undefined,title:string,date:string,v:Record<string,string>){
 const a=v.detail0?.trim()||'',b=v.detail1?.trim()||'',c=v.detail2?.trim()||'';
 const when=/^\d{4}-\d{2}-\d{2}$/.test(date)?date.split('-').reverse().join('.'):date||'';
 const placeInput=v.place?.trim()||'';
 const embeddedTime=/\s+((?:teneffüs|ders|öğle arası)\s+(?:esnasında|sırasında))$/iu.exec(placeInput);
 const place=embeddedTime?placeInput.slice(0,embeddedTime.index):placeInput;
 let context:string,extra='';
 switch(t?.id){
 case 'davranis':context=during(a);{const source=b.replace(/;\s*kaynak ayrıca yazılacak.*$/iu,'').trim();extra=/^doğrudan gözlem$/iu.test(source)?'Olaya doğrudan tanık olunmuştur.':source?`Olay ${source.replace(/^(Görevli|Doğrudan|Nöbetçi)(?=\s)/u,m=>m.toLocaleLowerCase('tr-TR'))} üzerine öğrenilmiştir.`:'';}break;
 case 'ders':context=`${a} kapsamında${b?` ${during(b)}`:''}`;break;
 case 'cihaz':context=`${b?lowerCommon(b)+' alanında ':''}${lowerCommon(a)} kullanımıyla ilgili olarak`;break;
 case 'ayrilma':context=`${timeAt(a)} öğrencinin okuldan ayrılma durumuyla ilgili olarak`;extra=b?`Tespitte ${lowerCommon(b)} bilgisi esas alınmıştır.`:'';break;
 case 'esya-zarar':context=`${lowerCommon(a)} üzerindeki hasarla ilgili olarak`;extra=b?(/^demirbaş numarası/iu.test(b)?`${sentence(b)}`:`Eşyanın kayıt veya demirbaş numarası ${lowerCommon(b)} olarak belirtilmiştir.`):'';break;
 case 'kopya':context=during(a);extra=b?`Olayla ilgili sınav evrakı ${lowerCommon(b)} olarak belirtilmiştir.`:'';break;
 case 'sinava-girmeme':context=`${/sınavı$/iu.test(a)?a.replace(/sınavı$/iu,'sınavına'):`${a} sınavına`} katılımla ilgili olarak`;extra=b?`Katılım bilgisi ${lowerCommon(b)} üzerinden kontrol edilmiştir.`:'';break;
 case 'sinav-teslim':context=`${a} sınavına ait${b?' '+lowerCommon(b):''} evrakın teslimi sırasında`;extra=c?`Teslim eden ve teslim alan kişiler ${lowerCommon(c)} olarak belirtilmiştir.`:'';break;
 case 'veli-gelmeme':context=`${/veli görüşmesi$/iu.test(a)?'planlanan veli görüşmesinde':`${lowerCommon(a)} için planlanan veli görüşmesinde`}`;extra=b?`Görüşmeye ilişkin davet bilgisi ${lowerCommon(b)} şeklindedir.`:'';break;
 case 'ulasamama':context=`${/^(bugün|yarın|dün)$/iu.test(a)?a:/günü$/iu.test(a)?`${a} içerisinde`:`${a} tarihlerinde`}${b?' '+lowerCommon(b)+' yoluyla':''} veliye ulaşılmaya çalışıldığında`;break;
 case 'bildirim':context=`${lowerCommon(a)} bildirimi için${b?' '+lowerCommon(b)+' yoluyla':''} yapılan girişimde`;break;
 case 'teslim':context=`${lowerCommon(a)} malzemesinin${b?' '+b+' tarafından':''}${c?(/velisi|müdürü|öğretmeni|memuru|başkanı|idaresi|birimi/iu.test(c)?` ${lowerCommon(c)}`:` ${c} adlı kişiye`):''} teslimi sırasında`;break;
 case 'kayip':context=`${lowerCommon(a)} özelliklerini taşıyan eşya hakkında`;extra=b?`Eşyanın son görüldüğü veya bulunduğu yer ve zaman ${lowerCommon(b)} olarak belirtilmiştir.`:'';break;
 case 'ariza':context=`${lowerCommon(a)} için${b?' '+lowerCommon(b)+' bakımından':''} yapılan kontrolde`;break;
 case 'serbest':context=`${lowerCommon(a)} hakkında`;break;
 default:context=`${title} kapsamında`;
 }
 const peopleList=v.involved?.trim()?v.involved.trim().split('\n').filter(Boolean).map(line=>line.replace(/^(.+?) · (.+?) · okul no (.+)$/u,(_,name:string,group:string,no:string)=>studentReference(name,no,group))):[];
 const people=peopleList.join('; ');
 const studentSubjects=peopleList.filter(p=>p.includes(' adlı öğrenci'));
 const commonClass=studentSubjects[0]?.match(/^(.+? sınıfından )/)?.[1]||'';
 const grouped=commonClass&&studentSubjects.every(p=>p.startsWith(commonClass))?studentSubjects.map(p=>p.slice(commonClass.length)):studentSubjects;
 const subject=studentSubjects.length>1?(commonClass&&studentSubjects.every(p=>p.startsWith(commonClass))?commonClass:'')+grouped.map(p=>p.replace(' adlı öğrenci','')).slice(0,-1).join(', ')+' ve '+grouped.at(-1)!.replace(' adlı öğrenci','')+' adlı öğrenciler':studentSubjects[0]||'';

 const genericOpening=/^(Öğrenci|Öğrencinin|Öğrenciler|Öğrenciye|Taraflar|Cihaz|Durum|Arıza|Arızanın|Yeni|Kayıtlı|Belirtilen|Önceden|Aşağıda|Okul|Öğretmen|Yapılan|İlgili|Toplam|Telefon|Görüşme|Ders|Derste|Sınav|Veli|Cam|Kırılan|Evrak|Malzeme|Sınıf|Teneffüste|Öğle)(?=\s)/u;
 const lowerOpening=(s:string)=>s.replace(genericOpening,m=>m.toLocaleLowerCase('tr-TR'));
 if(!a)context='';
 const facts=formalText(v.facts||'');
 // Preserve proper names and the teacher's wording; only lowercase generic sentence openings.
 let connectedFacts=lowerOpening(facts);
 if(t?.id==='davranis'&&studentSubjects.length===1&&/\barasında\b/iu.test(connectedFacts)){
  connectedFacts=connectedFacts.replace(/\barasında\b/iu,'ile ilgili olarak');
 }
 if(embeddedTime)context=embeddedTime[1];
 const usesSubject=!!subject&&/^öğrenci(?:ler)?(?=\s)/iu.test(connectedFacts);
 if(usesSubject)connectedFacts=connectedFacts.replace(/^öğrenci(?:ler)?(?=\s)/iu,subject);
 const location=locationIn(place);
 const normalizedContext=context?lowerCommon(context):'';
 const datePart=`${when?when+" tarihinde":""}${v.time?.trim()?` ${timeAt(v.time)}`:''}`.trim();
 const headPart=[location,normalizedContext].filter(Boolean).join(' ');
 const opening=[datePart,headPart].filter(Boolean).join(location?', ':' ')+`${people&&!usesSubject?', '+people+' ile ilgili olarak':''} ${connectedFacts}`;
 const statements=v.statements?.trim()?formalText(v.statements):'';
 const actions=v.actions?.trim()?`Bunun üzerine ${lowerOpening(formalText(v.actions))}`:'';
 return [[sentence(opening.replace(/\s+/g,' ').replace(/^,\s*/,'').replace(/\s+,/g,',')),extra,sentence(statements),sentence(actions)].filter(Boolean).join(' '),'İşbu tutanak tarafımızca düzenlenmiştir.'].join('\n\n');
}
