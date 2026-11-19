"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("Desktop navigation reloads the route document instead of risking stale route CSS",()=>{
 const sidebar=read("app/components/Sidebar.tsx");
 assert.match(sidebar,/<a key=\{item\.href\} href=\{item\.href\}/);
 assert.match(sidebar,/const brand = <a href="\/"/);
 assert.doesNotMatch(sidebar,/import Link from "next\/link"/);
});
test("All AppIcon SVGs have explicit intrinsic dimensions independent of Tailwind",()=>{
 const icon=read("app/components/AppIcon.tsx");
 assert.match(icon,/width=\{dimensions\("w"\)\}/);
 assert.match(icon,/height=\{dimensions\("h"\)\}/);
 assert.match(icon,/viewBox="0 0 24 24"/);
});
test("App shell and brand have backup CSS dimensions",()=>{
 const css=read("app/globals.css");
 assert.match(css,/Desktop shell safety net/);
 assert.match(css,/\.app-shell \.desktop-sidebar \{ display: flex;/);
 assert.match(css,/\.app-sidebar \.brand-mark > svg/);
 assert.match(css,/max-width: 18px/);
});
