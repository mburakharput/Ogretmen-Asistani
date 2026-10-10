import type {ReactNode} from "react";
import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";
import {officialGradeFiveOutcomes,type OfficialGradeFiveOutcome} from "./meb-2026-official-catalog";
export default function TeachingAreaGroups({outcomes,expanded,editing,doneCodes,children}:{outcomes:OfficialGradeFiveOutcome[];expanded:boolean;editing:string;doneCodes:string[];children:(items:OfficialGradeFiveOutcome[])=>ReactNode}){
 const areas=[...new Set(officialGradeFiveOutcomes.map(outcome=>outcome.fieldSkill))];
 return <div className="mt-3 space-y-3">{areas.map(area=>({area,items:outcomes.filter(outcome=>outcome.fieldSkill===area)})).filter(part=>part.items.length).map(part=><AppDisclosure key={part.area} open={expanded||part.items.some(outcome=>outcome.code===editing)?true:undefined} className="rounded-xl border bg-slate-50 p-3"><DisclosureTitle className="flex flex-wrap items-center justify-between gap-2 font-semibold"><span>{part.area}</span><span className="text-sm font-normal">{part.items.length} çıktı · {part.items.filter(outcome=>doneCodes.includes(outcome.code)).length} işlendi</span></DisclosureTitle>{children(part.items)}</AppDisclosure>)}</div>;
}
