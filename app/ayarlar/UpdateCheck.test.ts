import test from "node:test";
import assert from "node:assert/strict";
import {isNewerVersion} from "./update-version";

test("newer patch release is detected",()=>{
  assert.equal(isNewerVersion("1.0.1","1.0.0"),true);
  assert.equal(isNewerVersion("1.0.0","1.0.0"),false);
  assert.equal(isNewerVersion("1.0.0","1.0.1"),false);
});
test("versions compare numerically rather than lexically",()=>{
  assert.equal(isNewerVersion("1.0.10","1.0.9"),true);
  assert.equal(isNewerVersion("1.2.0","1.10.0"),false);
  assert.equal(isNewerVersion("v1.0.1","1.0.0"),false);
});
