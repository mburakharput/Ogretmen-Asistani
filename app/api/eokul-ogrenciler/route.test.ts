/* eslint-disable @typescript-eslint/no-explicit-any -- Dynamic Supabase and Node module loader mocks in this isolated test; production code remains strictly typed. */
/* eslint-disable @typescript-eslint/no-require-imports -- Test harness intentionally mocks CommonJS require() to isolate route modules. */
import assert from "node:assert/strict";
import test from "node:test";
import Module from "node:module";
type Student={id:string;class_id:string;student_no:number;first_name:string;last_name:string};
let students:Student[]=[];
function db(){return {auth:{getUser:async()=>({data:{user:{id:"test-owner"}},error:null})},from(table:string){
 let action="select",payload:any;const filters:Array<[string,unknown]>=[];
 const query:any={select(){return query;},order(){return query;},abortSignal(){return query;},eq(key:string,value:unknown){filters.push([key,value]);return query;},insert(value:unknown){action="insert";payload=value;return query;},update(value:unknown){action="update";payload=value;return query;},delete(){action="delete";return query;},maybeSingle:async()=>({data:{payload:{academicYear:"2026-2027"}},error:null}),then(resolve:any,reject:any){return Promise.resolve().then(()=>{
 if(table!=="students")throw Error("Unexpected table");
 const matches=students.filter(row=>filters.every(([key,value])=>row[key as keyof Student]===value));
 if(action==="insert"){const row={id:"inserted",...payload};students.push(row);return {data:[{id:row.id}],error:null};}
 if(action==="update")matches.forEach(row=>Object.assign(row,payload));
 if(action==="delete")students=students.filter(row=>!matches.includes(row));
 return {data:matches.map(row=>({...row})),error:null};
 }).then(resolve,reject);}};return query;
 }};}
const originalLoad=(Module as any)._load;
(Module as any)._load=function(request:string,...args:any[]){
 if(request==="../../../utils/supabase/server")return {createClient:async()=>db()};
 if(request==="next/server")return {NextResponse:{json:Response.json}};
 return originalLoad.call(this,request,...args);
};
const {POST}=require("./route") as {POST:(request:Request)=>Promise<Response>};
(Module as any)._load=originalLoad;
const source=[{no:"12",name:"Ali Can Yılmaz"},{no:"760",name:"ZEYD EL AHMED"}];
function request(body:object){return new Request("https://test.invalid/api/eokul-ogrenciler",{method:"POST",headers:{origin:"https://test.invalid","Content-Type":"application/json"},body:JSON.stringify({classId:"5-d",year:"2026-2027",term:1,source,automatic:true,...body})});}
function seed(){students=[{id:"kept",class_id:"5-d",student_no:12,first_name:"Ali Can",last_name:"Yılmaz"},{id:"left",class_id:"5-d",student_no:799,first_name:"Ayşe",last_name:"Kaya"},{id:"other-class",class_id:"5-a",student_no:799,first_name:"Ayşe",last_name:"Kaya"}];}
test("automatic official roster adds newcomers, removes departed students and preserves another class",async()=>{
 seed();const preview=await (await POST(request({action:"preview"}))).json();assert.equal(preview.missing,1);
 const response=await POST(request({action:"apply",fingerprint:preview.fingerprint}));assert.equal(response.status,200);
 const result=await response.json();assert.equal(result.applied,1);assert.equal(result.removed,1);
 assert.deepEqual(students.map(row=>row.id),["kept","other-class","inserted"]);
 assert.equal(students.at(-1)?.last_name,"EL AHMED");
 const again=await (await POST(request({action:"preview"}))).json();const repeated=await (await POST(request({action:"apply",fingerprint:again.fingerprint}))).json();assert.equal(repeated.applied,0);assert.equal(repeated.removed,0);
});
test("empty or stale official roster cannot add or remove students",async()=>{
 seed();const before=JSON.stringify(students);
 assert.equal((await POST(request({action:"preview",source:[]}))).status,400);
 assert.equal((await POST(request({action:"apply",fingerprint:"outdated"}))).status,409);
 assert.equal(JSON.stringify(students),before);
});
