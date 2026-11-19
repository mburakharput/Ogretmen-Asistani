'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

test('Electron starts local inference only for its own child server on its selected port',()=>{
  const desktop=read('desktop/electron/main.cjs');
  assert.match(desktop,/const port=await freePort\(\)/);
  assert.match(desktop,/TEACHER_DESKTOP_LOCAL_AI:'1'/);
  assert.match(desktop,/TEACHER_DESKTOP_LOCAL_AI_HOST:'127\.0\.0\.1:'\+port/);
  assert.match(desktop,/server=spawn\(nodeBinary/);
});

test('The API accepts only the exact launcher-bound port and same-origin requests',()=>{
  const api=read('app/api/dinleme-soru-yerel/route.ts');
  const controls=read('app/dinleme-sinavi/local-ollama.ts');
  assert.match(api,/localOllamaEnabled\(/);
  assert.match(api,/validLocalRequestOrigin\(/);
  assert.match(api,/TEACHER_DESKTOP_LOCAL_AI_HOST/);
  assert.match(controls,/host===expectedHost/);
  assert.match(controls,/origin===`http:\/\/\$\{expectedHost\}`/);
  assert.match(controls,/site===null \|\| site==="same-origin"/);
  assert.match(controls,/parsed\.hostname==="localhost"/);
});

test('Ollama acceptance is explicitly opted into and isolated from the installed Electron profile',()=>{
  const desktop=read('desktop/electron/main.cjs');
  assert.match(desktop,/process\.argv\.includes\('--ollama-smoke-test'\)/);
  assert.match(desktop,/app\.setPath\('userData',isolatedProfile\)/);
  assert.match(desktop,/fs\.rmSync\(isolatedProfile/);
  assert.match(desktop,/result\.questions\.length!==5/);
  assert.match(desktop,/result\.questions\[4\]\?\.words\?\.length!==4/);
});

test('Windows builds set the same 1.0.19 UI version as Electron packaging',()=>{
  const electron=JSON.parse(read('desktop/electron/package.json'));
  assert.equal(electron.version,'1.0.19');
  for(const workflow of ['.github/workflows/windows-electron-candidate.yml']){
    assert.match(read(workflow),/NEXT_PUBLIC_APP_VERSION: '1\.0\.19'/);
  }
  assert.match(read('build-windows.ps1'),/\$env:NEXT_PUBLIC_APP_VERSION = \$Version/);
  assert.match(read('desktop/build-windows.ps1'),/build-windows\.ps1/);
});


test('Acceptance reports use unique per-run paths and do not overwrite installed user data',()=>{
  const desktop=read('desktop/electron/main.cjs');
  const runner=read('desktop/Test-ElectronQwen3.ps1');
  const upgrade=read('.github/workflows/windows-upgrade-verification.yml');
  assert.match(desktop,/TEACHER_ACCEPTANCE_REPORT/);
  assert.match(desktop,/safeAcceptanceReportPath\(\)/);
  assert.match(desktop,/path\.resolve\(os\.tmpdir\(\)\)/);
  assert.match(runner,/NewGuid\(\)/);
  assert.match(runner,/SetEnvironmentVariable\('TEACHER_ACCEPTANCE_REPORT'/);
  assert.match(upgrade,/teacher-startup-/);
  assert.match(upgrade,/SetEnvironmentVariable\('TEACHER_ACCEPTANCE_REPORT'/);
});
