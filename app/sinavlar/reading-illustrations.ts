import catalogue from './reading-illustration-data.json';
import supplemental from './supplemental-illustration-sources.json';
import type {ReadingText} from './reading-bank';

// A title change is harmless; an edited body must be checked again. Personal
// uploads take precedence. These pictures are not reviewed visual questions.
export function readingIllustration(text:Pick<ReadingText,'id'|'text'|'grade'|'image'>){
 if(text.image||text.grade!==5)return undefined;
 return catalogue.entries.find(entry=>(entry.textId===text.id||supplemental.some(source=>source.id===entry.textId))&&entry.sourceText===text.text);
}

export function registeredReadingImage(image:{src:string;width:number;height:number}){
 return catalogue.entries.some(entry=>entry.image.src===image.src&&entry.image.width===image.width&&entry.image.height===image.height);
}
