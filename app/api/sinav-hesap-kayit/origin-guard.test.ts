import test from "node:test";
import assert from "node:assert/strict";
import {isAllowedExamWriteOrigin} from "./origin-guard";

function req(url:string,origin:string|null,host:string|null) {
  const headers=new Headers();
  if(origin!==null) headers.set("origin",origin);
  if(host!==null) headers.set("host",host);
  return new Request(url,{headers});
}

test("desktop/reverse-proxy internal URL does not reject same public host",()=>{
  assert.equal(isAllowedExamWriteOrigin(req("http://127.0.0.1:3000/api/sinav-hesap-kayit","https://teacher.example","teacher.example")),true);
});

test("different public host is rejected even if internal URL matches",()=>{
  assert.equal(isAllowedExamWriteOrigin(req("https://attacker.example/api/sinav-hesap-kayit","https://attacker.example","teacher.example")),false);
});

test("non-http origins and malformed origins are rejected",()=>{
  assert.equal(isAllowedExamWriteOrigin(req("http://localhost:3000/api","null","localhost:3000")),false);
  assert.equal(isAllowedExamWriteOrigin(req("http://localhost:3000/api","bad-origin","localhost:3000")),false);
});

test("host port must also match",()=>{
  assert.equal(isAllowedExamWriteOrigin(req("http://localhost:3000/api","http://localhost:3001","localhost:3000")),false);
});

test("missing Origin allowed for nonbrowser authenticated clients",()=>{
  assert.equal(isAllowedExamWriteOrigin(req("http://localhost:3000/api",null,"localhost:3000")),true);
});
