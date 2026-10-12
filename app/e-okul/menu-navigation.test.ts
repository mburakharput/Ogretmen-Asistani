import {test} from "node:test";
import assert from "node:assert/strict";
import {classes,teacher} from "../data/school";
import {eokulMenuHref,selectedClassId} from "./menu-navigation";
test("every working e-Okul destination retains the selected real class",()=>{
 for(const c of classes)for(const section of ["development","sync","report-remarks","activity-grades","exam-grades"]){
  const href=eokulMenuHref(section,c.id)!;
  assert.equal(new URL(href,"https://local.invalid").searchParams.get("sinif"),c.id);
 }
});
test("library and reading links keep separate modes under the chosen class",()=>{
 for(const c of classes){
  assert.equal(eokulMenuHref("eokul?bolum=library",c.id),`/siniflarim/${c.id}/kitaplar/eokul?bolum=library`);
  assert.equal(eokulMenuHref("eokul?bolum=reading",c.id),`/siniflarim/${c.id}/kitaplar/eokul?bolum=reading`);
 }
});
test("unknown classes fall back safely and unavailable operations never get a fake link",()=>{
 assert.equal(selectedClassId("invalid"),teacher.guidanceClassId);
 assert.equal(selectedClassId(undefined),teacher.guidanceClassId);
 assert.equal(eokulMenuHref("unimplemented","5-a"),undefined);
 assert.equal(eokulMenuHref(undefined,"5-a"),undefined);
});
