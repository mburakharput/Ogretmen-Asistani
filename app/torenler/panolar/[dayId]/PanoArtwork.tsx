import {categoryOf} from "../../../evraklar/araclar/occasion-profiles";
/** Original vector artwork: no external requests, stock assets or font dependencies. */
export default function PanoArtwork({context}:{context:string}){
 const category=categoryOf(Number(context));
 return <svg viewBox="0 0 600 240" role="img" aria-label="Günün temasına uygun özgün pano çizimi" style={{width:"100%",height:220}}>
  <defs><linearGradient id={`art-${context}`}><stop stopColor="#eef2ff"/><stop offset="1" stopColor="#f0fdfa"/></linearGradient></defs>
  <rect width="600" height="240" rx="32" fill={`url(#art-${context})`}/>
  {[60,140,460,540].map((x,i)=><circle key={x} cx={x} cy={50+(i%2)*120} r={15+i*3} fill="#818cf8" opacity=".15"/>)}
  {category==="milli"?<>
   <path d="M220 200V36" stroke="#475569" strokeWidth="9" strokeLinecap="round"/><path d="M225 38Q285 17 345 42T430 38V145Q365 165 310 142T225 145Z" fill="#dc2626"/>
   <circle cx="306" cy="90" r="30" fill="white"/><circle cx="318" cy="84" r="25" fill="#dc2626"/>
   <path d="m358 65 6 17 18 1-14 11 5 17-15-10-15 10 5-17-14-11 18-1Z" fill="white"/>
  </>:category==="cevre"?<>
   <path d="M300 207V104" stroke="#166534" strokeWidth="13" strokeLinecap="round"/>
   <path d="M300 137Q215 141 228 53Q299 54 300 137" fill="#22c55e"/><path d="M301 169Q387 174 379 85Q306 91 301 169" fill="#15803d"/>
   <path d="M310 162 357 111M292 130 248 74" stroke="#bbf7d0" strokeWidth="5"/>
   <path d="M195 212Q300 170 405 212" fill="#86efac"/>
  </>:category==="saglik"?<>
   <path d="M300 192C205 133 199 79 238 60C266 45 291 65 300 86C309 65 334 45 362 60C401 79 395 133 300 192Z" fill="#f43f5e"/>
   <path d="M211 124h52l14-30 23 60 21-38h63" fill="none" stroke="white" strokeWidth="7" strokeLinejoin="round"/>
  </>:category==="bilim"?<>
   <circle cx="300" cy="120" r="17" fill="#0284c7"/>
   {[0,60,120].map(angle=><ellipse key={angle} cx="300" cy="120" rx="112" ry="43" transform={`rotate(${angle} 300 120)`} fill="none" stroke="#38bdf8" strokeWidth="6"/>)}
   <circle cx="409" cy="111" r="11" fill="#0369a1"/>
  </>:category==="okuma"||category==="ogretmen"?<>
   <path d="M300 73Q249 44 204 61v125Q255 170 300 200Q345 170 396 186V61Q351 44 300 73Z" fill="white" stroke="#7c3aed" strokeWidth="7" strokeLinejoin="round"/>
   <path d="M300 74v122M224 98l52 9m-52 20 52 9m-52 20 52 9m49-58 50-9m-50 38 50-9m-50 38 50-9" stroke="#a78bfa" strokeWidth="5" strokeLinecap="round"/>
  </>:<>
   {[220,300,380].map((x,i)=><g key={x}><circle cx={x} cy={80+(i%2)*10} r="24" fill={["#fb923c","#8b5cf6","#14b8a6"][i]}/><path d={`M${x-39} 186v-28q0-39 39-39t39 39v28`} fill={["#fed7aa","#ddd6fe","#99f6e4"][i]}/></g>)}
   <path d="M208 173h184" stroke="#64748b" strokeWidth="5" strokeDasharray="8 8"/>
  </>}
 </svg>;
}
