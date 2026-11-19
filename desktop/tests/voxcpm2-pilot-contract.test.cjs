const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('voice selection is allowlisted',()=>{const s=read('app/dinleme-sinavi/voxcpm2-pilot.ts');assert.match(s,/hasOwnProperty\.call\(PILOT_VOICES/);assert.match(s,/belgesel_hanim/);assert.match(s,/cekici_spiker/);assert.match(s,/tok_anlatici/);});
test('local endpoint denies foreign POST and uses spawn not a shell',()=>{const s=read('app/api/dinleme-vox/route.ts');assert.match(s,/validLocalRequestOrigin/);assert.match(s,/spawn\(executable,args/);assert.doesNotMatch(s,/shell:\s*true/);assert.match(s,/TEACHER_VOX_PYTHON/);assert.match(s,/mkdtemp/);assert.match(s,/finally\{if\(dir\)await rm/);});
test('original audio route is intact',()=>assert.match(read('app/dinleme-sinavi/page.tsx'),/fetch\("\/api\/dinleme-ses"/));
test('pilot audio is opt-in and abortable',()=>{const s=read('app/dinleme-sinavi/page.tsx');assert.match(s,/VoxCPM2 — Deneysel seslendirme/);assert.match(s,/voxAbort\.current\?\.abort\(\)/);assert.match(s,/makeVoxAudio\("wav"\)/);});
