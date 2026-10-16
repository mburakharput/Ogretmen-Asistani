'use client';
import {useMemo,useRef,useState} from 'react';
import type {CharacterEffectEvidence} from './reading-evidence-records';
import type {buildCharacterEffectQuestion,CharacterEffectForms,CharacterEffectQuestionMode} from './character-effect-questions';
import {knownCharacterEffectItems} from './automatic-character-effect';
import type {ReadingText} from './reading-bank';
export default function CharacterEffectQuestionBuilder({passage,disabled,onDraft}:{passage:ReadingText;disabled:boolean;onBusyChange:(busy:boolean)=>void;onDraft:(result:ReturnType<typeof buildCharacterEffectQuestion>,record:CharacterEffectEvidence,forms:CharacterEffectForms,mode:CharacterEffectQuestionMode)=>void}){
 const [mode,setMode]=useState<CharacterEffectQuestionMode>('behavior-and-effect'),[status,setStatus]=useState(''),[selected,setSelected]=useState(0);
 const prepared=useMemo(()=>{try{return {items:knownCharacterEffectItems(passage.id,passage.text,mode)||[],error:''};}catch(error){return {items:[],error:error instanceof Error?error.message:'Kayıtlı soru açılamadı.'};}},[passage.id,passage.text,mode]);
 const items=prepared.items;
 const used=useRef(new Set<string>());
 function add(random:boolean){try{const available=items.filter(item=>!used.current.has(item.result.text));if(!available.length)throw Error('Hazırlanan sorular zaten taslaklara alındı.');const item=random?available[Math.floor(Math.random()*available.length)]:items[selected];if(!item)throw Error('Soru seçilmelidir.');onDraft(item.result,item.record,item.forms,item.mode);used.current.add(item.result.text);setSelected(items.indexOf(item));setStatus('Soru, cevap ve puanlama aşağıdaki taslaklara eklendi.');}catch(error){setStatus(error instanceof Error?error.message:'Soru eklenemedi.');}}
 const item=items[selected];
 return <div className='space-y-3 rounded-xl border bg-blue-50 p-4'><label className='block'>Soru biçimi<select className='w-full rounded-xl border bg-white p-2' disabled={disabled} value={mode} onChange={e=>{setMode(e.target.value as CharacterEffectQuestionMode);setSelected(0);setStatus('');}}><option value='behavior-and-effect'>Davranış ve etkisi</option><option value='effect-only'>Yalnız etkisi</option><option value='split-behavior-effect'>İki alt soru</option></select></label>
 {items.length>1&&<label className='block'>Hazırlanan sorular<select className='w-full rounded-xl border bg-white p-2' disabled={disabled} value={selected} onChange={e=>setSelected(Number(e.target.value))}>{items.map((entry,i)=><option key={i} value={i}>{i+1}. {entry.record.actor} → {entry.record.affected}</option>)}</select></label>}
 {item&&<div className='space-y-2 rounded-xl border bg-white p-3'><p className='whitespace-pre-line font-normal italic text-slate-600'>{item.result.text}</p><p className='whitespace-pre-line'><strong>Cevap:</strong> {item.result.answer}</p><p className='whitespace-pre-line'><strong>Puanlama:</strong> {item.result.rubric}</p><p className='text-xs text-slate-600'>Taslak; son içerik kontrolü gerekir.</p><div className='flex flex-wrap gap-2'><button type='button' disabled={disabled} className='rounded-xl border px-3 py-2' onClick={()=>add(false)}>Bu soruyu taslaklara al</button>{items.length>1&&<button type='button' disabled={disabled} className='rounded-xl border px-3 py-2' onClick={()=>add(true)}>Rastgele soruyu taslaklara al</button>}</div></div>}
 {(status||prepared.error)&&<p role='status' className='text-sm'>{status||prepared.error}</p>}</div>;
}
