"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=(p)=>fs.readFileSync(path.join(root,p),"utf8");
test("wizard autosaves all draft fields and restores them after navigation",()=>{
 const page=read("app/dinleme-sinavi/page.tsx");
 assert.match(page,/LISTENING_WORKSPACE_KEY/);
 assert.match(page,/parseListeningWorkspace\(sessionStorage\.getItem\(LISTENING_WORKSPACE_KEY\)\)/);
 assert.match(page,/if\(!workspaceLoaded\)return/);
 assert.match(page,/sessionStorage\.setItem\(LISTENING_WORKSPACE_KEY/);
 assert.match(page,/draft:currentDraft\(\),step:2/);
 assert.match(page,/setItems\(draft\.questions\)/);
 assert.match(page,/setStep\(saved\.step\)/);
});
test("returning to step two never silently replaces existing questions",()=>{
 const page=read("app/dinleme-sinavi/page.tsx");
 assert.match(page,/Soruları düzenlemeye dön/);
 assert.match(page,/setStep\(2\)/);
 assert.match(page,/Metin değişti\. Mevcut sorular ve cevaplar korundu/);
 assert.doesNotMatch(page,/setText\(e\.target\.value\);setItems\(\[\]\)/);
});
test("paper options persist between preview and preferences",()=>{
 const studio=read("app/dinleme-sinavi/kagit/ListeningPaperStudio.tsx");
 assert.match(studio,/parseListeningPaperOptions/);
 assert.match(studio,/sessionStorage\.setItem\(LISTENING_PAPER_OPTIONS_KEY/);
 assert.match(studio,/setTemplate\(saved\.template\)/);
 assert.match(studio,/setClassId\(saved\.classId\)/);
 assert.match(studio,/setQr\(saved\.qr\)/);
});
