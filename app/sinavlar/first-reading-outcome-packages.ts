import data from './first-reading-outcome-packages.json';
import type {ReadingText} from './reading-bank';
export const firstReadingOutcomePackages=data.packages;
export function packageSourceSnapshots(packet:typeof firstReadingOutcomePackages[number]){
 return [...packet.materials.flatMap(m=>[
  ...(m.textId?[{textId:m.textId,sourceText:m.sourceText}]:[]),
  ...('sourceSnapshots' in m&&m.sourceSnapshots?m.sourceSnapshots:[])
 ]),...('backgroundSources' in packet&&packet.backgroundSources?packet.backgroundSources:[])];
}
export function availableFirstReadingPackages(passages:ReadingText[]){
 return firstReadingOutcomePackages.filter(packet=>packageSourceSnapshots(packet).every(source=>passages.some(p=>p.id===source.textId&&p.text===source.sourceText)));
}
export function relatedFirstReadingPackages(text:ReadingText){
 return firstReadingOutcomePackages.filter(packet=>packageSourceSnapshots(packet).some(source=>source.textId===text.id&&source.sourceText===text.text));
}
