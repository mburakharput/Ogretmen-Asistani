const paths: Record<string, string> = {
 home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
 classes: "M3 5h18v14H3Z M7 9h3m4 0h3M7 13h3m4 0h3 M9 19v3m6-3v3",
 plan: "M5 4h14v17H5Z M8 2v4m8-4v4M8 10h8m-8 4h8m-8 4h5",
 exam: "M5 3h10l4 4v14H5Z M14 3v5h5M8 12h8m-8 4h5",
 transfer: "M4 7h15l-4-4m5 14H5l4 4M19 7v4M5 17v-4",
 guidance: "M12 21s-9-5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 12-9 12Z",
 book: "M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Z M12 5v15",
 maarif: "M4 20V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h13 M12 6.500l1.100 2.200 2.400.4-1.800 1.700.4 2.400-2.100-1.200-2.100 1.200.4-2.400-1.800-1.700 2.400-.4Z",
 outcomes: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9Z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
 documents: "M8 3h11v14H8Z M5 7H3v14h12v-2M11 7h5m-5 4h5",
 events: "M4 21h16M6 21v-8h12v8M5 10h14v3H5Z M12 10V7m0 0a2 2 0 1 0-2-2M10 5v2",
 flag: "M5 21V4 M5 4h12l-2.500 4L17 12H5",
 board: "M3 4h18v12H3Z M8 21l4-5 4 5 M7 8h6m-6 4h10",
 users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M3 20c0-3.300 2.700-5.500 6-5.500s6 2.200 6 5.500 M16 6a2.500 2.500 0 0 1 0 5 M18 15c2 .6 3 2.200 3 5",
 chart: "M4 20V11m5 9V4m5 16v-7m5 7V8",
 list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
 shield: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6Z M9 12l2 2 4-4",
 mail: "M3 6h18v12H3Z M3 7l9 6 9-6",
 pen: "M4 20l4-1 11-11-3-3L5 16Z M14 6l3 3",
 folder: "M3 6h6l2 2h10v11H3Z",
 bookmark: "M6 3h12v18l-6-4-6 4Z",
 toolbox: "M3 8h18v12H3Z M9 8V5h6v3 M3 13h18",
 map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2Z M9 4v14m6-12v14",
 star: "M12 3l2.600 5.500 6 .9-4.400 4.200 1 6L12 16.800 6.800 19.600l1-6L3.400 9.400l6-.9Z",
 clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7v5l3 2",
 logout: "M10 3H4v18h6M9 12h12m-4-4 4 4-4 4",
 calendar: "M3 5h18v16H3Z M7 2v6m10-6v6M3 10h18m-14 4h3m4 0h3",
 settings: "M9 3h6l1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
 arrow: "M5 12h14m-6-6 6 6-6 6",
 search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z M21 21l-4.35-4.35",
 menu: "M4 6h16M4 12h16M4 18h16",
};
// Each icon pairs a distinct glyph with its own hue; color never carries meaning alone.
const tones: Record<string, [string, string]> = {
 home: ["#4667dc", "#edf2ff"], calendar: ["#0e7490", "#cffafe"], classes: ["#0369a1", "#e0f2fe"], plan: ["#047857", "#d1fae5"],
 outcomes: ["#15803d", "#dcfce7"], exam: ["#b45309", "#fef3c7"], transfer: ["#0f766e", "#ccfbf1"], guidance: ["#be185d", "#fce7f3"],
 maarif: ["#6d28d9", "#ede9fe"], book: ["#c2410c", "#ffedd5"], documents: ["#475569", "#e2e8f0"], events: ["#b91c1c", "#fee2e2"],
 flag: ["#9f1239", "#ffe4e6"], board: ["#a21caf", "#fae8ff"], users: ["#4d7c0f", "#ecfccb"], chart: ["#1d4ed8", "#dbeafe"],
 list: ["#334155", "#f1f5f9"], shield: ["#3730a3", "#e0e7ff"], mail: ["#9a3412", "#fff7ed"], pen: ["#0f766e", "#f0fdfa"],
 folder: ["#a16207", "#fef9c3"], bookmark: ["#7c3aed", "#f5f3ff"], toolbox: ["#92400e", "#ffedd5"], map: ["#166534", "#bbf7d0"], star: ["#a16207", "#fef08a"], clock: ["#7e22ce", "#f3e8ff"], settings: ["#374151", "#e5e7eb"], logout: ["#6b7280", "#f3f4f6"],
};
export function iconTone(name: string) {
 const [color, background] = tones[name] ?? tones.documents;
 return { color, background };
}
export default function AppIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
 // Explicit SVG dimensions survive a missing/delayed Tailwind stylesheet in a packaged Electron window.
 const tokens=className.split(/\s+/);
 const dimensions=(axis: "h"|"w")=>{
  const css=tokens.find(token=>token.startsWith(`${axis}-`));
  const fixed=css?.match(/^[hw]-\[(\d+)px\]$/);
  if(fixed)return Math.min(96,Math.max(12,Number(fixed[1])));
  const scale=css?.match(/^[hw]-(\d+)$/);
  return scale?Math.min(96,Math.max(12,Number(scale[1])*4)):20;
 };
 return <svg aria-hidden="true" width={dimensions("w")} height={dimensions("h")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={paths[name] ?? paths.documents}/></svg>;
}
