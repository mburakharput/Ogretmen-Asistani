/** A model's rephrasing is a proposal, never proof of semantic equivalence. */
export type StemProposal={suggestion:string;reason:string};
export type SourceCheckedStemProposal=StemProposal&{reviewRequired:true;checks:string[]};
export const stemProposalSchema={
  type:"object",additionalProperties:false,
  properties:{suggestion:{type:"string"},reason:{type:"string"}},
  required:["suggestion","reason"]
} as const;

const words=(value:string)=>value.toLocaleLowerCase("tr-TR").match(/[a-zçğıöşü0-9]+/giu)||[];
const canonical=(value:string)=>words(value).join(" ");
const numbers=(value:string)=>value.match(/\d+(?:[.,]\d+)*/gu)||[];
// Conservative structural checks: never treat these as a semantic-equivalence proof.
const negative=(value:string)=>words(value).some(w=>["değil","yok","hiç","asla","olmadı","olmamış","olmayacak","yapmadı","yapmayan","etmedi","etmeyen"].includes(w));
const intent=(value:string)=>{
 const v=canonical(value);
 if(/\b(?:neden|niçin|niye|hangi sebeple|ne sebeple)\b/u.test(v))return "reason";
 if(/\b(?:nasıl|ne şekilde)\b/u.test(v))return "manner";
 if(/\b(?:ne zaman|hangi tarihte|hangi yılda|kaç yılında)\b/u.test(v))return "time";
 if(/\b(?:nerede|nereye|nereden|hangi yerde)\b/u.test(v))return "place";
 if(/\b(?:kim|kimin|kime|kimden)\b/u.test(v))return "person";
 if(/\b(?:kaç|ne kadar|kaç tane)\b/u.test(v))return "quantity";
 return "other";
};
export function validateStemProposal(original:string,raw:unknown):StemProposal|null {
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
  const obj=raw as Record<string,unknown>;
  if(typeof obj.suggestion!=="string"||typeof obj.reason!=="string")return null;
  const suggestion=obj.suggestion.trim(), reason=obj.reason.trim();
  if(!suggestion||suggestion.length>350||!reason||reason.length>350)return null;
  if(suggestion===original.trim()||/[\r\n<>]/u.test(suggestion)||/[\r\n<>]/u.test(reason))return null;
  if(!/[?？]$/u.test(suggestion))return null;
  if(suggestion.split(/\s+/u).length>45)return null;
  return {suggestion,reason};
}

/** Reject evident factual/answer changes. Inference about meaning still needs a teacher. */
export function validateStemProposalAgainstSource(original:string,answer:string,evidence:string,source:string,raw:unknown):SourceCheckedStemProposal|null {
 const candidate=validateStemProposal(original,raw);
 if(!candidate||!answer.trim()||!source.trim()||!evidence.trim()||!source.includes(evidence))return null;
 const {suggestion}=candidate;
 // Prevent explicit answer leakage (including a multiword answer embedded in the stem).
 const normAnswer=canonical(answer),normQuestion=canonical(suggestion);
 if(normAnswer.length>=4 && (` ${normQuestion} `).includes(` ${normAnswer} `))return null;
 // A question that already contains the expected answer requires manual revision, not AI rewriting.
 const a=numbers(original).sort().join("|"),b=numbers(suggestion).sort().join("|");
 if(a!==b)return null;
 if(negative(original)!==negative(suggestion))return null;
 const before=intent(original),after=intent(suggestion);
 if(before!=="other"&&after!==before)return null;
 if(before==="other"&&after!=="other")return null;
 // Keep distinctive proper nouns referenced in the original question.
 const named=(original.match(/\b[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}\b/gu)||[]).filter((_,index)=>index>0);
 const newWords=new Set(words(suggestion));
 for(const name of named){if(!newWords.has(name.toLocaleLowerCase("tr-TR")))return null;}
 return {...candidate,reviewRequired:true,checks:["Kaynak dayanak soruyla uyumlu mu?", "Öneri aynı bilgiyi ölçüyor mu?", "Öneri cevabı ele vermiyor mu?"]};
}

export function canApplyStemProposal(current:string,original:string,suggestion:string):boolean {
  return current===original && Boolean(validateStemProposal(original,{suggestion,reason:"Öğretmen incelemesi"}));
}

/** Review gate shared by preview and Apply; no model output is trusted without teacher approval. */
export function checkEditedStemReview(input:{
 original:string;current:string;draft:string;reason:string;answer:string;evidence:string;source:string;confirmed:boolean;
}):{allowed:boolean;reason:string;checked:SourceCheckedStemProposal|null}{
 if(input.current!==input.original)return {allowed:false,reason:'Soru bu öneri hazırlandıktan sonra değişti. Yeni öneri oluşturun.',checked:null};
 const checked=validateStemProposalAgainstSource(input.original,input.answer,input.evidence,input.source,{suggestion:input.draft,reason:input.reason});
 if(!checked||!canApplyStemProposal(input.current,input.original,input.draft))return {allowed:false,reason:'Düzenlenen öneri güvenlik denetiminden geçmedi. Cevabı, soru türünü, sayıları ve kaynak dayanağını kontrol edin.',checked:null};
 if(!input.confirmed)return {allowed:false,reason:'Uygulamak için öğretmen kontrolünü onaylayın.',checked};
 return {allowed:true,reason:'Öğretmen onayından sonra uygulanabilir.',checked};
}
