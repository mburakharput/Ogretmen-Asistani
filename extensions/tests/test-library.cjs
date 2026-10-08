const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const C=require('../eokul/core.js');
const src=fs.readFileSync('extensions/eokul/content.js','utf8');
const tableFn=src.slice(src.indexOf('  function tableInfo()'),src.indexOf('  function saveButton()'));
const classFn=src.slice(src.indexOf('  function classIdentity()'),src.indexOf('  function assertAssistantClass()'));
let tables=[],emptyText='Kayıt Bulunamadı.',count='',visible=true,label='5. Sınıf / D Şubesi';
const field=id=>id==='lblListeSonuc'?{textContent:emptyText,getClientRects:()=>visible?[1]:[],closest:()=>({})}:id==='lblKayitSayisi'?{textContent:count}:null;
const document={querySelectorAll:s=>s==='table'?tables:s==='select'?[{id:'ddlSinif',name:'ddlSinif',getClientRects:()=>[1],selectedOptions:[{textContent:label}]}]:[]};
const ctx={C,document,field,location:{pathname:'/IlkOgretim/OKL/IOK19001.aspx'}};vm.createContext(ctx);vm.runInContext(classFn+tableFn+'globalThis.read=tableInfo;',ctx);
assert.equal(ctx.read().rows.length,0);
for(const mutate of [()=>{visible=false},()=>{count='3'},()=>{emptyText='Liste yükleniyor'},()=>{label='Seçiniz'},()=>{ctx.location.pathname='/other.aspx'}]){
 visible=true;count='';emptyText='Kayıt Bulunamadı.';label='5. Sınıf / D Şubesi';ctx.location.pathname='/IlkOgretim/OKL/IOK19001.aspx';mutate();assert.throws(()=>ctx.read());
}
const mk=()=>{const header={cells:[{textContent:'Kitap Adı'},{textContent:'Sayfa Sayısı'}]},row={cells:[{textContent:'Örnek Kitap'},{textContent:'120'}]};const t={rows:[header,row]};header.closest=row.closest=()=>t;return t;};
tables=[mk()];const info=ctx.read();assert.equal(info.rows[0][0],'Örnek Kitap');assert.equal(C.verified({book:{kitap_adi:'Örnek Kitap',sayfa_sayisi:120},before:0},info.rows,0,1,true),true);
tables=[mk(),mk()];assert.throws(()=>ctx.read());
assert.equal(C.parseCSV('Kitap Adı;Sayfa Sayısı\nÖrnek Kitap;120')[0].sayfa_sayisi,120);
assert.throws(()=>C.parseCSV('Kitap Adı;Sayfa Sayısı\nA;120\nA;120'));
assert(!src.includes('ui("one")'));
console.log('PASS: empty authorized library, malformed/unloaded rejection, populated list verification, CSV validation, direct start');
