import prepared from "./prepared-reading-text-data.json";
import regionalLegends from "./regional-legend-texts.json";
import previousRegionalLegends from "./regional-legend-previous-texts.json";
import mythology from "./turkish-myth-texts.json";
import previousMythology from "./turkish-myth-previous-texts.json";
import scienceTexts from "./science-reading-texts.json";
import hecePoems from "./hece-poetry-texts.json";
import {applyBankFlowReview} from "./bank-flow-review";
import type {ReadingText} from "./reading-bank";
const baseIds=new Set(prepared.map(text=>text.id));
export const preparedReadingTexts = ([...prepared.map(text=>mythology.find(revised=>revised.id===text.id)||text),...regionalLegends,...mythology.filter(text=>!baseIds.has(text.id)),...scienceTexts,...hecePoems] as ReadingText[]).map(applyBankFlowReview);
export function missingMythologyTexts(existing:ReadingText[]){
 const ids=new Set(existing.map(text=>text.id)),contents=new Set(existing.map(text=>text.text.trim()));
 return (mythology as ReadingText[]).filter(text=>!ids.has(text.id)&&!contents.has(text.text.trim()));
}
export function mythologyUpdates(existing:ReadingText[]):ReadingText[]{
 return existing.flatMap(saved=>{
  const known=previousMythology.some(previous=>previous.id===saved.id&&previous.text===saved.text);
  const revised=(mythology as ReadingText[]).find(text=>text.id===saved.id);
  if(!known||!revised||saved.text===revised.text)return [];
  return [{...saved,text:revised.text,source:revised.source,author:revised.author,subtype:revised.subtype,preparationNotes:revised.preparationNotes}];
 });
}
export function missingRegionalLegendTexts(existing:ReadingText[]){
 const ids=new Set(existing.map(text=>text.id)),contents=new Set(existing.map(text=>text.text.trim()));
 return (regionalLegends as ReadingText[]).filter(text=>!ids.has(text.id)&&!contents.has(text.text.trim()));
}
export function regionalLegendUpdates(existing:ReadingText[]):ReadingText[]{
 return existing.flatMap(saved=>{
  const previous=previousRegionalLegends.find(text=>text.id===saved.id);
  const revised=(regionalLegends as ReadingText[]).find(text=>text.id===saved.id);
  if(!previous||!revised||saved.text!==previous.text||saved.text===revised.text)return [];
  return [{...saved,text:revised.text,preparationNotes:revised.preparationNotes}];
 });
}
export function missingPreparedTexts(existing: ReadingText[]) {
 const ids=new Set(existing.map(t=>t.id)),contents=new Set(existing.map(t=>t.text.trim()));
 return preparedReadingTexts.filter(t=>!ids.has(t.id)&&!contents.has(t.text.trim()));
}

