"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("Windows candidate builds versioned unpacked dist, never expects a generated Setup",()=>{
 const workflow=read(".github/workflows/windows-candidate.yml");
 assert.match(workflow,/\.\/build-windows\.ps1 -Version 1\.0\.19/);
 assert.match(workflow,/dist\/resources\/server/);
 assert.match(workflow,/OgretmenAsistani\.exe/);
 assert.doesNotMatch(workflow,/Get-Item release\/|Compile isolated Windows installer|Prepare Inno Setup/);
});
test("Inno recipe installs unpacked dist directly and retains legacy installation guard",()=>{
 const recipe=read("desktop/setup.iss");
 assert.match(recipe,/Source: "\.\.\\dist\\\*"/);
 assert.match(recipe,/Filename: "\{app\}\\OgretmenAsistani\.exe"/);
 assert.match(recipe,/OldInstallationPresent\(\)/);
 assert.doesNotMatch(recipe,/Launch-TeacherAssistant\.ps1/);
});
test("historical upgrades still run checks without requiring GitHub artifact uploads",()=>{
 const workflow=read(".github/workflows/windows-upgrade-verification.yml");
 assert.match(workflow,/Install 1\.0\.1 over 1\.0\.0/);
 assert.match(workflow,/Smoke test installed Electron/);
 assert.doesNotMatch(workflow,/actions\/upload-artifact/);
});
