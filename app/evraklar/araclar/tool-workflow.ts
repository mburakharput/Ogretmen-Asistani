import {teacherTools} from "./tool-catalog";
export function toolSteps(kind:string):{id:number;label:string}[]{
 const d=teacherTools[kind];
 const content:Record<string,string>={dilekce:"Dilekçe bilgileri ve metni",tutanak:"Olay, tespitler ve metin","maarif-aylik":"Aylık çalışmalar ve kanıtlar",kulup:"Amaçlar ve görev dağılımı",gunluk:"Ders içeriği ve değerlendirme",haftalik:"Haftanın kapsamı",kutlama:"Konuşma ve program metinleri",pano:"Pano metinleri"};
 return [{id:0,label:"Belge bilgileri"},...(!d.checklist?[{id:1,label:content[kind]||"Çalışmanın ayrıntıları"}]:[]),...(d.columns.length||d.roster?[{id:2,label:d.rubric?"Ölçütler ve öğrenci puanları":d.checklist?"Belge durumları":d.roster?"Çizelge ve öğrenci seçimi":"Çizelge"}]:[]),{id:3,label:"Önizleme ve çıktı"}];
}
