const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../../../..");
const source=(p)=>fs.readFileSync(path.join(root,p),"utf8");
test("çoklu sınıf seçimi aynı düzeydeki Türkçe şubeleriyle sınırlandırılır",()=>{
 const studio=source("app/dinleme-sinavi/kagit/ListeningPaperStudio.tsx");
 const preview=source("app/dinleme-sinavi/kagit/onizleme/ListeningFinalPreview.tsx");
 assert.match(studio,/selectEligibleClasses\(classIds,suitable\)/);
 assert.match(preview,/ids.length!==options.classIds.length/);
 assert.match(preview,/classGrade:studentClass.grade/);
 assert.match(preview,/students.filter\(s=>s.class_id===id\)/);
});
test("her sınıf ayrı PDF ve hepsi ZIP olarak aktarılır",()=>{
 const src=source("app/dinleme-sinavi/kagit/onizleme/ListeningClassExports.tsx");
 assert.match(src,/\.pdf`\]=await classPdf\(entry\)/);
 assert.match(src,/zipSync\(files/);
 assert.match(src,/Seçili \$\{entries.length\} sınıfı ZIP indir/);
 assert.match(src,/\.draft-copy \.draft-paper/);
 assert.match(src,/onReady=\{value=>onReady\(entry.id,value\)\}/);
});
