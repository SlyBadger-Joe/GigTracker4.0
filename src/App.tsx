import { useState, useEffect, useMemo, useRef } from "react";

const PLATFORMS = ["DoorDash","Instacart","UberEats","GrubHub"];
const EXPENSE_CATS = ["Gas","Phone","Insurance","Maintenance","Car Wash","Parking","Tolls","Other"];
const PIE_COLORS = ["#E8274B","#43B02A","#6366f1","#f59e0b","#14b8a6"];
const PCOLORS:Record<string,string> = { DoorDash:"#E8274B", Instacart:"#43B02A", UberEats:"#ffffff", GrubHub:"#F97316" };
const TABS = ["Dashboard","Log Entry","Expenses","Mileage","Tax","History","Export"];
const TICONS:Record<string,string> = { Dashboard:"📊","Log Entry":"➕",Expenses:"💸",Mileage:"📍",Tax:"📋",History:"📅",Export:"📄" };

const fmt = (n:number) => `$${Number(n||0).toFixed(2)}`;
const today = () => new Date().toISOString().split("T")[0];
const calcH = (a:string,b:string) => { if(!a||!b) return 0; const [h1,m1]=a.split(":").map(Number),[h2,m2]=b.split(":").map(Number); return Math.max(0,(h2*60+m2-(h1*60+m1))/60); };
const fmtT = (d:Date) => d.toTimeString().slice(0,5);
const p2 = (n:number) => String(n).padStart(2,"0");
const fmtE = (s:number) => `${p2(Math.floor(s/3600))}:${p2(Math.floor((s%3600)/60))}:${p2(s%60)}`;
const mLbl = (d:string) => { const [y,m]=d.split("-"); return new Date(Number(y),Number(m)-1,1).toLocaleString("default",{month:"long",year:"numeric"}); };

const newPR = () => ({ id:Date.now()+Math.random(), platform:"DoorDash", earnings:"", trips:"" });
const newEnt = () => ({ date:today(), clockIn:"", clockOut:"", odomStart:"", odomEnd:"", miles:"", platforms:[newPR()], notes:"" });
const newExp = () => ({ date:today(), category:"Gas", amount:"", note:"", ppg:"", gallons:"" });
const newMi = () => ({ date:today(), miles:"", note:"" });

const getPSty = (pl:string, sel:boolean):React.CSSProperties => {
  if(!sel) return {border:"1px solid #475569",color:"#94a3b8",background:"transparent"};
  switch(pl){
    case "DoorDash":  return {border:"1px solid #ef4444",color:"#fca5a5",background:"rgba(239,68,68,0.2)"};
    case "Instacart": return {border:"1px solid #22c55e",color:"#86efac",background:"rgba(34,197,94,0.2)"};
    case "UberEats":  return {border:"1px solid #e2e8f0",color:"#ffffff",background:"rgba(0,0,0,0.6)"};
    case "GrubHub":   return {border:"1px solid #f97316",color:"#fdba74",background:"rgba(249,115,22,0.2)"};
    default: return {border:"1px solid #475569",color:"#94a3b8",background:"transparent"};
  }
};

