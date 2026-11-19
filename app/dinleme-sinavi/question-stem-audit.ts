/** Çevrimdışı, öğretmen onaylı soru kökü açıklığı denetimi.
 * Bu sezgisel denetim cevap doğruluğunu veya kazanım uyumunu puanlamaz.
 * Soru anlamını değiştirebilecek öneriler ASLA otomatik uygulanmaz.
 */
import type {TurkishAuditFinding} from "./turkish-language-audit";

type QuestionStemFinding = TurkishAuditFinding & {example?: string};

/** Soru kökü için ihtiyatlı biçimde yalnız dikkat gerektiren kalıpları bildirir. */
export function auditQuestionStem(text: string, grade: number = 5): QuestionStemFinding[] {
  if (!text.trim() || text.length > 30000) return [];
  const result: QuestionStemFinding[]=[];
  const add=(start:number,end:number,label:string,reason:string,example?:string)=>{
    const original=text.slice(start,end);
    if(!original || result.some(hit=>start<hit.end && end>hit.start))return;
    result.push({id:`soru:${label}:${start}:${original}`,start,end,original,label,reason,category:"soru",example});
  };
  const tokens=[...text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu)];
  const threshold=grade<=5?22:grade<=6?25:grade<=7?28:31;
  if(tokens.length>threshold){
    add(0,text.length,"Uzun soru kökü",`${tokens.length} sözcük içeriyor. ${grade}. sınıf için ${threshold} sözcüğü geçen kökleri kısaltmayı değerlendirin; ölçülen beceriyi ve ipuçlarını koruyun.`);
    return result;
  }
  const patterns: Array<{regex:RegExp;label:string;reason:string;example?:string}>=[
    {regex:/gerçekleştirmiş\s+olduğu/giu,label:"Ağır fiil yapısı",reason:"Soru kökünde gereksiz uzun bir fiil yapısı var. Bağlam uygunsa sadeleştirin.",example:"yaptığı"},
    {regex:/meydana\s+getirmiş\s+olduğu/giu,label:"Ağır fiil yapısı",reason:"Soru kökü gereğinden dolaylı anlatılmış olabilir.",example:"oluşturduğu"},
    {regex:/göz\s+önünde\s+bulundurarak/giu,label:"Uzun yönlendirme",reason:"Anlam korunuyorsa daha kısa bir yönerge kullanılabilir.",example:"dikkate alarak"},
    {regex:/hakkında\s+bilgi\s+veriniz/giu,label:"Belirsiz ölçme isteği",reason:"Hangi bilginin beklendiği açık değil. Beklenen yanıtın kapsamını netleştirin."},
    {regex:/nelerdir\s+ve\s+[^?!.]{3,90}\?/giu,label:"Birden fazla istek",reason:"Soru iki ayrı yanıt istiyor olabilir. Ölçme amacı uygunsa ayrı sorulara bölmeyi veya tek isteğe indirmeyi değerlendirin."},
  ];
  for(const p of patterns){
    for(const match of text.matchAll(p.regex)){
      add(match.index??0,(match.index??0)+match[0].length,p.label,p.reason,p.example);
    }
  }
  return result.sort((a,b)=>a.start-b.start);
}
