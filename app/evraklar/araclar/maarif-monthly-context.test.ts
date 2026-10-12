import {test} from "node:test";
import assert from "node:assert/strict";
import {monthlyContext} from "./maarif-monthly-context";
test("all months have distinct contextual text without invented observations",()=>{
 const items=Array.from({length:12},(_,i)=>monthlyContext(i+1,`Ay ${i+1}`,"Örnek tema",["Okuma"]));
 for(const key of ["values","family","challenges"] as const){
  assert.equal(new Set(items.map(x=>x[key].replace(/Ay \d+/g,"Ay"))).size,12);
  for(const item of items){assert.match(item[key],/Örnek tema/);assert.doesNotMatch(item[key],/görüşüldü|gözlendi|tespit edildi|bulunamadı|alınamadı/);}
 }
 assert.match(items[0].challenges,/Okuma/);
});
