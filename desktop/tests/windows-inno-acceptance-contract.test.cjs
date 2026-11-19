'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const get=p=>fs.readFileSync(path.join(root,p),'utf8');
const version='1.0.19';

test('Windows build produces versioned unpacked Electron dist without a setup installer',()=>{
 const build=get('build-windows.ps1');
 const setup=get('desktop/setup.iss');
 const pkg=JSON.parse(get('desktop/electron/package.json'));
 assert.equal(pkg.version,version);
 assert.match(build,/\[Parameter\(Mandatory = \$true\)\]/);
 assert.match(build,/\[string\]\$Version/);
 assert.match(build,/NEXT_PUBLIC_APP_VERSION = \$Version/);
 assert.match(build,/electron-builder.*--win.*--x64.*--dir/);
 assert.match(build,/ProductVersion/);
 assert.match(build,/windows-build\.json/);
 assert.match(build,/npm run build|\('run', 'build'\)/);
 assert.doesNotMatch(build,/ISCC\.exe|setup\.iss|--win nsis/);
 assert.match(get('desktop/build-windows.ps1'),/build-windows\.ps1/);
 assert.match(setup,/AppId=\{\{10A435BD-555D-47AF-96A2-4557829C0131\}/);
});

test('Installer preserves the installation scope and never deletes teacher data',()=>{
 const setup=get('desktop/setup.iss');
 assert.match(setup,/DefaultDirName=\{localappdata\}\\Programs\\OgretmenAsistani/);
 assert.match(setup,/PrivilegesRequired=lowest/);
 assert.match(setup,/OldInstallationPresent\(\)/);
 assert.match(setup,/if OldInstallationPresent\(\) then/);
 assert.doesNotMatch(setup,/\bDelTree\s*\(|\bDeleteFile\s*\(|\bExec\s*\(/i);
 assert.match(setup,/SetupIconFile=assets\\app\.ico/);
 assert.ok(fs.existsSync(path.join(root,'desktop/assets/app.ico')));
});

test('Electron NSIS migration workflow cannot automatically build on master',()=>{
 const workflow=get('.github/workflows/windows-electron-candidate.yml');
 const header=workflow.split('\npermissions:')[0];
 assert.match(header,/workflow_dispatch:/);
 assert.doesNotMatch(header,/\bpush:/);
 const builder=get('desktop/electron-builder.yml');
 assert.match(builder,/target: nsis/);
 assert.match(builder,/OgretmenAsistani-1\.0\.19-Setup-x64\.exe/);
});

test('Windows build retains Next standalone, static assets and bundled Node',()=>{
 const build=get('build-windows.ps1');
 assert.match(build,/\.next\\standalone/);
 assert.match(build,/\.next\\static/);
 assert.match(build,/standalone 'public'/);
 assert.match(build,/desktop\\electron-builder\.yml/);
 assert.match(build,/resources\\node\.exe/);
 assert.doesNotMatch(build,/npm run dev|next dev/);
});

test('Qwen real-model acceptance checks question generation AND rewriting',()=>{
 const electron=get('desktop/electron/main.cjs');
 const testRunner=get('desktop/Test-ElectronQwen3.ps1');
 assert.match(electron,/--ollama-smoke-test/);
 assert.match(electron,/\/api\/dinleme-soru-yerel/);
 assert.match(electron,/\/api\/dinleme-soru-sadelestir/);
 assert.match(electron,/rewriteAccepted:true/);
 assert.match(electron,/questionCount:5/);
 assert.match(electron,/TEACHER_DESKTOP_LOCAL_AI_HOST/);
 assert.match(electron,/mkdtempSync/);
 assert.match(electron,/fs\.rmSync\(isolatedProfile/);
 assert.match(testRunner,/rewriteAccepted -ne \$true/);
 assert.match(testRunner,/Remove-Item -LiteralPath \$check/);
 assert.match(testRunner,/\$report\.version -ne '1\.0\.19'/);
});
