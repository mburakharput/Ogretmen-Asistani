const paths: Record<string, string> = {
 home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
 classes: "M3 5h18v14H3Z M7 9h3m4 0h3M7 13h3m4 0h3 M9 19v3m6-3v3",
 plan: "M5 4h14v17H5Z M8 2v4m8-4v4M8 10h8m-8 4h8m-8 4h5",
 exam: "M5 3h10l4 4v14H5Z M14 3v5h5M8 12h8m-8 4h5",
 transfer: "M4 7h15l-4-4m5 14H5l4 4M19 7v4M5 17v-4",
 guidance: "M12 21s-9-5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 12-9 12Z",
 book: "M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Z M12 5v15",
 documents: "M8 3h11v14H8Z M5 7H3v14h12v-2M11 7h5m-5 4h5",
 events: "M4 21h16M6 21v-8h12v8M5 10h14v3H5Z M12 10V7m0 0a2 2 0 1 0-2-2M10 5v2",
 logout: "M10 3H4v18h6M9 12h12m-4-4 4 4-4 4",
 calendar: "M3 5h18v16H3Z M7 2v6m10-6v6M3 10h18m-14 4h3m4 0h3",
 settings: "M9 3h6l1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
 arrow: "M5 12h14m-6-6 6 6-6 6",
 menu: "M4 6h16M4 12h16M4 18h16",
};
export default function AppIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={paths[name] ?? paths.documents}/></svg>;
}
