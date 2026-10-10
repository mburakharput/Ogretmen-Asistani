import test from "node:test";
import assert from "node:assert/strict";
import {preferenceKeyAllowed,preparationPayloadAllowed} from "./key-policy";
test("absence choices accept any valid number only under a real class and reject malformed lists",()=>{
 assert.equal(preferenceKeyAllowed("absent-students-v1:5-a"),true);
 assert.equal(preferenceKeyAllowed("absent-students-v1:unknown"),false);
 for(const numbers of [["12","750"],["83"]])assert.equal(preparationPayloadAllowed("absent-students-v1:5-a",{numbers}),true);
 for(const numbers of [["83","83"],["-1"],[700],null])assert.equal(preparationPayloadAllowed("absent-students-v1:5-a",{numbers}),false);
});