/* ── Bar Chart ── */
function BarChart({ data, color="#E8274B" }:{ data:{label:string,value:number,segments?:{color:string,value:number}[]}[], color?:string }) {
  if(!data.length) return null;
  const max=Math.max(...data.map(d=>d.value),1);
  return (
    <div className="flex items-end gap-1 h-32">
      {data.map((d,i)=>(
        <div key={i} className="flex flex-col items-center flex-1 h-full justify-end gap-1">
          <div style={{fontSize:9,color:"#64748b"}}>{d.value>0?`${d.value.toFixed(0)}`:""}</div>
          <div className="w-full rounded-t-sm overflow-hidden flex flex-col-reverse" style={{height:`${Math.max(4,(d.value/max)*80)}%`}}>
            {d.segments&&d.segments.length>0
              ? d.segments.filter(s=>s.value>0).map((seg,si)=>(
                  <div key={si} style={{height:`${(seg.value/d.value)*100}%`,background:seg.color,minHeight:2}}/>
                ))
              : <div className="w-full h-full" style={{background:color}}/>
            }
          </div>
          <div style={{fontSize:9,color:"#64748b"}}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Donut Chart ── */
function DonutChart({ data }:{ data:{name:string,value:number,color:string}[] }) {
  const total=data.reduce((s,d)=>s+d.value,0);
  if(!total) return null;
  let cum=0;
  const size=120,cx=60,cy=60,r=45,ir=28;
  const slices=data.map(d=>{
    const pct=d.value/total,start=cum*2*Math.PI-Math.PI/2;
    cum+=pct;
    const end=cum*2*Math.PI-Math.PI/2;
    const x1=cx+r*Math.cos(start),y1=cy+r*Math.sin(start),x2=cx+r*Math.cos(end),y2=cy+r*Math.sin(end);
    const ix1=cx+ir*Math.cos(start),iy1=cy+ir*Math.sin(start),ix2=cx+ir*Math.cos(end),iy2=cy+ir*Math.sin(end);
    return {...d,pct,path:`M${x1},${y1} A${r},${r} 0 ${pct>0.5?1:0},1 ${x2},${y2} L${ix2},${iy2} A${ir},${ir} 0 ${pct>0.5?1:0},0 ${ix1},${iy1} Z`};
  });
  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>{slices.map((s,i)=><path key={i} d={s.path} fill={s.color}/>)}</svg>
      <div className="flex flex-col gap-1.5">
        {slices.map((s,i)=>(
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{background:s.color}}/>
            <span style={{color:"#e2e8f0",fontWeight:600}}>{s.name}</span>
            <span style={{color:"#94a3b8"}}>{fmt(s.value)} ({(s.pct*100).toFixed(0)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Line Chart ── */
function LineChart({ data }:{ data:{label:string,value:number}[] }) {
  if(data.length<2) return null;
  const max=Math.max(...data.map(d=>d.value),1),min=Math.min(...data.map(d=>d.value),0),range=max-min||1;
  const w=300,h=80,p=10;
  const pts=data.map((d,i)=>({x:p+(i/(data.length-1))*(w-p*2),y:h-p-((d.value-min)/range)*(h-p*2)}));
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h+20}`} className="w-full" style={{minWidth:200}}>
        <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#E8274B"/><stop offset="100%" stopColor="#f59e0b"/></linearGradient></defs>
        <polyline fill="none" stroke="url(#lg)" strokeWidth="2.5" points={pts.map(pt=>`${pt.x},${pt.y}`).join(" ")}/>
        {pts.map((pt,i)=><circle key={i} cx={pt.x} cy={pt.y} r="3" fill="#E8274B"/>)}
        {data.filter((_,i)=>i===0||i===data.length-1||i===Math.floor(data.length/2)).map(d=>{
          const idx=data.indexOf(d);
          return <text key={idx} x={pts[idx].x} y={h+15} textAnchor="middle" fontSize="8" fill="#64748b">{d.label}</text>;
        })}
      </svg>
    </div>
  );
}

/* ── Daily Summary Card Modal ── */
function SummaryCard({ entry, expenses, irsRate, onClose, onSave }:any) {
  const earn=(entry.platforms||[]).reduce((s:number,r:any)=>s+Number(r.earnings||0),0);
  const trips=(entry.platforms||[]).reduce((s:number,r:any)=>s+Number(r.trips||0),0);
  const hrs=calcH(entry.clockIn,entry.clockOut);
  const mi=entry.odomStart&&entry.odomEnd?Math.max(0,Number(entry.odomEnd)-Number(entry.odomStart)):Number(entry.miles||0);
  const miDed=mi*irsRate;
  const dayExp=expenses.filter((e:any)=>e.date===entry.date).reduce((s:number,e:any)=>s+Number(e.amount),0);
  const net=earn-dayExp;
  const seAdj=net*0.9235,seTax=Math.max(0,seAdj*0.153),seDed=seTax/2;
  const taxable=Math.max(0,net-miDed-seDed),incTax=taxable*0.15,taxEst=seTax+incTax;
  const afterTax=Math.max(0,earn-taxEst);
  const grossHr=hrs>0?earn/hrs:0;
  const netHr=hrs>0?afterTax/hrs:0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div className="rounded-t-3xl w-full max-h-screen overflow-y-auto" style={{background:"#0f172a"}}>
        <div className="sticky top-0 flex justify-between items-center px-5 py-4 border-b border-slate-700" style={{background:"#0f172a"}}>
          <h2 className="font-black text-white text-base">📋 Shift Summary</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400" style={{background:"#334155"}}>✕</button>
        </div>

        {/* Card content */}
        <div className="p-5" id="summary-card-content">
          {/* Header */}
          <div className="rounded-2xl p-4 mb-3" style={{background:"linear-gradient(135deg,#1e293b,#0f172a)",border:"1px solid #334155"}}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-white font-black text-lg">🚗 Gig Tracker</p>
                <p className="text-slate-400 text-xs">Daily Shift Summary</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-sm">{entry.date}</p>
                {entry.clockIn&&entry.clockOut&&<p className="text-slate-400 text-xs">{entry.clockIn} – {entry.clockOut}</p>}
              </div>
            </div>

            {/* Platform badges */}
            <div className="flex flex-wrap gap-2 mb-3">
              {(entry.platforms||[]).map((r:any,i:number)=>(
                <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" style={{background:`${PCOLORS[r.platform]||"#6366f1"}22`,border:`1px solid ${PCOLORS[r.platform]||"#6366f1"}`,color:PCOLORS[r.platform]||"#6366f1"}}>
                  {r.platform}: {`${Number(r.earnings||0).toFixed(2)}`} · {r.trips||0} trips
                </div>
              ))}
            </div>

            {/* Big earning number */}
            <div className="text-center py-3 rounded-xl mb-1" style={{background:"rgba(232,39,75,0.1)",border:"1px solid rgba(232,39,75,0.3)"}}>
              <p className="text-xs text-slate-400 mb-1">Total Earned</p>
              <p className="text-4xl font-black" style={{color:"#E8274B"}}>{`${earn.toFixed(2)}`}</p>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              {l:"Hours Worked", v:hrs>0?`${hrs.toFixed(1)}h`:"—", c:"text-purple-400"},
              {l:"Total Trips", v:trips, c:"text-slate-200"},
              {l:"Gross $/hr", v:grossHr>0?`${grossHr.toFixed(2)}`:"—", c:"text-green-400"},
              {l:"Net $/hr (after tax)", v:netHr>0?`${netHr.toFixed(2)}`:"—", c:"text-blue-400"},
              {l:"Miles Driven", v:mi>0?`${mi.toFixed(1)} mi`:"—", c:"text-slate-200"},
              {l:"Mile Deduction", v:mi>0?`${miDed.toFixed(2)}`:"—", c:"text-yellow-400"},
              {l:"Day Expenses", v:`${dayExp.toFixed(2)}`, c:"text-red-400"},
              {l:"Tax Estimate", v:`${taxEst.toFixed(2)}`, c:"text-orange-400"},
            ].map(s=>(
              <div key={s.l} className="rounded-xl p-3" style={{background:"#1e293b"}}>
                <p className="text-xs text-slate-500">{s.l}</p>
                <p className={`text-base font-black mt-0.5 ${s.c}`}>{s.v}</p>
              </div>
            ))}
          </div>

          {/* After tax take home */}
          <div className="rounded-xl p-3 mb-3 flex justify-between items-center" style={{background:"rgba(34,197,94,0.1)",border:"1px solid rgba(34,197,94,0.3)"}}>
            <div>
              <p className="text-xs text-slate-400">Take Home (after tax & expenses)</p>
              <p className="text-2xl font-black text-green-400">{`${afterTax.toFixed(2)}`}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>

          {/* Notes */}
          {entry.notes&&(
            <div className="rounded-xl p-3 mb-3" style={{background:"#1e293b"}}>
              <p className="text-xs text-slate-500 mb-1">📝 Notes</p>
              <p className="text-sm text-slate-300 italic">"{entry.notes}"</p>
            </div>
          )}
        </div>

        <div className="px-5 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 border border-slate-600 text-slate-300 rounded-xl py-3 text-sm font-semibold" style={{background:"#334155"}}>Close</button>
          <button onClick={()=>onSave({...entry,summaryViewed:true})} className="flex-1 text-white rounded-xl py-3 text-sm font-bold" style={{background:"#E8274B"}}>💾 Save Summary</button>
        </div>
      </div>
    </div>
  );
}

/* ── Edit Expense Modal ── */
function EditExpModal({ expense, onSave, onClose }:any) {
  const [s,setS]=useState({...expense});
  const auto=s.ppg&&s.gallons?(Number(s.ppg)*Number(s.gallons)).toFixed(2):null;
  const inp="w-full border border-slate-600 rounded-xl px-3 py-2.5 text-sm focus:outline-none bg-slate-700 text-white placeholder-slate-400";
  const lbl="block text-xs font-semibold text-slate-400 mb-1";
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div className="rounded-t-3xl w-full max-h-screen overflow-y-auto" style={{background:"#1e293b"}}>
        <div className="sticky top-0 flex justify-between items-center px-5 py-4 border-b border-slate-700" style={{background:"#1e293b"}}>
          <h2 className="font-bold text-white">Edit Expense</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400" style={{background:"#334155"}}>✕</button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>Date</label><input type="date" className={inp} value={s.date} onChange={e=>setS((p:any)=>({...p,date:e.target.value}))}/></div>
            <div><label className={lbl}>Category</label><select className={inp} value={s.category} onChange={e=>setS((p:any)=>({...p,category:e.target.value}))}>{EXPENSE_CATS.map(c=><option key={c}>{c}</option>)}</select></div>
          </div>
          {s.category==="Gas"&&(
            <div className="rounded-xl p-3 space-y-2" style={{background:"#0f172a"}}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">⛽ Gas Details</p>
              <div className="grid grid-cols-2 gap-2">
                <div><label className={lbl}>Price/Gallon ($)</label><input type="number" placeholder="3.29" step="0.001" className={inp} value={s.ppg||""} onChange={e=>{const v=e.target.value;setS((p:any)=>({...p,ppg:v,amount:v&&p.gallons?(Number(v)*Number(p.gallons)).toFixed(2):p.amount}))}}/></div>
                <div><label className={lbl}>Gallons</label><input type="number" placeholder="12.5" step="0.1" className={inp} value={s.gallons||""} onChange={e=>{const v=e.target.value;setS((p:any)=>({...p,gallons:v,amount:v&&p.ppg?(Number(v)*Number(p.ppg)).toFixed(2):p.amount}))}}/></div>
              </div>
              {auto&&<p className="text-xs font-semibold" style={{color:"#E8274B"}}>Total: ${auto}</p>}
            </div>
          )}
          <div><label className={lbl}>Total Amount ($)</label><input type="number" placeholder="0.00" className={inp} value={s.amount} onChange={e=>setS((p:any)=>({...p,amount:e.target.value}))}/></div>
          <div><label className={lbl}>Note (optional)</label><input type="text" placeholder="Description" className={inp} value={s.note||""} onChange={e=>setS((p:any)=>({...p,note:e.target.value}))}/></div>
        </div>
        <div className="p-4 border-t border-slate-700 flex gap-3">
          <button onClick={onClose} className="flex-1 border border-slate-600 text-slate-300 rounded-xl py-3 text-sm font-semibold" style={{background:"#334155"}}>Cancel</button>
          <button onClick={()=>onSave(s)} className="flex-1 text-white rounded-xl py-3 text-sm font-bold" style={{background:"#E8274B"}}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

/* ── Edit Shift Modal ── */
function EditShiftModal({ shift, onSave, onClose, irsRate }:any) {
  const [s,setS]=useState({...shift,platforms:shift.platforms.map((p:any)=>({...p,id:p.id||Math.random()}))});
  const inp="w-full border border-slate-600 rounded-xl px-3 py-2.5 text-sm focus:outline-none bg-slate-700 text-white placeholder-slate-400";
  const lbl="block text-xs font-semibold text-slate-400 mb-1";
  const oMi=s.odomStart&&s.odomEnd?Math.max(0,Number(s.odomEnd)-Number(s.odomStart)):null;
  const uR=(id:any,f:string,v:any)=>setS((p:any)=>({...p,platforms:p.platforms.map((r:any)=>r.id===id?{...r,[f]:v}:r)}));
  const aR=()=>{const used=s.platforms.map((r:any)=>r.platform);const next=PLATFORMS.find(p=>!used.includes(p))||PLATFORMS[0];setS((p:any)=>({...p,platforms:[...p.platforms,{...newPR(),platform:next}]}))};
  const rR=(id:any)=>setS((p:any)=>({...p,platforms:p.platforms.filter((r:any)=>r.id!==id)}));
  const tot=s.platforms.reduce((x:number,r:any)=>x+Number(r.earnings||0),0);
  const tr=s.platforms.reduce((x:number,r:any)=>x+Number(r.trips||0),0);
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-end justify-center">
      <div className="rounded-t-3xl w-full max-h-screen overflow-y-auto" style={{background:"#1e293b"}}>
        <div className="sticky top-0 flex justify-between items-center px-5 py-4 border-b border-slate-700" style={{background:"#1e293b"}}>
          <h2 className="font-bold text-white">Edit Shift</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400" style={{background:"#334155"}}>✕</button>
        </div>
        <div className="p-5 space-y-4">
          <div><label className={lbl}>Date</label><input type="date" className={inp} value={s.date} onChange={e=>setS((p:any)=>({...p,date:e.target.value}))}/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>Clock In</label><input type="time" className={inp} value={s.clockIn} onChange={e=>setS((p:any)=>({...p,clockIn:e.target.value}))}/></div>
            <div><label className={lbl}>Clock Out</label><input type="time" className={inp} value={s.clockOut} onChange={e=>setS((p:any)=>({...p,clockOut:e.target.value}))}/></div>
          </div>
          {s.clockIn&&s.clockOut&&<p className="text-xs text-slate-400">⏱ {calcH(s.clockIn,s.clockOut).toFixed(2)}h</p>}
          <div className="rounded-xl p-3 space-y-2" style={{background:"#0f172a"}}>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">📍 Odometer</p>
            <div className="grid grid-cols-2 gap-2">
              <div><label className={lbl}>Start</label><input type="number" className={inp} value={s.odomStart} onChange={e=>setS((p:any)=>({...p,odomStart:e.target.value}))}/></div>
              <div><label className={lbl}>End</label><input type="number" className={inp} value={s.odomEnd} onChange={e=>setS((p:any)=>({...p,odomEnd:e.target.value}))}/></div>
            </div>
            {oMi!==null?<p className="text-xs font-semibold" style={{color:"#f59e0b"}}>🚗 {oMi.toFixed(1)} mi → {fmt(oMi*irsRate)}</p>:<div><label className={lbl}>Manual Miles</label><input type="number" className={inp} value={s.miles} onChange={e=>setS((p:any)=>({...p,miles:e.target.value}))}/></div>}
          </div>
          <div className="rounded-xl p-3 space-y-3" style={{background:"#0f172a"}}>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">💰 Earnings</p>
            {s.platforms.map((row:any)=>(
              <div key={row.id} className="rounded-xl border border-slate-600 p-3 space-y-2" style={{background:"#1e293b"}}>
                <div className="flex items-start justify-between gap-2">
                  <div className="grid grid-cols-2 gap-1.5 flex-1">
                    {PLATFORMS.map(pl=><button key={pl} onClick={()=>uR(row.id,"platform",pl)} className="px-2 py-1.5 rounded-full text-xs font-bold transition" style={getPSty(pl,row.platform===pl)}>{pl}</button>)}
                  </div>
                  {s.platforms.length>1&&<button onClick={()=>rR(row.id)} className="text-slate-500 flex-shrink-0 mt-1">✕</button>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className={lbl}>Earnings ($)</label><input type="number" placeholder="0.00" className={inp} value={row.earnings} onChange={e=>uR(row.id,"earnings",e.target.value)}/></div>
                  <div><label className={lbl}>Trips</label><input type="number" placeholder="0" className={inp} value={row.trips} onChange={e=>uR(row.id,"trips",e.target.value)}/></div>
                </div>
              </div>
            ))}
            {s.platforms.length<PLATFORMS.length&&<button onClick={aR} className="w-full border-2 border-dashed border-slate-600 rounded-xl py-2 text-xs font-bold text-slate-400">+ Add Platform</button>}
            <div className="flex justify-between items-center pt-2 border-t border-slate-700">
              <span className="text-xs font-bold text-slate-400">Total</span>
              <span className="font-black text-green-400">{fmt(tot)} · {tr} trip{tr!==1?"s":""}</span>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-slate-700 flex gap-3">
          <button onClick={onClose} className="flex-1 border border-slate-600 text-slate-300 rounded-xl py-3 text-sm font-semibold" style={{background:"#334155"}}>Cancel</button>
          <button onClick={()=>{const miles=oMi!==null?String(oMi):s.miles;onSave({...s,miles})}} className="flex-1 text-white rounded-xl py-3 text-sm font-bold" style={{background:"#E8274B"}}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

/* ── Export Tab ── */
function ExportTab({ entries, expenses, monthlyBreakdown, irsRate, setIrsRate, handleBackup, handleRestore }:any) {
  const [selM,setSelM]=useState<string[]>([]);
  const [editIrs,setEditIrs]=useState(false);
  const [irsInput,setIrsInput]=useState("");
  const toggle=(k:string)=>setSelM(p=>p.includes(k)?p.filter(x=>x!==k):[...p,k]);
  const f=(n:number)=>`$${Number(n||0).toFixed(2)}`;

  const genPDF=()=>{
    const mons=monthlyBreakdown.filter((m:any)=>selM.includes(m.key));
    if(!mons.length){alert("Please select at least one month.");return;}
    const tot=mons.reduce((a:any,m:any)=>({earnings:a.earnings+m.earnings,expenses:a.expenses+m.expenses,miles:a.miles+m.miles,hours:a.hours+m.hours,trips:a.trips+m.trips,shifts:a.shifts+m.shifts}),{earnings:0,expenses:0,miles:0,hours:0,trips:0,shifts:0});
    const tn=tot.earnings-tot.expenses,tmd=tot.miles*irsRate;
    const sa=tn*0.9235,st=Math.max(0,sa*0.153),sd=st/2,tx=Math.max(0,tn-tmd-sd),it=tx*0.15,tt=st+it;
    const secs=mons.map((m:any)=>{
      const net=m.earnings-m.expenses;
      const ms=entries.filter((e:any)=>e.date.startsWith(m.key));
      const mx=expenses.filter((e:any)=>e.date.startsWith(m.key));
      const sr=ms.length?ms.map((e:any)=>{const earn=(e.platforms||[]).reduce((s:number,r:any)=>s+Number(r.earnings||0),0);const mi=e.odomStart&&e.odomEnd?Math.max(0,Number(e.odomEnd)-Number(e.odomStart)):Number(e.miles||0);const h=calcH(e.clockIn,e.clockOut),tr=(e.platforms||[]).reduce((s:number,r:any)=>s+Number(r.trips||0),0);const pl=(e.platforms||[]).map((r:any)=>`${r.platform}: ${f(r.earnings||0)} (${r.trips||0} trips)`).join(" | ");return`<tr><td>${e.date}</td><td>${pl}</td><td>${f(earn)}</td><td>${tr}</td><td>${h>0?h.toFixed(1)+"h":"—"}</td><td>${mi>0?mi.toFixed(1)+" mi":"—"}</td></tr>`}).join(""):`<tr><td colspan="6" style="color:#aaa;text-align:center">No shifts</td></tr>`;
      const xr=mx.length?mx.map((e:any)=>`<tr><td>${e.date}</td><td>${e.category}</td><td>${e.note||"—"}</td><td>${f(e.amount)}</td></tr>`).join(""):`<tr><td colspan="4" style="color:#aaa;text-align:center">No expenses</td></tr>`;
      return`<div style="margin-bottom:36px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #e5e7eb"><h2 style="font-size:17px;font-weight:800">${mLbl(m.key+"-01")}</h2><div style="font-weight:800;color:${net>=0?"#16a34a":"#dc2626"}">${f(net)} net</div></div><table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:8px"><thead><tr><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Date</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Platforms</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Earnings</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Trips</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Hours</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Miles</th></tr></thead><tbody>${sr}</tbody></table><h3 style="font-size:11px;text-transform:uppercase;color:#6b7280;margin:10px 0 6px">Expenses</h3><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Date</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Category</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Note</th><th style="text-align:left;padding:6px;background:#f9fafb;border-bottom:1px solid #e5e7eb">Amount</th></tr></thead><tbody>${xr}</tbody></table></div>`;
    }).join("");
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Gig Tracker Report</title><style>body{font-family:-apple-system,sans-serif;padding:40px;color:#111;font-size:13px}td{padding:5px 6px;border-bottom:1px solid #f3f4f6}</style></head><body><h1 style="font-size:22px;font-weight:900;margin-bottom:4px">🚗 Gig Tracker Report</h1><p style="color:#9ca3af;font-size:12px;margin-bottom:24px">Generated ${new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</p><div style="background:#f9fafb;border-radius:12px;padding:18px;margin-bottom:24px;border:1px solid #e5e7eb"><h2 style="font-size:14px;font-weight:800;margin-bottom:12px">Overall Summary</h2><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px"><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Gross</div><div style="font-size:14px;font-weight:800;color:#16a34a">${f(tot.earnings)}</div></div><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Expenses</div><div style="font-size:14px;font-weight:800;color:#dc2626">${f(tot.expenses)}</div></div><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Net</div><div style="font-size:14px;font-weight:800;color:${tn>=0?"#2563eb":"#dc2626"}">${f(tn)}</div></div><div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:9px"><div style="font-size:10px;color:#9ca3af">Mile Ded.</div><div style="font-size:14px;font-weight:800;color:#d97706">${f(tmd)}</div></div></div><div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:12px"><h3 style="font-size:12px;font-weight:700;color:#92400e;margin-bottom:8px">Tax Estimate</h3><div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #fef3c7"><span>SE Tax (15.3%)</span><span>${f(st)}</span></div><div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid #fef3c7"><span>Income Tax (15%)</span><span>${f(it)}</span></div><div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;font-weight:700"><span>Total Tax Est.</span><span style="color:#dc2626">${f(tt)}</span></div></div></div><hr style="border:none;border-top:2px solid #e5e7eb;margin:24px 0"/>${secs}<p style="text-align:center;color:#9ca3af;font-size:11px;margin-top:32px">⚠️ Tax estimates for reference only.</p></body></html>`;
    const w=window.open("","_blank");
    if(!w){alert("⚠️ Popup blocked! Please allow popups for this site in your browser's address bar, then try again.");return;}
    w.document.write(html);w.document.close();w.onload=()=>{w.focus();w.print()};
  };

  return (
    <div className="space-y-3 pb-24">
      {/* IRS Rate */}
      <div className="rounded-2xl border border-slate-700 p-4" style={{background:"#1e293b"}}>
        <h2 className="font-bold text-white mb-1">⚙️ IRS Mileage Rate</h2>
        <p className="text-xs text-slate-400 mb-3">Current: <span className="text-yellow-400 font-bold">${irsRate}/mile</span> — updated annually by the IRS</p>
        {editIrs?(
          <div className="flex gap-2">
            <input type="number" step="0.001" placeholder="e.g. 0.67" className="flex-1 border border-slate-600 rounded-xl px-3 py-2 text-sm bg-slate-700 text-white" value={irsInput} onChange={e=>setIrsInput(e.target.value)} autoFocus/>
            <button onClick={()=>{setIrsRate(Number(irsInput)||0.67);setEditIrs(false);}} className="px-4 py-2 rounded-xl text-white text-sm font-bold" style={{background:"#E8274B"}}>Save</button>
            <button onClick={()=>setEditIrs(false)} className="px-3 py-2 rounded-xl text-slate-300 text-sm" style={{background:"#334155"}}>✕</button>
          </div>
        ):(
          <button onClick={()=>{setIrsInput(String(irsRate));setEditIrs(true);}} className="w-full py-2.5 rounded-xl text-sm font-bold text-slate-300" style={{background:"#334155"}}>Edit Rate</button>
        )}
      </div>

      {/* Backup & Restore */}
      <div className="rounded-2xl border border-slate-700 p-4" style={{background:"#1e293b"}}>
        <h2 className="font-bold text-white mb-1">💾 Backup & Restore</h2>
        <p className="text-xs text-slate-400 mb-4">Save your data as a file or restore from a backup. Use this when switching devices or clearing your browser.</p>
        <button onClick={handleBackup} className="w-full py-3 rounded-xl text-white font-bold text-sm mb-3" style={{background:"#E8274B"}}>⬇️ Download Backup</button>
        <label className="w-full py-3 rounded-xl text-slate-300 font-bold text-sm flex items-center justify-center cursor-pointer" style={{background:"#334155"}}>
          ⬆️ Restore from Backup
          <input type="file" accept=".json" className="hidden" onChange={handleRestore}/>
        </label>
        <p className="text-xs text-slate-500 text-center mt-2">⚠️ Restoring will replace all current data.</p>
      </div>

      {/* PDF Export */}
      <div className="rounded-2xl border border-slate-700 p-4" style={{background:"#1e293b"}}>
        <h2 className="font-bold text-white mb-1">📄 Export PDF Report</h2>
        <p className="text-xs text-slate-400 mb-4">Select months to include.</p>
        <div className="flex gap-2 mb-3">
          <button onClick={()=>setSelM(monthlyBreakdown.map((m:any)=>m.key))} className="px-3 py-1.5 text-xs font-semibold rounded-full text-slate-300" style={{background:"#334155"}}>Select All</button>
          <button onClick={()=>setSelM([])} className="px-3 py-1.5 text-xs font-semibold rounded-full text-slate-300" style={{background:"#334155"}}>Clear</button>
        </div>
        {monthlyBreakdown.length===0?<p className="text-slate-400 text-sm text-center py-6">No data yet.</p>:(
          <div className="space-y-2 mb-4">
            {monthlyBreakdown.map((m:any)=>{
              const net=m.earnings-m.expenses,sel=selM.includes(m.key);
              return (
                <button key={m.key} onClick={()=>toggle(m.key)} className="w-full flex items-center justify-between px-4 py-3 rounded-xl border transition text-left" style={{background:sel?"#E8274B":"#0f172a",borderColor:sel?"#E8274B":"#334155"}}>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{borderColor:sel?"white":"#475569",background:sel?"white":"transparent"}}>
                      {sel&&<div className="w-2.5 h-2.5 rounded-full" style={{background:"#E8274B"}}/>}
                    </div>
                    <span className="font-semibold text-sm text-white">{mLbl(m.key+"-01")}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold" style={{color:net>=0?"#4ade80":"#f87171"}}>{fmt(net)} net</div>
                    <div className="text-xs text-slate-400">{m.shifts} shift{m.shifts!==1?"s":""}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {selM.length>0&&<div className="rounded-xl p-3 mb-3 text-xs text-slate-300" style={{background:"#0f172a"}}>{selM.length} month{selM.length!==1?"s":""} selected</div>}
        <button onClick={genPDF} disabled={!selM.length} className="w-full py-3.5 rounded-xl font-bold text-sm text-white" style={{background:selM.length?"#E8274B":"#334155"}}>
          📄 Generate PDF Report
        </button>
        <p className="text-xs text-slate-500 text-center mt-2">Choose "Save as PDF" in the print dialog.</p>
      </div>
    </div>
  );
}

/* ── Main App ── */
export default function App() {
  const [tab,setTab]=useState("Dashboard");

  // Data state
  const [entries,setEntries]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem("gt_entries2")||"[]")}catch{return[]}});
  const [expenses,setExpenses]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem("gt_expenses")||"[]")}catch{return[]}});
  const [mileage,setMileage]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem("gt_mileage")||"[]")}catch{return[]}});

  // Settings state
  const [weeklyGoal,setWeeklyGoal]=useState<number>(()=>{try{return Number(localStorage.getItem("gt_weeklygoal")||"0")}catch{return 0}});
  const [editingGoal,setEditingGoal]=useState(false);
  const [goalInput,setGoalInput]=useState("");
  const [irsRate,setIrsRate]=useState<number>(()=>{try{return Number(localStorage.getItem("gt_irsrate")||"0.67")}catch{return 0.67}});

  const [savedAmount, setSavedAmount] = useState<number>(()=>{try{return Number(localStorage.getItem("gt_saved")||"0")}catch{return 0}});
  const [editingSaved, setEditingSaved] = useState(false);
  const [savedInput, setSavedInput] = useState("");
  const [entry,setEntry]=useState(newEnt());
  const [expense,setExpense]=useState(newExp());
  const [mile,setMile]=useState(newMi());

  const [showSummary, setShowSummary] = useState<any>(null);
  const [savedSummaries, setSavedSummaries] = useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem("gt_summaries")||"[]")}catch{return[]}});

  // UI state
  const [toast,setToast]=useState("");
  const [editShift,setEditShift]=useState<any>(null);
  const [editExp,setEditExp]=useState<any>(null);
  const [statSlide,setStatSlide]=useState(0);
  const [touchX,setTouchX]=useState<number|null>(null);
  const slideLabels=["Today","This Week","This Month","All Time"];
  // Punch state
  const [punched,setPunched]=useState<any>(()=>{try{return JSON.parse(localStorage.getItem("gt_punch2")||"null")}catch{return null}});
  const [elapsed,setElapsed]=useState(0);
  const [odomStart,setOdomStart]=useState("");
  const timerRef=useRef<any>(null);

  // Persist
  useEffect(()=>{localStorage.setItem("gt_entries2",JSON.stringify(entries))},[entries]);
  useEffect(()=>{localStorage.setItem("gt_expenses",JSON.stringify(expenses))},[expenses]);
  useEffect(()=>{localStorage.setItem("gt_mileage",JSON.stringify(mileage))},[mileage]);
  useEffect(()=>{localStorage.setItem("gt_punch2",JSON.stringify(punched))},[punched]);
  useEffect(()=>{localStorage.setItem("gt_summaries",JSON.stringify(savedSummaries))},[savedSummaries]);
  useEffect(()=>{localStorage.setItem("gt_saved",String(savedAmount))},[savedAmount]);
  useEffect(()=>{localStorage.setItem("gt_weeklygoal",String(weeklyGoal))},[weeklyGoal]);
  useEffect(()=>{localStorage.setItem("gt_irsrate",String(irsRate))},[irsRate]);

  // Timer
  useEffect(()=>{
    if(punched){const u=()=>setElapsed(Math.floor((Date.now()-punched.ts)/1000));u();timerRef.current=setInterval(u,1000);}
    else{clearInterval(timerRef.current);setElapsed(0);}
    return()=>clearInterval(timerRef.current);
  },[punched]);

  const showToast=(msg:string)=>{setToast(msg);setTimeout(()=>setToast(""),2500)};
  const punchIn=()=>{const n=new Date();setPunched({ts:Date.now(),time:fmtT(n),date:today(),odomStart});showToast("Clocked in! Have a safe shift 🚗")};
  const punchOut=()=>{const n=new Date();const oE=prompt("Ending odometer (optional, Cancel to skip):","") ||"";setEntry((p:any)=>({...p,date:punched.date,clockIn:punched.time,clockOut:fmtT(n),odomStart:punched.odomStart||odomStart,odomEnd:oE}));setPunched(null);setOdomStart("");setTab("Log Entry");showToast("Punched out! Finish your entry ✅")};

  // Date filters
  const isToday=(d:string)=>d===today();
  const isThisWeek=(d:string)=>{
    const [y,mo,day]=d.split("-").map(Number);
    const dt=new Date(y,mo-1,day);
    const now=new Date();
    const nowDay=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    const dow=nowDay.getDay();
    const mon=new Date(nowDay);mon.setDate(nowDay.getDate()-(dow===0?6:dow-1));
    const sun=new Date(mon);sun.setDate(mon.getDate()+6);
    return dt>=mon&&dt<=sun;
  };
  const isMonth=(d:string)=>{
    const [y,mo]=d.split("-").map(Number);
    const now=new Date();
    return mo-1===now.getMonth()&&y===now.getFullYear();
  };
  const slideF=(d:string)=>statSlide===0?isToday(d):statSlide===1?isThisWeek(d):statSlide===2?isMonth(d):true;

  // Chart data uses ALL entries so dashboard always shows data
  const fE=useMemo(()=>entries,[entries]);
  const fX=useMemo(()=>expenses,[expenses]);
  const fM=useMemo(()=>mileage,[mileage]);
  const allRows=useMemo(()=>fE.flatMap((e:any)=>(e.platforms||[]).map((p:any)=>({...p,date:e.date}))),[fE]);

  // Slide stats
  const sfE=useMemo(()=>entries.filter((e:any)=>slideF(e.date)),[entries,statSlide]);
  const sfX=useMemo(()=>expenses.filter((e:any)=>slideF(e.date)),[expenses,statSlide]);
  const sfM=useMemo(()=>mileage.filter((m:any)=>slideF(m.date)),[mileage,statSlide]);
  const sfRows=useMemo(()=>sfE.flatMap((e:any)=>(e.platforms||[]).map((p:any)=>({...p}))),[sfE]);

  const tEarn=sfRows.reduce((s:number,r:any)=>s+Number(r.earnings||0),0);
  const tExp=sfX.reduce((s:number,e:any)=>s+Number(e.amount),0);
  const eMi=sfE.reduce((s:number,e:any)=>e.odomStart&&e.odomEnd?s+Math.max(0,Number(e.odomEnd)-Number(e.odomStart)):s+Number(e.miles||0),0);
  const tMi=sfM.reduce((s:number,m:any)=>s+Number(m.miles),0)+eMi;
  const mileDed=tMi*irsRate,netP=tEarn-tExp;
  const tHrs=sfE.reduce((s:number,e:any)=>s+calcH(e.clockIn,e.clockOut),0);
  const tTrips=sfRows.reduce((s:number,r:any)=>s+Number(r.trips||0),0);
  const seAdj=netP*0.9235,seTax=Math.max(0,seAdj*0.153),seDed=seTax/2;
  const taxable=Math.max(0,netP-mileDed-seDed),incTax=taxable*0.15,totTax=seTax+incTax;

  // Weekly goal
  const wkRows=useMemo(()=>entries.filter((e:any)=>isThisWeek(e.date)).flatMap((e:any)=>(e.platforms||[]).map((p:any)=>({...p}))),[entries]);
  const wkEarn=wkRows.reduce((s:number,r:any)=>s+Number(r.earnings||0),0);
  const goalPct=weeklyGoal>0?Math.min(100,(wkEarn/weeklyGoal)*100):0;

  // Charts
  const byDay=useMemo(()=>{
    const m:any={};
    allRows.forEach((r:any)=>{
      if(!m[r.date])m[r.date]={};
      m[r.date][r.platform]=(m[r.date][r.platform]||0)+Number(r.earnings||0);
    });
    return Object.entries(m).sort().slice(-14).map(([d,plats]:any)=>{
      const total=Object.values(plats).reduce((s:number,v:any)=>s+v,0) as number;
      const segments=PLATFORMS.filter(p=>plats[p]>0).map(p=>({color:PCOLORS[p]||"#6366f1",value:plats[p]}));
      return {label:d.slice(5),value:+total.toFixed(2),segments};
    });
  },[allRows]);
  const byPlat=useMemo(()=>{const m:any={};allRows.forEach((r:any)=>{m[r.platform]=(m[r.platform]||0)+Number(r.earnings||0)});return Object.entries(m).map(([name,value]:any,i)=>({name,value:+value.toFixed(2),color:PCOLORS[name]||PIE_COLORS[i]}));},[allRows]);
  const byExpCat=useMemo(()=>{const m:any={};fX.forEach((e:any)=>{m[e.category]=(m[e.category]||0)+Number(e.amount)});return Object.entries(m).map(([name,value]:any,i)=>({name,value:+value.toFixed(2),color:PIE_COLORS[i%PIE_COLORS.length]}));},[fX]);
  const trendD=useMemo(()=>{const m:any={};allRows.forEach((r:any)=>{m[r.date]=(m[r.date]||0)+Number(r.earnings||0)});let c=0;return Object.entries(m).sort().map(([d,a]:any)=>{c+=a;return{label:d.slice(5),value:+c.toFixed(2)}});},[allRows]);

  const monthly=useMemo(()=>{
    const m:any={};
    entries.forEach((e:any)=>{const k=e.date.slice(0,7);if(!m[k])m[k]={key:k,earnings:0,expenses:0,miles:0,hours:0,trips:0,shifts:0};const earn=(e.platforms||[]).reduce((s:number,r:any)=>s+Number(r.earnings||0),0);const mi=e.odomStart&&e.odomEnd?Math.max(0,Number(e.odomEnd)-Number(e.odomStart)):Number(e.miles||0);m[k].earnings+=earn;m[k].miles+=mi;m[k].hours+=calcH(e.clockIn,e.clockOut);m[k].trips+=(e.platforms||[]).reduce((s:number,r:any)=>s+Number(r.trips||0),0);m[k].shifts+=1;});
    expenses.forEach((e:any)=>{const k=e.date.slice(0,7);if(m[k])m[k].expenses+=Number(e.amount)});
    mileage.forEach((ml:any)=>{const k=ml.date.slice(0,7);if(m[k])m[k].miles+=Number(ml.miles)});
    return Object.values(m).sort((a:any,b:any)=>b.key.localeCompare(a.key));
  },[entries,expenses,mileage]);

  // Entry helpers
  const updRow=(id:any,f:string,v:any)=>setEntry((p:any)=>({...p,platforms:p.platforms.map((r:any)=>r.id===id?{...r,[f]:v}:r)}));
  const addPRow=()=>{const used=entry.platforms.map((r:any)=>r.platform);const next=PLATFORMS.find(p=>!used.includes(p))||PLATFORMS[0];setEntry((p:any)=>({...p,platforms:[...p.platforms,{...newPR(),platform:next}]}))};
  const remPRow=(id:any)=>setEntry((p:any)=>({...p,platforms:p.platforms.filter((r:any)=>r.id!==id)}));
  const sMi=entry.odomStart&&entry.odomEnd?Math.max(0,Number(entry.odomEnd)-Number(entry.odomStart)):null;
  const sTotal=entry.platforms.reduce((s:number,r:any)=>s+Number(r.earnings||0),0);
  const sTrips=entry.platforms.reduce((s:number,r:any)=>s+Number(r.trips||0),0);

  const saveEnt=()=>{
    if(!entry.platforms.some((r:any)=>r.earnings)||!entry.date)return showToast("Please fill in date and earnings.");
    const miles=sMi!==null?String(sMi):entry.miles;
    const saved={...entry,miles,id:Date.now()};
    setEntries((p:any)=>[saved,...p]);
    setShowSummary(saved);
    setEntry(newEnt());
  };
  const saveExp=()=>{if(!expense.amount||!expense.date)return showToast("Fill in date and amount.");setExpenses((p:any)=>[{...expense,id:Date.now()},...p]);setExpense(newExp());showToast("Expense saved!")};
  const saveMi=()=>{if(!mile.miles||!mile.date)return showToast("Fill in date and miles.");setMileage((p:any)=>[{...mile,id:Date.now()},...p]);setMile(newMi());showToast("Mileage saved!")};
  const delEnt=(id:any)=>{if(window.confirm("Delete shift?"))setEntries((p:any)=>p.filter((e:any)=>e.id!==id))};
  const delExp=(id:any)=>{if(window.confirm("Delete?"))setExpenses((p:any)=>p.filter((e:any)=>e.id!==id))};
  const delMi=(id:any)=>{if(window.confirm("Delete?"))setMileage((p:any)=>p.filter((m:any)=>m.id!==id))};
  const saveShEdit=(u:any)=>{setEntries((p:any)=>p.map((e:any)=>e.id===u.id?u:e));setEditShift(null);showToast("Shift updated!")};
  const saveExEdit=(u:any)=>{setExpenses((p:any)=>p.map((e:any)=>e.id===u.id?u:e));setEditExp(null);showToast("Expense updated!")};

  // Backup / Restore
  const handleBackup=()=>{
    const data={entries,expenses,mileage,weeklyGoal,irsRate,exportedAt:new Date().toISOString()};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=`gig-tracker-backup-${today()}.json`;a.click();URL.revokeObjectURL(url);
    showToast("Backup downloaded! ✅");
  };
  const handleRestore=(e:any)=>{
    const file=e.target.files?.[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=(ev)=>{
      try{
        const data=JSON.parse(ev.target?.result as string);
        if(window.confirm("This will replace all current data. Are you sure?")){
          if(data.entries)setEntries(data.entries);
          if(data.expenses)setExpenses(data.expenses);
          if(data.mileage)setMileage(data.mileage);
          if(data.weeklyGoal)setWeeklyGoal(data.weeklyGoal);
          if(data.irsRate)setIrsRate(data.irsRate);
          showToast("Data restored! ✅");
        }
      }catch{showToast("Invalid backup file ❌");}
    };
    reader.readAsText(file);
    e.target.value="";
  };

  // Shared styles
  const bg="#0f172a";
  const cardBg="#1e293b";
  const inp="w-full border border-slate-600 rounded-xl px-3 py-2.5 text-sm focus:outline-none bg-slate-700 text-white placeholder-slate-400";
  const lbl="block text-xs font-semibold text-slate-400 mb-1";
  const card="rounded-2xl border border-slate-700 p-4";

  const SC=({l,v,c}:{l:string,v:any,c:string})=>(
    <div className={card} style={{background:cardBg}}>
      <p className="text-xs font-semibold text-slate-400">{l}</p>
      <p className={`text-xl font-black mt-0.5 ${c}`}>{v}</p>
    </div>
  );

  return (
    <div className="min-h-screen pb-24" style={{background:bg}}>
      {showSummary&&<SummaryCard entry={showSummary} expenses={expenses} irsRate={irsRate} onClose={()=>{setShowSummary(null);showToast("Shift saved! 🎉");}} onSave={(e:any)=>{setSavedSummaries((p:any)=>[{...e,savedAt:new Date().toISOString()},...p.filter((s:any)=>s.id!==e.id)]);setShowSummary(null);showToast("Summary saved! 🎉");}}/>}
      {editShift&&<EditShiftModal shift={editShift} onSave={saveShEdit} onClose={()=>setEditShift(null)} irsRate={irsRate}/>}
      {editExp&&<EditExpModal expense={editExp} onSave={saveExEdit} onClose={()=>setEditExp(null)}/>}
      {toast&&<div className="fixed top-4 left-1/2 -translate-x-1/2 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-40 whitespace-nowrap font-semibold" style={{background:"#E8274B"}}>{toast}</div>}

      {/* Header */}
      <div className="sticky top-0 z-30 px-4 py-3 flex items-center justify-between border-b border-slate-700" style={{background:"#0f172a"}}>
        <div>
          <h1 className="text-lg font-black text-white">🚗 Gig Tracker</h1>
          <p className="text-xs leading-none" style={{color:"#E8274B"}}>Drive Safely and Have Fun</p>
        </div>
        {punched&&<div className="text-xs font-bold px-2 py-1 rounded-full animate-pulse" style={{background:"rgba(232,39,75,0.2)",color:"#E8274B"}}>● LIVE</div>}
      </div>

      <div className="max-w-2xl mx-auto px-3 pt-4 space-y-3">

        {/* ── DASHBOARD ── */}
        {tab==="Dashboard"&&(
          <div className="space-y-3">

            {/* Animated Car Banner */}
            {(()=>{
              const hr=new Date().getHours();
              const isMorn=hr>=5&&hr<12,isAftn=hr>=12&&hr<18,isEvn=hr>=18&&hr<21,isNgt=hr>=21||hr<5;
              const bgG=isMorn?"from-orange-400 to-sky-400":isAftn?"from-sky-400 to-blue-500":isEvn?"from-orange-600 to-purple-800":"from-gray-900 to-slate-800";
              const rc=isMorn||isAftn?"#6b7280":"#1f2937",dc=isMorn||isAftn?"#facc15":"#fbbf24";
              const tl=isMorn?"🌅 Good Morning!":isAftn?"☀️ Good Afternoon!":isEvn?"🌆 Good Evening!":"🌙 Night Shift!";
              const stars=isEvn||isNgt,sun=isMorn||isAftn;
              return(
                <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${bgG} h-28 flex items-center`}>
                  {sun&&<div className="absolute rounded-full" style={{width:36,height:36,background:isMorn?"#fde68a":"#fbbf24",top:isMorn?8:4,right:isMorn?60:80,boxShadow:`0 0 16px 4px ${isMorn?"rgba(253,230,138,0.5)":"rgba(251,191,36,0.4)"}`}}/>}
                  {isNgt&&<div className="absolute" style={{top:8,right:70}}><div className="rounded-full bg-yellow-100" style={{width:28,height:28,boxShadow:"0 0 10px 2px rgba(254,249,195,0.4)"}}/><div className="rounded-full absolute" style={{width:22,height:22,background:"#1e293b",top:2,left:6}}/></div>}
                  {stars&&<div className="absolute top-1 left-0 right-0 flex justify-around px-6">{[...Array(10)].map((_,i)=><div key={i} className="rounded-full bg-white" style={{width:i%3===0?3:2,height:i%3===0?3:2,marginTop:`${(i*5)%14}px`,opacity:0.8}}/>)}</div>}
                  {(isMorn||isAftn)&&<><div className="absolute rounded-full bg-white opacity-70" style={{width:40,height:16,top:14,right:20}}/><div className="absolute rounded-full bg-white opacity-50" style={{width:28,height:12,top:10,right:30}}/><div className="absolute rounded-full bg-white opacity-40" style={{width:32,height:14,top:18,left:80}}/></>}
                  {isEvn&&<><div className="absolute rounded-full opacity-50" style={{width:44,height:16,top:12,right:24,background:"#f97316"}}/><div className="absolute rounded-full opacity-40" style={{width:32,height:12,top:8,right:36,background:"#fb923c"}}/></>}
                  <div className="absolute bottom-0 left-0 right-0 h-8" style={{background:rc}}/>
                  <div className="absolute bottom-3 left-0 right-0 flex gap-4 px-2" style={{animation:"roadScroll 0.6s linear infinite"}}>{[...Array(12)].map((_,i)=><div key={i} className="h-1.5 w-8 rounded-full flex-shrink-0" style={{background:dc}}/>)}</div>
                  <div className="absolute bottom-8 left-0 right-0 flex items-end gap-1 px-2" style={{opacity:isNgt||isEvn?0.6:0.2}}>{[20,32,24,40,28,36,22,30,18,34].map((h,i)=><div key={i} className="flex-1 rounded-t-sm" style={{height:`${h}px`,background:isNgt?"#334155":isEvn?"#4c1d95":"#9ca3af"}}>{isNgt&&i%2===0&&<div className="w-1.5 h-1.5 bg-yellow-300 rounded-full mx-auto mt-1 opacity-80"/>}</div>)}</div>
                  <div className="absolute" style={{bottom:28,left:"50%",transform:"translateX(-50%)"}}>
                    <svg width="90" height="40" viewBox="0 0 90 40" fill="none">
                      <rect x="5" y="18" width="80" height="16" rx="4" fill="#E8274B"/>
                      <path d="M22 18 L30 6 L60 6 L68 18Z" fill="#c41e3a"/>
                      <path d="M33 17 L37 8 L53 8 L57 17Z" fill="#93c5fd" opacity="0.9"/>
                      <line x1="45" y1="8" x2="45" y2="17" stroke="#c41e3a" strokeWidth="1"/>
                      <rect x="78" y="20" width="8" height="5" rx="2" fill={isNgt||isEvn?"#fef08a":"#fff"}/>
                      <rect x="4" y="20" width="6" height="5" rx="2" fill="#f87171"/>
                      <circle cx="22" cy="34" r="6" fill="#1f2937"/><circle cx="22" cy="34" r="3" fill="#6b7280"/>
                      <circle cx="68" cy="34" r="6" fill="#1f2937"/><circle cx="68" cy="34" r="3" fill="#6b7280"/>
                      <circle cx="2" cy="28" r="3" fill="white" opacity="0.3" style={{animation:"puff 1s ease-out infinite"}}/>
                      <circle cx="6" cy="24" r="2" fill="white" opacity="0.2" style={{animation:"puff 1s ease-out infinite 0.3s"}}/>
                    </svg>
                  </div>
                  <div className="absolute" style={{bottom:36,left:"20%"}}>{[0,6,12].map(i=><div key={i} className="h-0.5 bg-white opacity-20 rounded-full mb-1" style={{width:`${20-i*4}px`,animation:`speedLine 0.8s ease-in-out infinite ${i*0.1}s`}}/>)}</div>
                  <div className="absolute top-3 left-4"><p className="text-white font-black text-base leading-none">{tl}</p><p className="text-white text-xs mt-0.5 opacity-80">{punched?"Shift in progress 🟢":"Ready to roll 🚦"}</p></div>
                  {tEarn>0&&<div className="absolute top-3 right-4 rounded-xl px-3 py-1.5 text-right" style={{background:"rgba(0,0,0,0.35)"}}><p className="text-white text-xs opacity-80">earned</p><p className="text-white font-black text-base leading-none">{fmt(tEarn)}</p></div>}
                  <style>{`@keyframes roadScroll{from{transform:translateX(0)}to{transform:translateX(-48px)}}@keyframes puff{0%{transform:scale(1);opacity:0.3}100%{transform:scale(2.5);opacity:0}}@keyframes speedLine{0%,100%{opacity:0.1}50%{opacity:0.4}}`}</style>
                </div>
              );
            })()}

            {/* Weekly Goal */}
            <div className="relative overflow-hidden rounded-2xl p-4" style={{background:"#1e293b",border:"1px solid #334155"}}>
              {/* Cartoon road background */}
              <div className="absolute bottom-0 left-0 right-0 h-6" style={{background:"#1f2937"}}/>
              {/* Header row */}
              <div className="relative flex items-start justify-between mb-3">
                <div>
                  <p className="font-black text-white text-base leading-tight">🎯 Weekly Goal</p>
                  <p className="text-xs mt-0.5" style={{color:"#94a3b8"}}>
                    {weeklyGoal>0
                      ? goalPct>=100 ? "🎉 You crushed it this week!" : `${fmt(weeklyGoal-wkEarn)} left to reach your goal`
                      : "Set a goal to start tracking"}
                  </p>
                </div>
                <button onClick={()=>{setGoalInput(String(weeklyGoal||""));setEditingGoal(true);}} className="text-xs px-3 py-1.5 rounded-full font-bold text-white flex-shrink-0" style={{background:"#E8274B"}}>
                  {weeklyGoal>0?"Edit":"Set Goal"}
                </button>
              </div>

              {/* Earnings display */}
              {weeklyGoal>0&&(
                <div className="relative mb-3">
                  <div className="flex items-end justify-between mb-2">
                    <div>
                      <span className="text-3xl font-black" style={{color: goalPct>=100?"#22c55e":"#E8274B"}}>{fmt(wkEarn)}</span>
                      <span className="text-slate-400 text-sm font-semibold ml-1">/ {fmt(weeklyGoal)}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black" style={{color:goalPct>=100?"#22c55e":"#f59e0b"}}>{goalPct.toFixed(0)}%</div>
                      <div className="text-xs text-slate-500">complete</div>
                    </div>
                  </div>

                  {/* Cartoon progress road */}
                  <div className="relative w-full rounded-2xl overflow-hidden" style={{height:28,background:"#0f172a",border:"2px solid #334155"}}>
                    {/* Progress fill */}
                    <div className="absolute left-0 top-0 bottom-0 rounded-2xl transition-all duration-700 flex items-center justify-end pr-2"
                      style={{width:`${Math.max(goalPct,4)}%`,background:goalPct>=100?"linear-gradient(90deg,#16a34a,#22c55e)":"linear-gradient(90deg,#c41e3a,#E8274B,#f97316)"}}>
                      {goalPct>15&&<span className="text-white font-black" style={{fontSize:10}}>{goalPct.toFixed(0)}%</span>}
                    </div>
                    {/* Milestone markers */}
                    {[25,50,75].map(pct=>(
                      <div key={pct} className="absolute top-0 bottom-0 flex flex-col items-center justify-center" style={{left:`${pct}%`,transform:"translateX(-50%)"}}>
                        <div className="w-0.5 h-full opacity-30" style={{background:"#94a3b8"}}/>
                      </div>
                    ))}
                    {/* Mini car on the bar */}
                    <div className="absolute top-0 bottom-0 flex items-center transition-all duration-700" style={{left:`${Math.min(Math.max(goalPct,2),96)}%`,transform:"translateX(-50%)"}}>
                      <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
                        <rect x="1" y="5" width="20" height="6" rx="2" fill="#E8274B"/>
                        <path d="M5 5 L7 1 L15 1 L17 5Z" fill="#c41e3a"/>
                        <rect x="8" y="4.5" width="6" height="3" rx="0.5" fill="#93c5fd" opacity="0.9"/>
                        <circle cx="5" cy="11" r="2" fill="#1f2937"/><circle cx="5" cy="11" r="1" fill="#6b7280"/>
                        <circle cx="17" cy="11" r="2" fill="#1f2937"/><circle cx="17" cy="11" r="1" fill="#6b7280"/>
                        {goalPct>=100&&<>
                          <text x="11" y="-1" textAnchor="middle" fontSize="5" fill="#fbbf24">🎉</text>
                        </>}
                      </svg>
                    </div>
                  </div>

                  {/* Milestone labels */}
                  <div className="flex justify-between mt-1 px-1">
                    {[0,25,50,75,100].map(p=>(
                      <span key={p} style={{fontSize:9,color: goalPct>=p?"#94a3b8":"#475569",fontWeight:600}}>{p===0?"$0":p===100?fmt(weeklyGoal):`${p}%`}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* No goal state */}
              {!weeklyGoal&&!editingGoal&&(
                <div className="relative flex flex-col items-center py-3 mb-6">
                  <div className="text-6xl mb-2">🎯</div>
                  <p className="text-slate-400 text-xs text-center">Tap <span className="text-white font-bold">Set Goal</span> to track your weekly progress!</p>
                </div>
              )}

              {/* Edit input */}
              {editingGoal&&(
                <div className="relative mt-2 flex gap-2 mb-6">
                  <input type="number" placeholder="Weekly goal e.g. 500" className="flex-1 border border-slate-600 rounded-xl px-3 py-2 text-sm bg-slate-700 text-white placeholder-slate-400" value={goalInput} onChange={e=>setGoalInput(e.target.value)} autoFocus/>
                  <button onClick={()=>{setWeeklyGoal(Number(goalInput)||0);setEditingGoal(false);showToast("Goal saved! Let's go 🚗");}} className="px-4 py-2 rounded-xl text-white text-sm font-bold whitespace-nowrap" style={{background:"#E8274B"}}>Save</button>
                  <button onClick={()=>setEditingGoal(false)} className="px-3 py-2 rounded-xl text-slate-300 text-sm font-bold" style={{background:"#334155"}}>✕</button>
                </div>
              )}
            </div>

            {/* Punch */}
            <div className="rounded-2xl border p-4" style={{background:punched?"rgba(232,39,75,0.1)":cardBg,borderColor:punched?"#E8274B":"#334155"}}>
              <div className="flex items-center justify-between mb-3">
                <div><p className="font-bold text-white">⏱ Time Punch</p><p className="text-xs text-slate-400">{punched?`In at ${punched.time}`:"Ready to start"}</p></div>
                {punched&&<div className="text-xs font-bold px-2 py-1 rounded-full animate-pulse" style={{background:"rgba(232,39,75,0.2)",color:"#E8274B"}}>● Live</div>}
              </div>
              <div className="text-center py-4 rounded-2xl mb-3" style={{background:punched?"rgba(232,39,75,0.15)":"#0f172a"}}>
                <div className="text-4xl font-black tracking-widest" style={{color:punched?"#E8274B":"#334155"}}>{fmtE(elapsed)}</div>
                <div className="text-xs text-slate-500 mt-1">{punched?"shift in progress":"not clocked in"}</div>
              </div>
              {!punched&&<div className="mb-3"><label className={lbl}>Starting Odometer (optional)</label><input type="number" placeholder="e.g. 45231" className={inp} value={odomStart} onChange={e=>setOdomStart(e.target.value)}/></div>}
              {punched&&(punched.odomStart||odomStart)&&<div className="mb-3 rounded-lg px-3 py-2 text-xs text-slate-300" style={{background:"#0f172a"}}>📍 Start: <span className="font-semibold text-white">{punched.odomStart||odomStart} mi</span></div>}
              <button onClick={punched?punchOut:punchIn} className="w-full py-3.5 rounded-2xl font-bold text-base text-white" style={{background:punched?"#dc2626":"#16a34a"}}>
                {punched?"🔴  Punch Out":"🟢  Punch In"}
              </button>
            </div>

            {/* Stat Carousel */}
            <div className="rounded-2xl border border-slate-700 p-4" style={{background:cardBg}}>
              <div className="flex items-center justify-between mb-3">
                <button onClick={()=>setStatSlide(s=>Math.max(0,s-1))} disabled={statSlide===0} className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg" style={{background:statSlide===0?"#1e293b":"#334155",color:statSlide===0?"#475569":"#e2e8f0"}}>‹</button>
                <div className="flex flex-col items-center">
                  <span className="text-sm font-black text-white">{slideLabels[statSlide]}</span>
                  <div className="flex gap-1 mt-1">{[0,1,2,3].map(i=><div key={i} className="rounded-full transition-all" style={{width:statSlide===i?16:6,height:6,background:statSlide===i?"#E8274B":"#334155"}}/>)}</div>
                </div>
                <button onClick={()=>setStatSlide(s=>Math.min(3,s+1))} disabled={statSlide===3} className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg" style={{background:statSlide===3?"#1e293b":"#334155",color:statSlide===3?"#475569":"#e2e8f0"}}>›</button>
              </div>
              <div onTouchStart={e=>setTouchX(e.touches[0].clientX)} onTouchEnd={e=>{if(touchX===null)return;const d=touchX-e.changedTouches[0].clientX;if(d>40)setStatSlide(s=>Math.min(3,s+1));else if(d<-40)setStatSlide(s=>Math.max(0,s-1));setTouchX(null);}}>
                <div className="grid grid-cols-2 gap-2.5 mb-2.5">
                  <SC l="Gross Earnings" v={fmt(tEarn)} c="text-green-400"/>
                  <SC l="Net Profit" v={fmt(netP)} c={netP>=0?"text-blue-400":"text-red-400"}/>
                  <SC l="Total Hours" v={tHrs.toFixed(1)+"h"} c="text-purple-400"/>
                  <SC l="Mile Deduction" v={fmt(mileDed)} c="text-yellow-400"/>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <SC l="Total Trips" v={tTrips} c="text-slate-200"/>
                  <SC l="Total Miles" v={tMi.toFixed(1)+" mi"} c="text-slate-200"/>
                  <SC l="Gross $/hr" v={tHrs>0?fmt(tEarn/tHrs):"—"} c="text-green-400"/>
                  <SC l="Net $/hr" v={tHrs>0?fmt(Math.max(0,(netP-totTax)/tHrs)):"—"} c="text-blue-400"/>
                  <SC l="Expenses" v={fmt(tExp)} c="text-red-400"/>
                  <SC l="Avg $/Trip" v={tTrips?fmt(tEarn/tTrips):"$0.00"} c="text-slate-200"/>
                </div>
              </div>
            </div>

            {/* Tax Jar Badge */}
            {totTax>0&&(
              <div className="rounded-2xl border p-4 flex items-center gap-4" style={{background:cardBg,borderColor:"#334155"}}>
                {/* Jar SVG */}
                <div className="flex-shrink-0 relative" style={{width:48,height:56}}>
                  <svg width="48" height="56" viewBox="0 0 48 56" fill="none">
                    {/* Jar body */}
                    <rect x="6" y="14" width="36" height="34" rx="6" fill="#1f2937" stroke="#475569" strokeWidth="1.5"/>
                    {/* Fill level */}
                    <clipPath id="jarClip"><rect x="7" y="15" width="34" height="32" rx="5"/></clipPath>
                    <rect x="7" y={15+32*(1-Math.min(savedAmount/totTax,1))} width="34" height={32*Math.min(savedAmount/totTax,1)} fill={savedAmount>=totTax?"#22c55e":"#E8274B"} opacity="0.7" clipPath="url(#jarClip)"/>
                    {/* Shine */}
                    <rect x="10" y="18" width="4" height="14" rx="2" fill="white" opacity="0.1"/>
                    {/* Lid */}
                    <rect x="4" y="8" width="40" height="8" rx="4" fill="#334155" stroke="#475569" strokeWidth="1.5"/>
                    {/* Coin slot */}
                    <rect x="20" y="6" width="8" height="3" rx="1.5" fill="#1e293b" stroke="#475569" strokeWidth="1"/>
                    {/* $ label */}
                    <text x="24" y="35" textAnchor="middle" fontSize="11" fontWeight="800" fill="white" opacity="0.8">🫙</text>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-white text-sm">Tax Savings Jar</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {savedAmount>=totTax?"🎉 Fully funded!":fmt(totTax-savedAmount)+" still needed"}
                  </p>
                  <div className="w-full rounded-full h-2 mt-2" style={{background:"#0f172a"}}>
                    <div className="h-2 rounded-full transition-all duration-700" style={{width:`${Math.min((savedAmount/totTax)*100,100)}%`,background:savedAmount>=totTax?"#22c55e":"#E8274B"}}/>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs font-bold" style={{color:savedAmount>=totTax?"#4ade80":"#E8274B"}}>{fmt(savedAmount)} saved</span>
                    <span className="text-xs text-slate-500">{fmt(totTax)} goal</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tax Summary */}
            {tEarn>0&&(
              <div className="rounded-2xl border p-4" style={{background:cardBg,borderLeft:"4px solid #f59e0b"}}>
                <p className="font-bold text-white text-sm mb-0.5">📋 Tax Summary</p>
                <p className="text-xs text-slate-400 mb-3">SE 15.3% + income tax 15%</p>
                <div className="grid grid-cols-2 gap-2">
                  {[{l:"Deductions",v:fmt(mileDed+tExp+seDed),c:"text-green-400"},{l:"Taxable Income",v:fmt(taxable),c:"text-blue-400"},{l:"Total Tax Est.",v:fmt(totTax),c:"text-red-400"},{l:"Quarterly Due",v:fmt(totTax/4),c:"text-yellow-400"}].map(s=>(
                    <div key={s.l} className="rounded-xl p-3" style={{background:"#0f172a"}}><p className="text-xs text-slate-500">{s.l}</p><p className={`text-base font-black mt-0.5 ${s.c}`}>{s.v}</p></div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-2">⚠️ Estimates only.</p>
              </div>
            )}

            {byDay.length>0&&(
              <div className="rounded-2xl border border-slate-700 p-4" style={{background:cardBg}}>
                <p className="text-sm font-bold text-white mb-3">Daily Earnings</p>
                <BarChart data={byDay}/>
                {byPlat.length>1&&(
                  <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-slate-700">
                    {PLATFORMS.filter(p=>byPlat.find(b=>b.name===p)).map(p=>(
                      <div key={p} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{background:PCOLORS[p]}}/>
                        <span className="text-xs text-slate-400 font-medium">{p}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {byPlat.length>0&&<div className="rounded-2xl border border-slate-700 p-4" style={{background:cardBg}}><p className="text-sm font-bold text-white mb-3">Platform Split</p><DonutChart data={byPlat}/></div>}
              {byExpCat.length>0&&<div className="rounded-2xl border border-slate-700 p-4" style={{background:cardBg}}><p className="text-sm font-bold text-white mb-3">Expenses</p><DonutChart data={byExpCat}/></div>}
            </div>
            {trendD.length>1&&<div className="rounded-2xl border border-slate-700 p-4" style={{background:cardBg}}><p className="text-sm font-bold text-white mb-3">Earnings Trend</p><LineChart data={trendD}/></div>}
            {fE.length===0&&<div className="rounded-2xl border border-slate-700 p-4 text-center text-slate-400 text-sm py-10" style={{background:cardBg}}>No data yet — punch in to start!</div>}
          </div>
        )}

        {/* ── LOG ENTRY ── */}
        {tab==="Log Entry"&&(
          <div className="space-y-3 pb-4">
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="font-bold text-white mb-3">Log Shift</p>
              {entry.clockIn&&<div className="rounded-xl px-3 py-2.5 text-xs font-semibold mb-3" style={{background:"rgba(34,197,94,0.15)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.3)"}}>✅ Auto-filled from punch — add earnings & save!</div>}
              <div className="space-y-3">
                <div><label className={lbl}>Date</label><input type="date" className={inp} value={entry.date} onChange={e=>setEntry((p:any)=>({...p,date:e.target.value}))}/></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={lbl}>Clock In</label><input type="time" className={inp} value={entry.clockIn} onChange={e=>setEntry((p:any)=>({...p,clockIn:e.target.value}))}/></div>
                  <div><label className={lbl}>Clock Out</label><input type="time" className={inp} value={entry.clockOut} onChange={e=>setEntry((p:any)=>({...p,clockOut:e.target.value}))}/></div>
                </div>
                {entry.clockIn&&entry.clockOut&&<p className="text-xs text-slate-400">⏱ {calcH(entry.clockIn,entry.clockOut).toFixed(2)}h</p>}
                <div><label className={lbl}>📝 Shift Notes (optional)</label><input type="text" placeholder='e.g. "Surge pricing, rainy night"' className={inp} value={entry.notes||""} onChange={e=>setEntry((p:any)=>({...p,notes:e.target.value}))}/></div>
              </div>
            </div>
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">📍 Odometer / Mileage</p>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={lbl}>Start Odometer</label><input type="number" placeholder="e.g. 45231" className={inp} value={entry.odomStart} onChange={e=>setEntry((p:any)=>({...p,odomStart:e.target.value}))}/></div>
                <div><label className={lbl}>End Odometer</label><input type="number" placeholder="e.g. 45285" className={inp} value={entry.odomEnd} onChange={e=>setEntry((p:any)=>({...p,odomEnd:e.target.value}))}/></div>
              </div>
              {sMi!==null?<p className="text-xs font-semibold mt-2" style={{color:"#f59e0b"}}>🚗 {sMi.toFixed(1)} mi → {fmt(sMi*irsRate)}</p>:<div className="mt-3"><label className={lbl}>Or enter miles manually</label><input type="number" placeholder="0" className={inp} value={entry.miles} onChange={e=>setEntry((p:any)=>({...p,miles:e.target.value}))}/></div>}
            </div>
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">💰 Earnings Breakdown</p>
              <div className="space-y-3">
                {entry.platforms.map((row:any)=>(
                  <div key={row.id} className="rounded-xl p-3 space-y-2" style={{background:"#0f172a"}}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="grid grid-cols-2 gap-1.5 flex-1">
                        {PLATFORMS.map(pl=><button key={pl} onClick={()=>updRow(row.id,"platform",pl)} className="px-2 py-1.5 rounded-full text-xs font-bold transition" style={getPSty(pl,row.platform===pl)}>{pl}</button>)}
                      </div>
                      {entry.platforms.length>1&&<button onClick={()=>remPRow(row.id)} className="text-slate-500 text-lg flex-shrink-0 mt-1">✕</button>}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className={lbl}>Earnings ($)</label><input type="number" placeholder="0.00" className={inp} value={row.earnings} onChange={e=>updRow(row.id,"earnings",e.target.value)}/></div>
                      <div><label className={lbl}>Trips</label><input type="number" placeholder="0" className={inp} value={row.trips} onChange={e=>updRow(row.id,"trips",e.target.value)}/></div>
                    </div>
                  </div>
                ))}
                {entry.platforms.length<PLATFORMS.length&&<button onClick={addPRow} className="w-full border-2 border-dashed border-slate-600 rounded-xl py-2.5 text-xs font-bold text-slate-400">+ Add Platform</button>}
                <div className="flex justify-between items-center pt-2 border-t border-slate-700">
                  <span className="text-xs font-bold text-slate-400">Shift Total</span>
                  <span className="font-black text-green-400 text-base">{fmt(sTotal)} · {sTrips} trip{sTrips!==1?"s":""}</span>
                </div>
              </div>
            </div>
            <button onClick={saveEnt} className="w-full text-white rounded-2xl py-4 text-base font-bold" style={{background:"#E8274B"}}>Save Shift</button>
          </div>
        )}

        {/* ── EXPENSES ── */}
        {tab==="Expenses"&&(
          <div className="space-y-3 pb-4">
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="font-bold text-white mb-3">Add Expense</p>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={lbl}>Date</label><input type="date" className={inp} value={expense.date} onChange={e=>setExpense((p:any)=>({...p,date:e.target.value}))}/></div>
                  <div><label className={lbl}>Category</label><select className={inp} value={expense.category} onChange={e=>setExpense((p:any)=>({...p,category:e.target.value}))}>{EXPENSE_CATS.map(c=><option key={c}>{c}</option>)}</select></div>
                </div>
                {expense.category==="Gas"&&(
                  <div className="rounded-xl p-3 space-y-2" style={{background:"#0f172a"}}>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">⛽ Gas Details</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className={lbl}>Price/Gallon ($)</label><input type="number" placeholder="3.29" step="0.001" className={inp} value={expense.ppg} onChange={e=>{const v=e.target.value;setExpense((p:any)=>({...p,ppg:v,amount:v&&p.gallons?(Number(v)*Number(p.gallons)).toFixed(2):p.amount}))}}/></div>
                      <div><label className={lbl}>Gallons</label><input type="number" placeholder="12.5" step="0.1" className={inp} value={expense.gallons} onChange={e=>{const v=e.target.value;setExpense((p:any)=>({...p,gallons:v,amount:v&&p.ppg?(Number(v)*Number(p.ppg)).toFixed(2):p.amount}))}}/></div>
                    </div>
                    {expense.ppg&&expense.gallons&&<p className="text-xs font-semibold" style={{color:"#E8274B"}}>Total: ${(Number(expense.ppg)*Number(expense.gallons)).toFixed(2)}</p>}
                  </div>
                )}
                <div><label className={lbl}>Total Amount ($)</label><input type="number" placeholder="0.00" className={inp} value={expense.amount} onChange={e=>setExpense((p:any)=>({...p,amount:e.target.value}))}/></div>
                <div><label className={lbl}>Note (optional)</label><input type="text" placeholder="Description" className={inp} value={expense.note} onChange={e=>setExpense((p:any)=>({...p,note:e.target.value}))}/></div>
              </div>
              <button onClick={saveExp} className="w-full mt-4 text-white rounded-2xl py-3.5 font-bold" style={{background:"#E8274B"}}>Save Expense</button>
            </div>
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="font-bold text-white mb-3 text-sm">Recent Expenses</p>
              {fX.length===0?<p className="text-slate-400 text-sm text-center py-6">No expenses logged.</p>:
                fX.slice(0,30).map((e:any)=>(
                  <div key={e.id} className="flex justify-between items-center py-2.5 border-b border-slate-700 last:border-0">
                    <div><p className="text-sm font-semibold text-white">{e.category}</p>{e.note&&<p className="text-xs text-slate-400">{e.note}</p>}{e.ppg&&e.gallons&&<p className="text-xs text-slate-400">${e.ppg}/gal · {e.gallons} gal</p>}</div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="font-bold text-sm text-red-400">{fmt(e.amount)}</span>
                      <span className="text-slate-500 text-xs">{e.date.slice(5)}</span>
                      <button onClick={()=>setEditExp(e)} className="text-xs px-2 py-1 rounded-lg font-semibold text-slate-300" style={{background:"#334155"}}>✏️</button>
                      <button onClick={()=>delExp(e.id)} className="text-slate-600 text-base pl-1">✕</button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ── MILEAGE ── */}
        {tab==="Mileage"&&(
          <div className="space-y-3 pb-4">
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="font-bold text-white mb-1">Log Mileage</p>
              <p className="text-xs text-slate-400 mb-3">IRS rate: ${irsRate}/mile</p>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={lbl}>Date</label><input type="date" className={inp} value={mile.date} onChange={e=>setMile((p:any)=>({...p,date:e.target.value}))}/></div>
                  <div><label className={lbl}>Miles</label><input type="number" placeholder="0" className={inp} value={mile.miles} onChange={e=>setMile((p:any)=>({...p,miles:e.target.value}))}/></div>
                </div>
                <div><label className={lbl}>Note (optional)</label><input type="text" placeholder="Description" className={inp} value={mile.note} onChange={e=>setMile((p:any)=>({...p,note:e.target.value}))}/></div>
                {mile.miles&&<p className="text-xs text-slate-400">Deduction: {fmt(Number(mile.miles)*irsRate)}</p>}
              </div>
              <button onClick={saveMi} className="w-full mt-4 text-white rounded-2xl py-3.5 font-bold" style={{background:"#E8274B"}}>Save Mileage</button>
            </div>
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="font-bold text-white text-sm mb-1">Mileage Log</p>
              <p className="text-xs text-slate-400 mb-3">{tMi.toFixed(1)} mi total → {fmt(mileDed)}</p>
              {fM.length===0?<p className="text-slate-400 text-sm text-center py-4">No mileage logged.</p>:
                fM.slice(0,30).map((m:any)=>(
                  <div key={m.id} className="flex justify-between items-center py-2.5 border-b border-slate-700 last:border-0">
                    <div><p className="text-sm font-semibold text-white">{m.miles} mi</p>{m.note&&<p className="text-xs text-slate-400">{m.note}</p>}</div>
                    <div className="flex items-center gap-2"><span className="font-bold text-sm text-yellow-400">{fmt(m.miles*irsRate)}</span><span className="text-xs text-slate-500">{m.date.slice(5)}</span><button onClick={()=>delMi(m.id)} className="text-slate-600 text-base pl-1">✕</button></div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ── TAX ── */}
        {tab==="Tax"&&(
          <div className="space-y-3 pb-4">
            {tEarn===0?<div className="text-center text-slate-400 text-sm py-16">No earnings logged yet.</div>:<>
              <div className={`${card}`} style={{background:cardBg}}>
                <p className="font-bold text-white mb-1">Income & Deductions</p>
                <p className="text-xs text-slate-400 mb-3">How your taxable income is calculated</p>
                {([["Gross Earnings",fmt(tEarn),"text-green-400","Total before deductions"],["− Business Expenses",`−${fmt(tExp)}`,"text-red-400","Gas, phone, etc."],["− Mileage Deduction",`−${fmt(mileDed)}`,"text-red-400",`${tMi.toFixed(1)} mi × $${irsRate}`],["= Net Profit",fmt(netP),"text-blue-400","After expenses & mileage",true],["− ½ SE Tax Deduction",`−${fmt(seDed)}`,"text-red-400","IRS allows deducting half"],["= Taxable Income",fmt(taxable),"text-purple-400","Income tax applied to this",true]] as any[]).map((r:any)=>(
                  <div key={r[0]} className={`flex justify-between items-start py-2.5 border-b border-slate-700 last:border-0 ${r[4]?"font-bold":""}`}>
                    <div><p className="text-sm text-slate-200">{r[0]}</p><p className="text-xs text-slate-500">{r[3]}</p></div>
                    <span className={`${r[2]} ml-3 text-sm whitespace-nowrap`}>{r[1]}</span>
                  </div>
                ))}
              </div>
              <div className={`${card}`} style={{background:cardBg}}>
                <p className="font-bold text-white mb-1">Tax Estimates</p>
                <p className="text-xs text-slate-400 mb-3">SE rates + 15% income tax</p>
                {([["SE Tax (15.3%)",fmt(seTax),"text-yellow-400",`On ${fmt(seAdj)} (92.35% of net)`],["Income Tax Est. (15%)",fmt(incTax),"text-yellow-400",`On ${fmt(taxable)} taxable income`],["Total Tax Estimate",fmt(totTax),"text-red-400","Set this aside",true],["Quarterly Payment",fmt(totTax/4),"text-slate-200","Apr · Jun · Sep · Jan",true]] as any[]).map((r:any)=>(
                  <div key={r[0]} className={`flex justify-between items-start py-2.5 border-b border-slate-700 last:border-0 ${r[4]?"font-bold":""}`}>
                    <div><p className="text-sm text-slate-200">{r[0]}</p><p className="text-xs text-slate-500">{r[3]}</p></div>
                    <span className={`${r[2]} ml-3 text-sm whitespace-nowrap`}>{r[1]}</span>
                  </div>
                ))}
              </div>
              <div className={`${card}`} style={{background:cardBg}}>
                <p className="font-bold text-white mb-3">At a Glance</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[{l:"Effective Tax Rate",v:`${((totTax/tEarn)*100).toFixed(1)}%`,c:"text-red-400"},{l:"Keep After Tax",v:fmt(Math.max(0,tEarn-totTax)),c:"text-green-400"},{l:"Deductions Saving You",v:fmt((mileDed+tExp)*0.15),c:"text-blue-400"},{l:"$/hr After Tax",v:tHrs>0?fmt(Math.max(0,(tEarn-totTax)/tHrs)):"—",c:"text-purple-400"}].map(s=>(
                    <div key={s.l} className="rounded-xl p-3" style={{background:"#0f172a"}}><p className="text-xs text-slate-500">{s.l}</p><p className={`text-lg font-black mt-0.5 ${s.c}`}>{s.v}</p></div>
                  ))}
                </div>
              </div>
              {/* Tax Savings Jar */}
              <div className="rounded-2xl border p-4" style={{background:cardBg,borderColor:"#334155"}}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-3xl">🫙</div>
                  <div>
                    <p className="font-black text-white">Tax Savings Jar</p>
                    <p className="text-xs text-slate-400">Track what you've actually set aside</p>
                  </div>
                </div>

                {/* Big jar visual */}
                <div className="relative w-full rounded-2xl overflow-hidden mb-4" style={{height:32,background:"#0f172a",border:"2px solid #334155"}}>
                  <div className="absolute left-0 top-0 bottom-0 rounded-2xl transition-all duration-700 flex items-center justify-end pr-3"
                    style={{width:`${Math.min((savedAmount/totTax)*100,100)}%`,background:savedAmount>=totTax?"linear-gradient(90deg,#16a34a,#22c55e)":"linear-gradient(90deg,#c41e3a,#E8274B,#f97316)"}}>
                    {savedAmount>totTax*0.15&&<span className="text-white font-black text-xs">{fmt(savedAmount)}</span>}
                  </div>
                  {/* Markers */}
                  {[25,50,75].map(p=>(
                    <div key={p} className="absolute top-0 bottom-0 w-px opacity-20" style={{left:`${p}%`,background:"#94a3b8"}}/>
                  ))}
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="rounded-xl p-3 text-center" style={{background:"#0f172a"}}>
                    <p className="text-xs text-slate-500">Saved</p>
                    <p className="text-base font-black text-green-400">{fmt(savedAmount)}</p>
                  </div>
                  <div className="rounded-xl p-3 text-center" style={{background:"#0f172a"}}>
                    <p className="text-xs text-slate-500">Tax Est.</p>
                    <p className="text-base font-black text-red-400">{fmt(totTax)}</p>
                  </div>
                  <div className="rounded-xl p-3 text-center" style={{background:"#0f172a"}}>
                    <p className="text-xs text-slate-500">Remaining</p>
                    <p className="text-base font-black" style={{color:savedAmount>=totTax?"#4ade80":"#f59e0b"}}>{fmt(Math.max(0,totTax-savedAmount))}</p>
                  </div>
                </div>

                {/* Suggested savings */}
                <div className="rounded-xl p-3 mb-4" style={{background:"#0f172a"}}>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">💡 Suggested Set-Aside</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div><p className="text-xs text-slate-500">Per week</p><p className="text-sm font-black text-yellow-400">{fmt(totTax/4)}</p></div>
                    <div><p className="text-xs text-slate-500">Per shift</p><p className="text-sm font-black text-yellow-400">{entries.length>0?fmt(totTax/entries.length):"—"}</p></div>
                    <div><p className="text-xs text-slate-500">Per trip</p><p className="text-sm font-black text-yellow-400">{tTrips>0?fmt(totTax/tTrips):"—"}</p></div>
                    <div><p className="text-xs text-slate-500">% of earnings</p><p className="text-sm font-black text-yellow-400">{tEarn>0?`${((totTax/tEarn)*100).toFixed(0)}%`:"—"}</p></div>
                  </div>
                </div>

                {/* Update saved amount */}
                {editingSaved?(
                  <div className="flex gap-2">
                    <input type="number" placeholder="Amount saved so far" className="flex-1 border border-slate-600 rounded-xl px-3 py-2 text-sm bg-slate-700 text-white placeholder-slate-400" value={savedInput} onChange={e=>setSavedInput(e.target.value)} autoFocus/>
                    <button onClick={()=>{setSavedAmount(Number(savedInput)||0);setEditingSaved(false);showToast("Jar updated! 🫙");}} className="px-4 py-2 rounded-xl text-white text-sm font-bold whitespace-nowrap" style={{background:"#E8274B"}}>Save</button>
                    <button onClick={()=>setEditingSaved(false)} className="px-3 py-2 rounded-xl text-slate-300 text-sm" style={{background:"#334155"}}>✕</button>
                  </div>
                ):(
                  <button onClick={()=>{setSavedInput(String(savedAmount));setEditingSaved(true);}} className="w-full py-3 rounded-xl text-white font-bold text-sm" style={{background:"#334155"}}>
                    {savedAmount>0?"Update Amount Saved":"Log How Much I've Saved"}
                  </button>
                )}
                {savedAmount>=totTax&&<p className="text-center text-green-400 font-bold text-sm mt-3">🎉 Jar is full — you're fully funded for taxes!</p>}
              </div>

              <p className="text-xs text-slate-500 text-center">⚠️ Estimates only — consult a tax professional.</p>
            </>}
          </div>
        )}

        {/* ── HISTORY ── */}
        {tab==="History"&&(
          <div className="space-y-3 pb-4">
            <div className={`${card}`} style={{background:cardBg}}>
              <p className="font-bold text-white mb-3">Shift History</p>
              {entries.length===0?<p className="text-slate-400 text-sm text-center py-8">No shifts logged yet.</p>:
                entries.map((e:any)=>{
                  const se=(e.platforms||[]).reduce((s:number,r:any)=>s+Number(r.earnings||0),0);
                  const st=(e.platforms||[]).reduce((s:number,r:any)=>s+Number(r.trips||0),0);
                  const mi=e.odomStart&&e.odomEnd?Math.max(0,Number(e.odomEnd)-Number(e.odomStart)):Number(e.miles||0);
                  return(
                    <div key={e.id} className="rounded-2xl p-3 mb-2.5 border border-slate-700" style={{background:"#0f172a"}}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-white text-sm">{e.date}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-green-400">{`${se.toFixed(2)}`}</span>
                          <button onClick={()=>setShowSummary(e)} className="text-xs px-2 py-1 rounded-lg font-semibold text-slate-300" style={{background:"#334155"}}>📋</button>
                          <button onClick={()=>setEditShift(e)} className="text-xs px-2.5 py-1 rounded-lg font-semibold text-slate-300" style={{background:"#334155"}}>✏️</button>
                          <button onClick={()=>delEnt(e.id)} className="text-slate-600 text-base">✕</button>
                        </div>
                      </div>
                      <div className="space-y-1 mb-2">
                        {(e.platforms||[]).map((r:any,i:number)=>(
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <span className="px-2 py-0.5 rounded-full font-bold text-xs" style={{background:`${PCOLORS[r.platform]||"#6366f1"}22`,color:PCOLORS[r.platform]||"#6366f1"}}>{r.platform}</span>
                            <span className="font-semibold text-slate-200">{fmt(r.earnings||0)}</span>
                            <span className="text-slate-500">{r.trips||0} trip{Number(r.trips)!==1?"s":""}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                        {e.clockIn&&e.clockOut&&<span>⏱ {calcH(e.clockIn,e.clockOut).toFixed(1)}h ({e.clockIn}–{e.clockOut})</span>}
                        {mi>0&&<span>📍 {mi.toFixed(1)} mi</span>}
                        <span>🚗 {st} trip{st!==1?"s":""}</span>
                      </div>
                      {e.notes&&<p className="text-xs text-slate-500 italic mt-1">📝 "{e.notes}"</p>}
                    </div>
                  );
                })
              }
            </div>
            {savedSummaries.length>0&&(
              <div className={`${card}`} style={{background:cardBg}}>
                <p className="font-bold text-white mb-1">💾 Saved Summaries</p>
                <p className="text-xs text-slate-400 mb-3">Tap any summary to view it again</p>
                {savedSummaries.map((s:any,i:number)=>{
                  const earn=(s.platforms||[]).reduce((x:number,r:any)=>x+Number(r.earnings||0),0);
                  return(
                    <button key={i} onClick={()=>setShowSummary(s)} className="w-full flex justify-between items-center py-2.5 border-b border-slate-700 last:border-0 text-left">
                      <div>
                        <p className="text-sm font-semibold text-white">{s.date}</p>
                        {s.notes&&<p className="text-xs text-slate-500 italic">"{s.notes}"</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-green-400">{`${earn.toFixed(2)}`}</span>
                        <button onClick={e=>{e.stopPropagation();setSavedSummaries((p:any)=>p.filter((_:any,j:number)=>j!==i));}} className="text-slate-600 text-base">✕</button>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {monthly.length>0&&(
              <div className={`${card}`} style={{background:cardBg}}>
                <p className="font-bold text-white mb-1">Monthly Breakdown</p>
                <p className="text-xs text-slate-400 mb-3">All-time summary by month</p>
                {monthly.map((m:any)=>{
                  const net=m.earnings-m.expenses;
                  const mDed=m.miles*irsRate;
                  return(
                    <div key={m.key} className="rounded-2xl p-3 mb-2.5 border border-slate-700" style={{background:"#0f172a"}}>
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-bold text-white text-sm">{mLbl(m.key+"-01")}</p>
                        <span className={`font-black text-base ${net>=0?"text-green-400":"text-red-400"}`}>{fmt(net)}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[{l:"Earned",v:fmt(m.earnings),c:"text-green-400"},{l:"Expenses",v:fmt(m.expenses),c:"text-red-400"},{l:"Mi. Ded.",v:fmt(mDed),c:"text-yellow-400"},{l:"Hours",v:m.hours.toFixed(1)+"h",c:"text-purple-400"},{l:"Trips",v:m.trips,c:"text-slate-200"},{l:"Shifts",v:m.shifts,c:"text-slate-200"}].map(s=>(
                          <div key={s.l} className="rounded-xl p-2 text-center" style={{background:"#1e293b"}}><p className="text-xs text-slate-500">{s.l}</p><p className={`text-sm font-bold mt-0.5 ${s.c}`}>{s.v}</p></div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── EXPORT ── */}
        {tab==="Export"&&(
          <ExportTab
            entries={entries}
            expenses={expenses}
            monthlyBreakdown={monthly}
            irsRate={irsRate}
            setIrsRate={setIrsRate}
            handleBackup={handleBackup}
            handleRestore={handleRestore}
          />
        )}

      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-700" style={{background:"#0f172a"}}>
        <div className="max-w-2xl mx-auto flex">
          {TABS.map(t=>(
            <button key={t} onClick={()=>setTab(t)} className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5">
              <span className="text-lg leading-none">{TICONS[t]}</span>
              <span className="text-xs font-semibold leading-none" style={{color:tab===t?"#E8274B":"#475569"}}>{t==="Log Entry"?"Log":t==="Dashboard"?"Home":t}</span>
              {tab===t&&<div className="w-4 h-0.5 rounded-full mt-0.5" style={{background:"#E8274B"}}/>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
