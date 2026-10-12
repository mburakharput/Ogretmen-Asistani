const vowelOf=(text:string)=>[...text.toLocaleLowerCase('tr-TR')].reverse().find(c=>'aeıioöuü'.includes(c))||'i';
const endingFor=(vowel:string)=>({'a':'tır','ı':'tır','e':'tir','i':'tir','o':'tur','u':'tur','ö':'tür','ü':'tür'}[vowel]||'tir');
function clause(text:string){
 let s=text.trim().replace(/[.!?]+$/u,'');if(!s)return '';
 const nominal=/\b([\p{L}]+)(ması|mesi)$/u.exec(s);
 if(nominal&&/^(?:(?:adı verilen|seçilen|ilgili)\s+)?öğrenci(?:nin|lerin)\s+/iu.test(s)){const plural=/öğrencilerin/iu.test(s),v=vowelOf(nominal[1]),reported=({'a':'mış','ı':'mış','o':'muş','u':'muş','e':'miş','i':'miş','ö':'müş','ü':'müş'}[v]||'miş');s=s.slice(0,nominal.index)+nominal[1]+reported+(plural?('aıou'.includes(v)?'lardır':'lerdir'):endingFor(v));s=s.replace(/^(?:(?:adı verilen|seçilen|ilgili)\s+)?öğrenci(?:nin|lerin)\s+/iu,plural?'Öğrenciler ':'Öğrenci ');}
 const fragments:Record<string,string>={'cam kırılması':'cam kırılmıştır','camın kırılması':'cam kırılmıştır','kapı kırılması':'kapı kırılmıştır','sıra kırılması':'sıra kırılmıştır','telefon kullanımı':'telefon kullanılmıştır','sınava gelmeme':'sınava gelinmemiştir','sınava katılmama':'sınava katılım sağlanmamıştır','veliye ulaşılamaması':'veliye ulaşılamamıştır'};
 if(fragments[s.toLocaleLowerCase('tr-TR')])return fragments[s.toLocaleLowerCase('tr-TR')];
 if(/(?:tır|tir|tur|tür|dır|dir|dur|dür)$/u.test(s))return s;
 if(/(mış|miş|muş|müş)$/u.test(s))return s.replace(/(mış|miş|muş|müş)$/u,m=>m+endingFor(vowelOf(m)));
 const past=/\b([\p{L}]+)(dı|di|du|dü|tı|ti|tu|tü)$/u.exec(s);
 if(past){const v=vowelOf(past[2]),reported=({'ı':'mış','i':'miş','u':'muş','ü':'müş'}[v]||'miş');return s.slice(0,past.index)+past[1]+reported+endingFor(v);}
 const present:Record<string,string>={"çalışıyor":"çalışmaktadır","kullanıyor":"kullanmaktadır","görüyor":"görmektedir","görülüyor":"görülmektedir","bulunuyor":"bulunmaktadır","yapıyor":"yapmaktadır","ediyor":"etmektedir","geliyor":"gelmektedir","gidiyor":"gitmektedir","bekliyor":"beklemektedir","anlatıyor":"anlatmaktadır","bildiriyor":"bildirmektedir","devam ediyor":"devam etmektedir","konuşuyor":"konuşmaktadır","oynuyor":"oynamaktadır","diyor":"demektedir","söylüyor":"söylemektedir","istiyor":"istemektedir","veriyor":"vermektedir","yazıyor":"yazmaktadır","okuyor":"okumaktadır"};
 for(const [from,to] of Object.entries(present))if(s.endsWith(from)&&new RegExp('(?:^|\\s)'+from+'$','u').test(s))return s.slice(0,-from.length)+to;
 if(/(?:acak|ecek)$/u.test(s))return s+('aıou'.includes(vowelOf(s))?'tır':'tir');
 if(/(?:malı|meli)$/u.test(s))return s+('aıou'.includes(vowelOf(s))?'dır':'dir');
 if(/\bvar$/u.test(s))return s.replace(/var$/u,'vardır');
 if(/\byok$/u.test(s))return s.replace(/yok$/u,'yoktur');
 if(/(?:makta|mekte)$/u.test(s))return s+('aıou'.includes(vowelOf(s))?'dır':'dir');
 const adjective=/\b(açık|kapalı|boş|dolu|kırık|sağlam|eksik|tam|uygun|hasarlı|mevcut)$/u.exec(s);
 if(adjective){const last=adjective[0],v=vowelOf(last),suffix=endingFor(v),voiceless=/[fstkçşhp]$/u.test(last);return s+(voiceless?suffix:suffix.replace(/^t/,'d'));}
 return s;
}
// Convert known Turkish predicates without guessing the meaning of an unrecognised fragment.
export function formalText(text:string){return text.trim().split(/(?<=[.!?])\s+(?=[\p{L}])/u).filter(Boolean).map(clause).join('. ');}
