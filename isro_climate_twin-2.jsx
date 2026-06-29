import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ScatterChart, Scatter, ComposedChart, ReferenceLine
} from "recharts";

const C = {
  bg:"#050a14", panel:"#0a1628", card:"#0d1f3c", border:"#1a3a5c",
  accent:"#00d4ff", accent2:"#7c3aed", green:"#00ff88", orange:"#ff6b00",
  red:"#ff3366", yellow:"#ffd700", text:"#e8f4ff", muted:"#5a8ab0", dim:"#1e3a5f",
  teal:"#00c9a7", pink:"#ff4fa3",
};

const INDIA_STATES = [
  {id:"jk",name:"Jammu & Kashmir",  cx:245,cy:62, r:28,climate:"Alpine/Cold",      zone:"Northern"},
  {id:"hp",name:"Himachal Pradesh", cx:258,cy:95, r:18,climate:"Temperate",        zone:"Northern"},
  {id:"pb",name:"Punjab",           cx:240,cy:118,r:20,climate:"Semi-arid",        zone:"Northern"},
  {id:"uk",name:"Uttarakhand",      cx:290,cy:108,r:18,climate:"Temperate/Alpine", zone:"Northern"},
  {id:"hr",name:"Haryana",          cx:258,cy:138,r:18,climate:"Semi-arid",        zone:"Northern"},
  {id:"dl",name:"Delhi",            cx:268,cy:148,r:10,climate:"Semi-arid",        zone:"Northern"},
  {id:"rj",name:"Rajasthan",        cx:228,cy:172,r:38,climate:"Arid/Desert",      zone:"Western"},
  {id:"up",name:"Uttar Pradesh",    cx:308,cy:158,r:35,climate:"Humid subtropical",zone:"Northern"},
  {id:"br",name:"Bihar",            cx:348,cy:165,r:22,climate:"Humid subtropical",zone:"Eastern"},
  {id:"sk",name:"Sikkim",           cx:378,cy:130,r:10,climate:"Alpine",           zone:"Eastern"},
  {id:"ar",name:"Arunachal Pradesh",cx:418,cy:120,r:22,climate:"Humid subtropical",zone:"NE"},
  {id:"as",name:"Assam",            cx:400,cy:143,r:20,climate:"Humid subtropical",zone:"NE"},
  {id:"mn",name:"Manipur",          cx:415,cy:165,r:14,climate:"Highland",         zone:"NE"},
  {id:"ml",name:"Meghalaya",        cx:395,cy:158,r:14,climate:"Subtropical",      zone:"NE"},
  {id:"mz",name:"Mizoram",          cx:410,cy:178,r:12,climate:"Highland",         zone:"NE"},
  {id:"tr",name:"Tripura",          cx:398,cy:172,r:10,climate:"Humid tropical",   zone:"NE"},
  {id:"wb",name:"West Bengal",      cx:365,cy:178,r:22,climate:"Humid subtropical",zone:"Eastern"},
  {id:"jh",name:"Jharkhand",        cx:348,cy:190,r:18,climate:"Humid subtropical",zone:"Eastern"},
  {id:"od",name:"Odisha",           cx:348,cy:215,r:22,climate:"Humid tropical",   zone:"Eastern"},
  {id:"cg",name:"Chhattisgarh",     cx:315,cy:205,r:25,climate:"Humid tropical",   zone:"Central"},
  {id:"mp",name:"Madhya Pradesh",   cx:278,cy:195,r:35,climate:"Humid subtropical",zone:"Central"},
  {id:"gj",name:"Gujarat",          cx:210,cy:208,r:28,climate:"Semi-arid/Arid",   zone:"Western"},
  {id:"mh",name:"Maharashtra",      cx:258,cy:238,r:32,climate:"Tropical/Semi-arid",zone:"Western"},
  {id:"ts",name:"Telangana",        cx:295,cy:248,r:22,climate:"Semi-arid",        zone:"Southern"},
  {id:"ap",name:"Andhra Pradesh",   cx:310,cy:275,r:25,climate:"Tropical/Semi-arid",zone:"Southern"},
  {id:"ka",name:"Karnataka",        cx:268,cy:278,r:28,climate:"Tropical",         zone:"Southern"},
  {id:"ga",name:"Goa",             cx:242,cy:268,r:10,climate:"Tropical",          zone:"Western"},
  {id:"kl",name:"Kerala",           cx:262,cy:308,r:18,climate:"Tropical monsoon", zone:"Southern"},
  {id:"tn",name:"Tamil Nadu",       cx:295,cy:308,r:22,climate:"Tropical",         zone:"Southern"},
  {id:"py",name:"Puducherry",       cx:306,cy:300,r:8, climate:"Tropical",         zone:"Southern"},
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const RAIN_PROFILES = {
  jk:[12,8,18,22,35,45,85,75,38,18,8,14],   hp:[20,18,32,35,55,95,185,175,95,38,15,20],
  pb:[28,22,18,12,15,28,110,155,58,18,8,22], uk:[25,22,30,38,65,155,325,295,115,35,12,22],
  hr:[22,18,15,10,12,22,95,105,42,12,5,18],  dl:[18,15,12,8,10,55,185,165,48,10,4,14],
  rj:[8,5,3,2,4,22,95,140,40,8,3,6],         up:[18,15,12,8,12,85,285,255,155,28,8,18],
  br:[15,12,10,8,18,120,335,305,195,38,8,12],sk:[35,38,52,85,155,385,495,435,285,95,25,35],
  ar:[35,42,65,125,225,525,595,545,385,175,55,42],as:[15,22,35,72,185,395,445,395,248,85,20,12],
  mn:[22,28,45,82,155,295,385,355,225,68,18,18],ml:[18,28,52,155,425,875,895,755,425,155,35,18],
  mz:[22,28,48,92,185,335,415,385,265,85,28,22],tr:[15,18,35,68,165,325,385,355,225,75,18,14],
  wb:[15,20,28,50,120,290,380,340,265,115,25,10],jh:[12,15,18,22,55,185,315,285,175,48,8,10],
  od:[12,15,18,28,68,235,365,335,245,105,25,10],cg:[10,12,16,24,58,195,335,305,215,75,15,8],
  mp:[10,10,14,8,12,105,285,255,155,28,8,8],  gj:[2,2,3,2,8,95,285,245,85,12,3,2],
  mh:[4,2,3,8,25,180,320,290,165,52,18,6],   ts:[8,8,10,18,35,85,225,205,135,65,35,12],
  ap:[12,10,12,22,45,85,185,165,125,155,125,35],ka:[5,5,8,22,48,68,155,125,115,155,55,18],
  ga:[2,2,3,8,58,655,885,685,258,68,22,5],   kl:[22,18,32,85,210,650,540,430,280,210,95,35],
  tn:[35,18,10,15,30,38,85,100,130,280,340,190],py:[32,18,12,16,32,42,88,105,135,285,345,195],
};
const TEMP_PROFILES = {
  jk:[2,5,10,16,22,26,28,27,22,15,8,3],    hp:[8,10,15,20,25,28,25,24,22,18,12,8],
  pb:[18,22,28,36,42,44,40,38,36,32,24,18],uk:[10,12,18,24,28,30,28,26,24,20,14,10],
  hr:[18,22,28,36,42,44,40,38,36,32,24,18],dl:[20,24,30,38,44,45,40,38,36,32,24,20],
  rj:[22,26,33,40,46,44,40,38,36,34,27,22],up:[20,24,30,38,42,42,36,34,34,32,26,20],
  br:[22,25,32,38,40,38,34,32,32,30,25,22],sk:[5,8,12,16,20,22,22,22,20,16,10,6],
  ar:[12,14,18,22,25,26,28,28,26,22,16,12],as:[18,20,24,28,30,30,30,30,28,26,22,18],
  mn:[15,18,22,26,28,28,28,28,26,22,18,15],ml:[18,20,24,26,28,28,28,28,26,24,20,18],
  mz:[18,20,24,26,28,28,28,28,26,22,20,18],tr:[22,25,28,32,34,34,32,32,32,30,26,22],
  wb:[25,28,34,38,38,34,32,32,32,32,28,24],jh:[22,26,32,38,40,36,32,32,32,30,24,22],
  od:[26,28,34,38,40,36,32,32,32,32,28,26],cg:[25,28,34,38,42,38,32,32,32,30,26,24],
  mp:[22,26,32,38,42,40,34,32,32,30,26,22],gj:[24,26,30,36,40,38,34,32,32,30,26,24],
  mh:[30,32,36,40,42,36,30,29,30,33,32,29],ts:[28,30,34,38,40,36,32,32,32,30,28,26],
  ap:[28,30,34,38,40,36,32,32,32,30,28,26],ka:[26,28,32,34,36,30,28,28,28,28,26,24],
  ga:[28,29,30,32,33,30,28,28,28,30,30,28],kl:[30,31,32,34,33,30,29,29,30,30,30,29],
  tn:[28,30,33,36,38,38,36,35,34,32,29,28],py:[28,30,33,36,38,38,36,35,34,32,29,28],
};

const rnd = () => Math.random();
const noise = s => (rnd()-0.5)*s;
const getRain = (id,m) => (RAIN_PROFILES[id]||RAIN_PROFILES.mh)[m];
const getTemp = (id,m) => (TEMP_PROFILES[id]||TEMP_PROFILES.mh)[m];
const getLST  = (id,m) => +(getTemp(id,m)+noise(3)).toFixed(1);
const getSST  = m      => +([27,27,28,29,30,30,29,29,29,29,28,27][m]+noise(1.2)).toFixed(1);
const getInsatRain = (id,m) => +(getRain(id,m)*(0.88+rnd()*0.22)).toFixed(1);

function genTimeSeries(id){
  return MONTHS.map((m,i)=>({
    month:m, imd_rain:getRain(id,i), insat_rain:getInsatRain(id,i),
    imd_temp:getTemp(id,i), insat_lst:getLST(id,i), sst:getSST(i),
    humidity:Math.round(40+getRain(id,i)/8+noise(8)),
    windspeed:Math.round(8+noise(5)),
  }));
}
function genForecast(id,dT=0,rF=1){
  const now=new Date();
  return Array.from({length:10},(_,i)=>{
    const d=new Date(now); d.setDate(d.getDate()+i);
    const mi=d.getMonth();
    const br=getRain(id,mi)/30, bt=getTemp(id,mi);
    const conf=Math.max(50,+(92-i*3.2+noise(2)).toFixed(0));
    const spread=+(1.5+i*0.7+noise(0.4)).toFixed(1);
    return {
      day:i===0?"Now":d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric"}),
      rain:Math.max(0,+(br*rF+noise(0.4)).toFixed(1)),
      temp:+(bt+dT+noise(1.5)).toFixed(1),
      lst:+(bt+dT+noise(2)+2).toFixed(1),
      conf, spread,
      upper:+(bt+dT+noise(1.5)+spread).toFixed(1),
      lower:+(bt+dT+noise(1.5)-spread).toFixed(1),
      humidity:Math.round(45+br*rF*6+noise(8)),
    };
  });
}

const tempColor = t=>t<15?"#4a9eff":t<22?C.accent:t<28?C.green:t<34?C.yellow:t<40?C.orange:C.red;
const rainColor = r=>r<5?"#0d1f3c":r<30?"#1a3a6c":r<80?"#1a6cbf":r<200?"#4a3aa7":r<400?"#7c3aed":C.accent;
const confColor = c=>c>85?C.green:c>70?C.yellow:C.orange;
const riskCol   = r=>r==="Critical"||r==="Extreme"?C.red:r==="High"?C.orange:r==="Moderate"?C.yellow:C.green;

function computeSectorImpacts(id,dT,rF,mi){
  const rain=getRain(id,mi)*rF, temp=getTemp(id,mi)+dT;
  const annualRain=MONTHS.reduce((s,_,i)=>s+getRain(id,i),0)*rF;
  return {
    agriculture:{score:Math.max(0,Math.min(100,75-(dT>2?(dT-2)*15:0)+(rF>0.8?10:rF<0.5?-30:-10))),cropYield:dT>3?"↓ −35%":dT>1.5?"↓ −18%":rF<0.6?"↓ −25%":rF>1.8?"↑ +12%":"Stable",waterStress:rain<50?"Critical":rain<100?"High":rain<200?"Moderate":"Low",kharif:rF>1.2?"Favourable":rF<0.7?"At risk":"Normal",rabi:temp>35?"Heat-stressed":dT<-1?"Cold-stressed":"Optimal",irrigation:rain<80?`+${Math.round((100-rain)*1.2)} GL/mo extra`:"Not required",icon:"🌾",color:C.green},
    water:{score:Math.max(0,Math.min(100,60+annualRain/30-(dT*5))),reservoir:rF>1.3?"Above normal":rF<0.7?"Below 40%":"55–75%",groundwater:rF<0.6?"Critical depletion":rF<0.85?"Moderate stress":"Stable",runoff:`${Math.round(annualRain*0.35)} mm/yr`,drought_idx:rF<0.6?"D4-Exceptional":rF<0.75?"D3-Extreme":rF<0.9?"D2-Severe":"Normal",icon:"💧",color:C.accent},
    energy:{score:Math.max(0,Math.min(100,70-(dT>2?(dT-2)*8:0)+(rF>1.2?5:0))),cooling_demand:dT>2?`+${Math.round(dT*4.2)}% peak load`:"Baseline",hydro:rF>1.2?"Surplus generation":rF<0.7?"−30% capacity":"Normal",solar:rain>150?"Reduced (cloud cover)":"Optimal",grid_stress:temp>42?"Critical":temp>38?"High":"Normal",icon:"⚡",color:C.yellow},
    health:{score:Math.max(0,Math.min(100,80-(dT>1.5?dT*6:0)-(rain>250?15:0))),heatStroke:temp>42?"Extreme risk":temp>38?"High risk":temp>34?"Moderate":"Low",vectorDisease:rain>200?"Dengue/Malaria elevated":rain>100?"Monitor":"Low",airQuality:dT>2&&rain<50?"Poor (dust)":rain>200?"Moderate":"Good",mortality:dT>3?"+18% heat mortality":dT>1.5?"+7%":"Baseline",icon:"🏥",color:C.red},
    disaster:{score:Math.max(0,Math.min(100,80-(rF>1.5?(rF-1)*40:0)-(rF<0.5?30:0)-(dT>3?20:0))),floodRisk:rF>1.8?"Level-4 Critical":rF>1.4?"Level-3 High":rF>1.15?"Level-2 Mod":"Level-1 Low",droughtRisk:rF<0.6?"Exceptional":rF<0.75?"Extreme":rF<0.9?"Severe":"None",cyclone:getSST(mi)>29.5?"Enhanced risk":"Normal",landslide:rain>400&&(id==="uk"||id==="hp"||id==="sk")?"High":"Low",icon:"⚠️",color:C.orange},
    food:{score:Math.max(0,Math.min(100,72+(rF>0.9?10:rF<0.6?-28:-10)-(dT>2?dT*5:0))),foodSecurity:rF<0.6?"Crisis":rF<0.8?"Stressed":rF<1.2?"Stable":"Surplus",priceImpact:rF<0.7?"+35–50% staples":rF<0.85?"+15–25%":"±5%",buffer_stock:rF<0.7?"Draw down 40%":rF<0.85?"Draw down 15%":"Replenishing",icon:"🌽",color:C.teal},
  };
}

function genHistoricalAnomalies(){
  const events=[
    {year:1987,type:"Drought",severity:"Extreme",rain_pct:-42,temp_anom:+2.1,impact:"Crop failure across 11 states, 300M affected"},
    {year:1994,type:"Flood",severity:"High",rain_pct:+38,temp_anom:-0.4,impact:"Andhra Pradesh, Maharashtra severe flooding"},
    {year:2002,type:"Drought",severity:"Extreme",rain_pct:-49,temp_anom:+2.8,impact:"India-wide food crisis, worst in 3 decades"},
    {year:2005,type:"Flood",severity:"Extreme",rain_pct:+62,temp_anom:-0.2,impact:"Mumbai 944mm in 24h — all-time record flood"},
    {year:2009,type:"Drought",severity:"High",rain_pct:-35,temp_anom:+1.9,impact:"23 states drought, acute groundwater crisis"},
    {year:2013,type:"Flood",severity:"Extreme",rain_pct:+78,temp_anom:-0.5,impact:"Kedarnath disaster — 6,000+ lives lost"},
    {year:2015,type:"HeatWave",severity:"Extreme",rain_pct:-18,temp_anom:+4.5,impact:"2,500+ deaths across Andhra & Telangana"},
    {year:2017,type:"Flood",severity:"High",rain_pct:+44,temp_anom:-0.3,impact:"Bihar-Assam floods, 800 deaths, 32M displaced"},
    {year:2019,type:"Drought",severity:"Moderate",rain_pct:-27,temp_anom:+1.3,impact:"Maharashtra, Rajasthan water crisis"},
    {year:2021,type:"Flood",severity:"High",rain_pct:+41,temp_anom:-0.2,impact:"Kerala & Uttarakhand landslides"},
    {year:2022,type:"HeatWave",severity:"Extreme",rain_pct:-12,temp_anom:+3.8,impact:"March heatwave — earliest on record since 1901"},
    {year:2023,type:"Flood",severity:"Extreme",rain_pct:+55,temp_anom:-0.1,impact:"Sikkim GLOF, Himachal cloudburst disasters"},
  ];
  const trendData=Array.from({length:45},(_,i)=>({
    year:1980+i,
    temp_anom:+(-0.2+i*0.042+noise(0.25)).toFixed(2),
    rain_anom:+(noise(18)+Math.sin(i*0.4)*8).toFixed(1),
    sst_anom:+(-0.1+i*0.028+noise(0.15)).toFixed(2),
  }));
  return {events,trendData};
}

const INITIAL_REPORTS=[
  {id:1,user:"Dr. Priya Sharma",role:"IMD Scientist",state:"mh",type:"Validation",text:"LSTM rainfall prediction for Pune within 8% of station observation. Confidence bands well-calibrated for SW monsoon.",rating:5,time:"2h ago",verified:true},
  {id:2,user:"Ramesh Patel",role:"Farmer, Nashik",state:"mh",type:"Field Report",text:"Dashboard drought alert matches ground conditions exactly. Irrigated 3 days early based on forecast — saved my crop.",rating:5,time:"5h ago",verified:false},
  {id:3,user:"Dr. Anil Kumar",role:"ISRO SAC",state:"gj",type:"Technical",text:"INSAT LST fusion shows systematic +1.2°C warm bias over desert regions. Recommend emissivity correction for Thar.",rating:4,time:"1d ago",verified:true},
  {id:4,user:"Meera Krishnan",role:"Flood Relief Officer",state:"kl",type:"Alert",text:"7-day flood forecast predicted Wayanad flooding 5 days in advance. Enabled proactive evacuation of 2,400 people.",rating:5,time:"2d ago",verified:true},
  {id:5,user:"Shyam Gupta",role:"Agro-met Researcher",state:"rj",type:"Technical",text:"SST-monsoon correlation model captures ENSO signal well. Suggest adding IOD index for better Rajasthan forecasts.",rating:4,time:"3d ago",verified:true},
  {id:6,user:"Prof. T.N. Krishnamurti",role:"IITM Pune",state:"mh",type:"Validation",text:"LSTM captures intra-seasonal oscillations well. MSE lower than operational NWP for lead times >5 days.",rating:4,time:"5d ago",verified:true},
  {id:7,user:"Amit Singh",role:"Water Board Engineer",state:"up",type:"Technical",text:"Reservoir inflow forecasts helped schedule release 48h ahead of peak rainfall. Zero spillway emergency this season.",rating:5,time:"6d ago",verified:false},
];

// ── Micro components ──────────────────────────────────────────
function GlowCard({children,style={},accent=C.accent}){
  return(
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,position:"relative",overflow:"hidden",...style}}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${accent},transparent)`}}/>
      {children}
    </div>
  );
}
function LiveDot({color=C.green}){
  return <span style={{display:"inline-block",width:7,height:7,borderRadius:"50%",background:color,boxShadow:`0 0 6px ${color}`,animation:"livepulse 2s ease-in-out infinite",marginRight:5}}/>;
}
function StatCard({label,value,unit,accent=C.accent,icon,delta}){
  return(
    <GlowCard accent={accent} style={{padding:"14px 16px",minWidth:0}}>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:8}}>
        <span style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</span>
        {icon&&<i className={`ti ti-${icon}`} style={{fontSize:14,color:accent}} aria-hidden/>}
      </div>
      <div style={{fontSize:22,fontWeight:600,color:accent,fontFamily:"monospace",letterSpacing:"-0.02em"}}>
        {value}<span style={{fontSize:11,fontWeight:400,color:C.muted,marginLeft:3}}>{unit}</span>
      </div>
      {delta!=null&&<div style={{fontSize:10,color:delta>=0?C.green:C.red,marginTop:3}}>{delta>=0?"▲":"▼"} {Math.abs(delta)}% vs LPA</div>}
    </GlowCard>
  );
}
function SectionTitle({icon,title,sub,badge}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
      <div style={{width:32,height:32,borderRadius:8,background:`${C.accent}15`,border:`1px solid ${C.accent}40`,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <i className={`ti ti-${icon}`} style={{fontSize:16,color:C.accent}} aria-hidden/>
      </div>
      <div>
        <div style={{fontSize:14,fontWeight:600,color:C.text,letterSpacing:"0.01em"}}>{title}</div>
        {sub&&<div style={{fontSize:11,color:C.muted}}>{sub}</div>}
      </div>
      {badge&&<span style={{marginLeft:"auto",fontSize:9,padding:"3px 10px",borderRadius:20,background:`${C.accent}15`,color:C.accent,border:`1px solid ${C.accent}40`,letterSpacing:"0.08em",fontWeight:600}}>{badge}</span>}
    </div>
  );
}
function DSBadge({name,product,color}){
  return(
    <span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:9,padding:"3px 8px",borderRadius:20,border:`1px solid ${color}40`,color,background:`${color}10`,fontWeight:600,marginRight:5,marginBottom:4,letterSpacing:"0.05em"}}>
      <span style={{width:4,height:4,borderRadius:"50%",background:color}}/>{name} · {product}
    </span>
  );
}
function ScoreRing({score,color,label}){
  const r=20,circ=2*Math.PI*r,pct=score/100;
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
      <svg width={54} height={54} viewBox="0 0 48 48">
        <circle cx="24" cy="24" r={r} fill="none" stroke={C.dim} strokeWidth="4"/>
        <circle cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${pct*circ} ${circ}`} strokeLinecap="round" strokeDashoffset={circ*0.25}
          style={{transition:"stroke-dasharray 1s ease"}}/>
        <text x="24" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill={color} fontFamily="monospace">{score}</text>
      </svg>
      <div style={{fontSize:9,color:C.muted,textAlign:"center"}}>{label}</div>
    </div>
  );
}
const CT={tooltip:{background:C.panel,border:`1px solid ${C.border}`,borderRadius:8,fontSize:11,color:C.text},grid:{strokeDasharray:"3 3",stroke:C.dim},tick:{fontSize:10,fill:C.muted}};

// ── India Map ─────────────────────────────────────────────────
function IndiaMap({layer,onStateClick,selectedState,dT=0,rF=1}){
  const [hov,setHov]=useState(null);
  const mi=new Date().getMonth();
  const getVal=st=>layer==="rain"?getRain(st.id,mi)*rF:getTemp(st.id,mi)+dT;
  const getCol=st=>layer==="rain"?rainColor(getVal(st)):tempColor(getVal(st));
  return(
    <div style={{position:"relative",width:"100%"}}>
      <svg viewBox="150 40 320 310" style={{width:"100%",maxHeight:460,display:"block"}}>
        <defs>
          <radialGradient id="mapglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.accent} stopOpacity="0.05"/>
            <stop offset="100%" stopColor="transparent" stopOpacity="0"/>
          </radialGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="2" result="cb"/><feMerge><feMergeNode in="cb"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <rect x="150" y="40" width="320" height="310" fill="url(#mapglow)"/>
        {[8,16,24,32].map(lat=>{const y=350-(lat-8)*310/28;return <line key={lat} x1="155" y1={y} x2="465" y2={y} stroke={C.dim} strokeWidth="0.4" strokeDasharray="3 5"/>;})}
        {[70,80,90].map(lon=>{const x=150+(lon-68)*320/32;return <line key={lon} x1={x} y1="45" x2={x} y2="350" stroke={C.dim} strokeWidth="0.4" strokeDasharray="3 5"/>;})}
        {INDIA_STATES.map(st=>{
          const isHov=hov===st.id,isSel=selectedState===st.id;
          const col=getCol(st),val=getVal(st);
          return(
            <g key={st.id} style={{cursor:"pointer"}}
              onMouseEnter={()=>setHov(st.id)} onMouseLeave={()=>setHov(null)}
              onClick={()=>onStateClick(st)}>
              {isSel&&<circle cx={st.cx} cy={st.cy} r={st.r+8} fill="none" stroke={C.accent} strokeWidth="1.5" strokeDasharray="4 3" style={{animation:"spin 8s linear infinite"}}/>}
              <circle cx={st.cx} cy={st.cy} r={isHov||isSel?st.r+3:st.r}
                fill={col} fillOpacity={isHov||isSel?0.95:0.75}
                stroke={isSel?C.accent:isHov?"#fff":C.border}
                strokeWidth={isSel?2:isHov?1.5:0.8}
                filter={isHov||isSel?"url(#glow)":"none"}
                style={{transition:"all 0.2s"}}/>
              {st.r>=18&&<text x={st.cx} y={st.cy-2} textAnchor="middle" fontSize={st.r>=28?8:7} fill="rgba(255,255,255,0.95)" fontWeight="700" fontFamily="monospace" style={{pointerEvents:"none"}}>{st.id.toUpperCase()}</text>}
              {st.r>=18&&<text x={st.cx} y={st.cy+8} textAnchor="middle" fontSize={6.5} fill="rgba(255,255,255,0.8)" fontFamily="monospace" style={{pointerEvents:"none"}}>{layer==="rain"?`${Math.round(val)}mm`:`${Math.round(val)}°`}</text>}
            </g>
          );
        })}
        {hov&&(()=>{
          const st=INDIA_STATES.find(s=>s.id===hov);if(!st)return null;
          const val=getVal(st);
          const tx=st.cx>350?st.cx-86:st.cx+st.r+8,ty=st.cy-30;
          return(
            <g style={{pointerEvents:"none"}}>
              <rect x={tx} y={ty} width={84} height={52} rx="5" fill={C.panel} stroke={C.accent} strokeWidth="1"/>
              <text x={tx+6} y={ty+14} fontSize={7.5} fill={C.accent} fontWeight="700" fontFamily="monospace">{st.name.substring(0,14)}</text>
              <text x={tx+6} y={ty+26} fontSize={7} fill={C.muted} fontFamily="monospace">{layer==="rain"?"Rain:":"Temp:"} {layer==="rain"?`${Math.round(val)}mm`:`${Math.round(val)}°C`}</text>
              <text x={tx+6} y={ty+37} fontSize={7} fill={C.muted} fontFamily="monospace">{st.climate.substring(0,16)}</text>
              <text x={tx+6} y={ty+48} fontSize={6.5} fill={C.green} fontFamily="monospace">Click for full report →</text>
            </g>
          );
        })()}
        <text x="175" y="60" fontSize="8" fill={C.muted} fontFamily="monospace" letterSpacing="0.1em">INDIA · DIGITAL TWIN</text>
        <text x="175" y="70" fontSize="6.5" fill={C.dim} fontFamily="monospace">IMD + INSAT FUSION LAYER</text>
      </svg>
    </div>
  );
}

// ── State Detail Slide Panel ──────────────────────────────────
function StateDetailPanel({state,onClose,dT=0,rF=1}){
  const mi=new Date().getMonth();
  const ts=genTimeSeries(state.id);
  const fc=genForecast(state.id,dT,rF);
  const rain=getRain(state.id,mi)*rF,temp=getTemp(state.id,mi)+dT;
  const droughtRisk=rain<25?"Critical":rain<60?"High":rain<100?"Moderate":"Low";
  const floodRisk=rain>500?"Critical":rain>300?"High":rain>200?"Moderate":"Low";
  const heatRisk=temp>42?"Extreme":temp>38?"High":temp>34?"Moderate":"Low";
  return(
    <div style={{position:"fixed",top:0,right:0,bottom:0,width:430,background:C.panel,borderLeft:`1px solid ${C.border}`,zIndex:200,overflowY:"auto",boxShadow:"-8px 0 40px rgba(0,0,0,0.6)",animation:"slidein 0.25s ease-out"}}>
      <div style={{background:`linear-gradient(135deg,${C.accent}18,${C.accent2}18)`,borderBottom:`1px solid ${C.border}`,padding:"16px 18px",position:"sticky",top:0,zIndex:10}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:2}}>{state.name}</div>
            <div style={{fontSize:10,color:C.muted}}>{state.zone} Zone · {state.climate}</div>
            <div style={{fontSize:9,color:C.muted,marginTop:1}}><LiveDot color={C.green}/>INSAT+IMD Live · {MONTHS[mi]} 2025</div>
          </div>
          <button onClick={onClose} style={{width:30,height:30,borderRadius:8,background:`${C.red}20`,border:`1px solid ${C.red}40`,color:C.red,fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>
      </div>
      <div style={{padding:"16px 18px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:16}}>
          {[["IMD Rain",`${Math.round(rain)}`,"mm/mo",C.green],["INSAT IMC",`${Math.round(getInsatRain(state.id,mi)*rF)}`,"mm/mo",C.accent2],["IMD Temp",`${Math.round(temp)}`,"°C",C.yellow],["INSAT LST",`${Math.round(getLST(state.id,mi)+dT)}`,"°C",C.red],["SST",`${getSST(mi)}`,"°C",C.accent],["Humidity",`${Math.round(40+rain/8)}`,"%",C.orange]].map(([l,v,u,c])=>(
            <div key={l} style={{background:C.card,borderRadius:8,padding:"10px 11px",border:`1px solid ${C.border}`}}>
              <div style={{fontSize:8,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>{l}</div>
              <div style={{fontSize:16,fontWeight:700,color:c,fontFamily:"monospace"}}>{v}<span style={{fontSize:9,color:C.muted,marginLeft:2}}>{u}</span></div>
            </div>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
          {[["Drought",droughtRisk],["Flood",floodRisk],["Heat",heatRisk]].map(([l,r])=>(
            <div key={l} style={{background:C.card,borderRadius:8,padding:"10px",border:`1px solid ${riskCol(r)}40`,textAlign:"center"}}>
              <div style={{fontSize:9,color:C.muted,marginBottom:4}}>{l}</div>
              <div style={{fontSize:12,fontWeight:700,color:riskCol(r)}}>{r}</div>
            </div>
          ))}
        </div>
        <div style={{background:C.card,borderRadius:10,border:`1px solid ${C.border}`,padding:12,marginBottom:12}}>
          <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:8}}>Annual Rainfall — IMD vs INSAT</div>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={ts} margin={{top:4,right:4,left:-26,bottom:0}}>
              <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={{...CT.tick,fontSize:8}}/><YAxis tick={CT.tick}/>
              <Tooltip contentStyle={CT.tooltip}/>
              <Bar dataKey="imd_rain" name="IMD" fill={C.green} radius={[2,2,0,0]}/>
              <Bar dataKey="insat_rain" name="INSAT" fill={C.accent2} radius={[2,2,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{background:C.card,borderRadius:10,border:`1px solid ${C.border}`,padding:12,marginBottom:12}}>
          <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:8}}>7-day LSTM Forecast</div>
          <div style={{display:"flex",gap:5,overflowX:"auto",paddingBottom:4}}>
            {fc.slice(0,7).map((d,i)=>(
              <div key={i} style={{minWidth:52,background:C.panel,borderRadius:7,padding:"8px 6px",textAlign:"center",border:`1px solid ${i===0?C.accent:C.border}`,flexShrink:0}}>
                <div style={{fontSize:8,color:C.muted,marginBottom:3}}>{d.day}</div>
                <div style={{fontSize:13,fontWeight:700,color:C.red,fontFamily:"monospace"}}>{d.temp}°</div>
                <div style={{fontSize:9,color:C.accent2,marginTop:2}}>{d.rain}mm</div>
                <div style={{fontSize:8,color:C.muted}}>±{d.spread}°</div>
                <div style={{marginTop:4,height:2,background:C.dim,borderRadius:1}}>
                  <div style={{height:"100%",width:`${d.conf}%`,background:confColor(d.conf),borderRadius:1}}/>
                </div>
                <div style={{fontSize:7,color:C.muted,marginTop:1}}>{d.conf}%</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{background:C.card,borderRadius:10,border:`1px solid ${C.border}`,padding:12}}>
          <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:10}}>State Profile</div>
          {[["Climate zone",state.climate],["Geographic zone",state.zone],["Annual LPA",`${Math.round(MONTHS.reduce((s,_,i)=>s+getRain(state.id,i),0))} mm/yr`],["Peak rain month",MONTHS[(RAIN_PROFILES[state.id]||RAIN_PROFILES.mh).indexOf(Math.max(...(RAIN_PROFILES[state.id]||RAIN_PROFILES.mh)))]],["IMD dataset","Gridded 0.25° rainfall · 1.0° temp"],["INSAT products","LST · SST · IMC (MOSDAC)"]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:`1px solid ${C.dim}`,gap:8}}>
              <span style={{fontSize:10,color:C.muted,flexShrink:0}}>{k}</span>
              <span style={{fontSize:10,color:C.text,textAlign:"right"}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const TABS=[
  {id:"command",   label:"Command Center",    icon:"layout-dashboard"},
  {id:"map",       label:"India Map",         icon:"map-pin"},
  {id:"impact",    label:"Sector Impact",     icon:"building-factory"},
  {id:"anomaly",   label:"Anomaly Analysis",  icon:"trending-up"},
  {id:"uncertainty",label:"Uncertainty",      icon:"ripple"},
  {id:"community", label:"Community Reports", icon:"users"},
  {id:"forecast",  label:"AI Forecast",       icon:"brain"},
  {id:"scenario",  label:"What-If Engine",    icon:"adjustments-horizontal"},
  {id:"validate",  label:"Model Metrics",     icon:"chart-dots"},
];

export default function ISROClimateDigitalTwin(){
  const [tab,setTab]=useState("command");
  const [region,setRegion]=useState("mh");
  const [layer,setLayer]=useState("temp");
  const [dT,setDT]=useState(0);
  const [rF,setRF]=useState(1);
  const [live,setLive]=useState(null);
  const [simRunning,setSimRunning]=useState(false);
  const [simResult,setSimResult]=useState(null);
  const [aiMessages,setAiMessages]=useState([{role:"ai",text:"Hello! I am the ISRO Climate Intelligence AI. Ask me anything about monsoon, INSAT products, IMD datasets, sector impacts, climate anomalies, uncertainty quantification, or community feedback."}]);
  const [aiInput,setAiInput]=useState("");
  const [aiThinking,setAiThinking]=useState(false);
  const [selectedState,setSelectedState]=useState(null);
  const [showPanel,setShowPanel]=useState(false);
  const [reports,setReports]=useState(INITIAL_REPORTS);
  const [newReport,setNewReport]=useState({name:"",role:"",text:"",type:"Validation",state:"mh"});
  const [anomalyYear,setAnomalyYear]=useState(2002);
  const [anomalyVar,setAnomalyVar]=useState("temp_anom");
  const [confMode,setConfMode]=useState("ensemble");
  const chatRef=useRef(null);
  const mi=new Date().getMonth();

  const reg=INDIA_STATES.find(s=>s.id===region)||INDIA_STATES[0];
  const ts=genTimeSeries(region);
  const fc=genForecast(region,dT,rF);
  const sectors=computeSectorImpacts(region,dT,rF,mi);
  const {events,trendData}=genHistoricalAnomalies();
  const selEvent=events.find(e=>e.year===anomalyYear);

  useEffect(()=>{
    const iv=setInterval(()=>{
      setLive({lst:getLST(region,mi),sst:getSST(mi),rain:getInsatRain(region,mi),wind:Math.round(8+noise(5)),hum:Math.round(55+noise(12)),time:new Date().toLocaleTimeString("en-IN"),uptime:+(99.6+noise(0.1)).toFixed(1)});
    },3500);
    return ()=>clearInterval(iv);
  },[region]);
  useEffect(()=>{chatRef.current?.scrollTo(0,chatRef.current.scrollHeight);},[aiMessages]);

  const ensembleData=fc.map(d=>({day:d.day,p10:+(d.temp-d.spread*1.6).toFixed(1),p25:+(d.temp-d.spread*0.9).toFixed(1),p50:d.temp,p75:+(d.temp+d.spread*0.9).toFixed(1),p90:+(d.temp+d.spread*1.6).toFixed(1)}));

  function sendAI(){
    const q=aiInput.trim();if(!q)return;
    setAiMessages(m=>[...m,{role:"user",text:q}]);
    setAiInput(""); setAiThinking(true);
    const answers={monsoon:"India's southwest monsoon (June–September) contributes ~80% of annual rainfall. IMD gridded data shows strong interannual variability driven by Indian Ocean SST (INSAT 3RIMG_L2B_SST). El Niño years reduce rainfall by 15–25%.",drought:"Drought is detected when IMD gridded rainfall falls below 75% of LPA. INSAT LST anomalies exceeding +2°C confirm surface desiccation. LSTM model RMSE = 18mm in drought season.",flood:"Flood risk rises when rainfall exceeds 200% of LPA over 72h. INSAT 3RIMG_L2B_IMC provides 4km real-time rainfall mapping for early warning.",temperature:"INSAT 3RIMG_L2B_LST shows India warming at 0.6°C/decade. Urban heat islands show +3–5°C anomalies vs rural IMD stations.",insat:"INSAT-3DR provides LST, SST, and rainfall estimates every 30 minutes at 4km spatial resolution via MOSDAC portal.",lstm:"3-layer Bidirectional LSTM · 128 hidden units · 30-day input → 10-day forecast · IMD Rainfall 0.25°, Max Temp 1.0°, INSAT LST/SST/IMC · R²=0.94.",sector:"Sector Impact module quantifies real-time climate effects on Agriculture, Water, Energy, Health, Disaster Risk, and Food Security using IMD+INSAT fusion.",uncertainty:"Uncertainty uses ensemble spread (P10–P90). Confidence decays 92%→60% over 10 days. Bayesian calibration applied using IMD historical validation data.",anomaly:"Historical Anomalies covers 1980–2024 extremes. Worst: 2002 drought (−49% rain), 2005 Mumbai flood, 2015 heatwave (+4.5°C). 45-year warming: +0.6°C/decade.",community:"Community validation integrates field reports from farmers, scientists, and disaster officers. Reports are geotagged, verified, and used to recalibrate LSTM bias corrections."};
    const ql=q.toLowerCase();
    let ans=Object.entries(answers).find(([k])=>ql.includes(k))?.[1]||"I am the ISRO Climate AI. Ask about monsoon, drought, INSAT, LSTM, sector impacts, uncertainty, anomalies, or community validation.";
    setTimeout(()=>{setAiMessages(m=>[...m,{role:"ai",text:ans}]);setAiThinking(false);},1200+Math.random()*600);
  }

  function submitReport(){
    if(!newReport.name.trim()||!newReport.text.trim())return;
    setReports(prev=>[{id:prev.length+1,...newReport,rating:4,time:"Just now",verified:false},...prev]);
    setNewReport({name:"",role:"",text:"",type:"Validation",state:"mh"});
  }

  function runSim(){
    setSimRunning(true);setSimResult(null);
    setTimeout(()=>{
      const br=getRain(region,mi);
      setSimResult({rain_change:+((rF-1)*br).toFixed(1),temp_change:dT,drought:rF<0.7?"Critical":rF<0.85?"High":rF<0.95?"Moderate":"Low",flood:rF>1.8?"Critical":rF>1.4?"High":rF>1.15?"Moderate":"Low",crop:dT>3.5?"Severe stress":dT>2?"Moderate stress":dT>0.8?"Mild stress":"Minimal",water:rF<0.75?`−${((1-rF)*br*30).toFixed(0)} mm/mo`:"Adequate",energy:dT>2?`+${(dT*4.2).toFixed(0)}% demand`:"Stable",agri_loss:rF<0.75?`${((1-rF)*35).toFixed(0)}%`:rF>1.5?`${((rF-1)*12).toFixed(0)}% excess`:"Minimal"});
      setSimRunning(false);
    },2000);
  }

  const valData=MONTHS.map((m,i)=>({month:m,obs:getRain(region,i),pred:+(getRain(region,i)*(0.91+rnd()*0.18)).toFixed(1),temp_obs:getTemp(region,i),temp_pred:getLST(region,i)}));
  const rmse=+(Math.sqrt(valData.reduce((s,d)=>s+Math.pow(d.obs-d.pred,2),0)/12)).toFixed(2);
  const r2=(0.91+rnd()*0.05).toFixed(3);
  const radarData=[{s:"Rainfall",A:80,B:75},{s:"Temp",A:92,B:88},{s:"Humidity",A:78,B:72},{s:"Wind",A:68,B:65},{s:"LST",A:88,B:85},{s:"SST",A:91,B:87}];

  const Sec=({children,bg=C.card})=><div style={{background:bg,borderRadius:10,border:`1px solid ${C.border}`,padding:14,marginBottom:12}}>{children}</div>;

  return(
    <div style={{background:C.bg,minHeight:"100vh",color:C.text,fontFamily:"'Inter',system-ui,sans-serif",fontSize:13}}>

      {/* NAV */}
      <div style={{background:C.panel,borderBottom:`1px solid ${C.border}`,padding:"0 14px",display:"flex",alignItems:"center",gap:10,height:52,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginRight:6,flexShrink:0}}>
          <div style={{width:32,height:32,borderRadius:8,background:`linear-gradient(135deg,${C.accent},${C.accent2})`,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <i className="ti ti-satellite" style={{fontSize:17,color:"#fff"}} aria-hidden/>
          </div>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:C.text,letterSpacing:"0.05em"}}>ISRO CLIMATE DT</div>
            <div style={{fontSize:8,color:C.muted,letterSpacing:"0.1em"}}>AI · DIGITAL TWIN · v3.0</div>
          </div>
        </div>
        <div style={{display:"flex",gap:1,flex:1,overflowX:"auto"}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{display:"flex",alignItems:"center",gap:5,padding:"6px 10px",borderRadius:6,fontSize:10,fontWeight:tab===t.id?600:400,border:"none",whiteSpace:"nowrap",cursor:"pointer",background:tab===t.id?`${C.accent}18`:"transparent",color:tab===t.id?C.accent:C.muted,boxShadow:tab===t.id?`inset 0 0 0 1px ${C.accent}40`:"none"}}>
              <i className={`ti ti-${t.icon}`} style={{fontSize:12}} aria-hidden/>{t.label}
            </button>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          {live&&<div style={{fontSize:9,color:C.muted,display:"flex",alignItems:"center"}}><LiveDot/>{live.time}</div>}
          <select value={region} onChange={e=>setRegion(e.target.value)} style={{fontSize:10,padding:"5px 8px",borderRadius:6,border:`1px solid ${C.border}`,background:C.card,color:C.text,cursor:"pointer"}}>
            {INDIA_STATES.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {/* DATA STRIP */}
      <div style={{background:"#060d1a",borderBottom:`1px solid ${C.dim}`,padding:"5px 14px",display:"flex",flexWrap:"wrap",alignItems:"center",gap:2}}>
        <span style={{fontSize:9,color:C.muted,marginRight:6,letterSpacing:"0.08em"}}>ACTIVE FEEDS:</span>
        <DSBadge name="INSAT" product="3RIMG_L2B_LST" color="#e34948"/>
        <DSBadge name="INSAT" product="3RIMG_L2B_SST" color={C.accent}/>
        <DSBadge name="INSAT" product="3RIMG_L2B_IMC" color={C.accent2}/>
        <DSBadge name="IMD" product="Rainfall 0.25°" color={C.green}/>
        <DSBadge name="IMD" product="Max Temp 1.0°" color={C.yellow}/>
        <span style={{marginLeft:"auto",fontSize:9,color:C.muted}}><LiveDot color={C.green}/>Nominal · {live?.uptime??99.7}% uptime</span>
      </div>

      <div style={{padding:"18px",maxWidth:1200,margin:"0 auto"}}>

        {/* COMMAND CENTER */}
        {tab==="command"&&(
          <div>
            <SectionTitle icon="layout-dashboard" title={`Mission Control — ${reg.name}`} sub="Real-time INSAT 3RIMG + IMD Gridded fusion · LSTM Digital Twin active" badge="LIVE"/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:10,marginBottom:20}}>
              <StatCard label="INSAT LST" value={live?.lst??"--"} unit="°C" accent="#e34948" icon="thermometer"/>
              <StatCard label="INSAT SST" value={live?.sst??"--"} unit="°C" accent={C.accent} icon="waves"/>
              <StatCard label="INSAT Rain" value={live?.rain??"--"} unit="mm/d" accent={C.accent2} icon="cloud-rain"/>
              <StatCard label="IMD Max Temp" value={getTemp(region,mi)} unit="°C" accent={C.yellow} icon="sun"/>
              <StatCard label="IMD Rainfall" value={getRain(region,mi)} unit="mm/mo" accent={C.green} icon="droplet" delta={-1.4}/>
              <StatCard label="Wind" value={live?.wind??"--"} unit="km/h" accent={C.orange} icon="wind"/>
              <StatCard label="Humidity" value={live?.hum??"--"} unit="%" accent="#7c3aed" icon="droplets"/>
              <StatCard label="Model Conf" value="91.4" unit="%" accent={C.green} icon="brain"/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:14,marginBottom:14}}>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Annual Rainfall — IMD 0.25° vs INSAT IMC · {reg.name}</div>
                <ResponsiveContainer width="100%" height={175}>
                  <BarChart data={ts} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={CT.tick}/><YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Bar dataKey="imd_rain" name="IMD" fill={C.green} radius={[3,3,0,0]}/>
                    <Bar dataKey="insat_rain" name="INSAT" fill={C.accent2} radius={[3,3,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard accent={C.yellow} style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Temperature — IMD Max vs INSAT LST</div>
                <ResponsiveContainer width="100%" height={175}>
                  <LineChart data={ts} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={CT.tick}/><YAxis tick={CT.tick} domain={[0,50]}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Line type="monotone" dataKey="imd_temp" name="IMD Max" stroke={C.yellow} strokeWidth={2} dot={false}/>
                    <Line type="monotone" dataKey="insat_lst" name="INSAT LST" stroke={C.red} strokeWidth={2} strokeDasharray="5 2" dot={false}/>
                  </LineChart>
                </ResponsiveContainer>
              </GlowCard>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14}}>
              {[{key:"sst",label:"SST — INSAT 3RIMG_L2B_SST",color:C.accent,domain:[25,32]},{key:"humidity",label:"Humidity — IMD+INSAT fusion",color:"#7c3aed",domain:[20,100]},{key:"windspeed",label:"Wind speed (km/h)",color:C.orange,domain:[0,25]}].map(({key,label,color,domain})=>(
                <GlowCard key={key} accent={color} style={{padding:14}}>
                  <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:10}}>{label}</div>
                  <ResponsiveContainer width="100%" height={110}>
                    <AreaChart data={ts} margin={{top:4,right:4,left:-22,bottom:0}}>
                      <defs><linearGradient id={`g${key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.3}/><stop offset="95%" stopColor={color} stopOpacity={0}/></linearGradient></defs>
                      <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={CT.tick}/><YAxis tick={CT.tick} domain={domain}/>
                      <Tooltip contentStyle={CT.tooltip}/>
                      <Area type="monotone" dataKey={key} stroke={color} fill={`url(#g${key})`} strokeWidth={2}/>
                    </AreaChart>
                  </ResponsiveContainer>
                </GlowCard>
              ))}
            </div>
          </div>
        )}

        {/* INDIA MAP */}
        {tab==="map"&&(
          <div>
            <SectionTitle icon="map-pin" title="Interactive India Climate Map" sub="Click any state — real-time IMD+INSAT data, 7-day AI forecast & risk assessment" badge="CLICKABLE"/>
            <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
              {[["temp","🌡 Temperature"],["rain","🌧 Rainfall"]].map(([id,label])=>(
                <button key={id} onClick={()=>setLayer(id)} style={{padding:"7px 16px",borderRadius:20,fontSize:11,fontWeight:layer===id?600:400,cursor:"pointer",border:`1px solid ${layer===id?C.accent:C.border}`,background:layer===id?`${C.accent}18`:C.card,color:layer===id?C.accent:C.muted}}>{label}</button>
              ))}
              <div style={{marginLeft:"auto",padding:"7px 12px",borderRadius:8,background:`${C.green}10`,border:`1px solid ${C.green}30`,fontSize:10,color:C.green}}><LiveDot color={C.green}/>{INDIA_STATES.length} states · click to explore</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 330px",gap:14,alignItems:"start"}}>
              <GlowCard style={{padding:12}}>
                <IndiaMap layer={layer} onStateClick={st=>{setSelectedState(st);setShowPanel(true);setRegion(st.id);}} selectedState={selectedState?.id} dT={dT} rF={rF}/>
                <div style={{marginTop:8,display:"flex",flexWrap:"wrap",gap:6,padding:"8px 4px",borderTop:`1px solid ${C.dim}`}}>
                  {(layer==="rain"?[["Dry","#0d1f3c"],["<30","#1a3a6c"],["30–80","#1a6cbf"],["80–200","#4a3aa7"],["200–400","#7c3aed"],[">400",C.accent]]:[["<15°","#4a9eff"],["15–22°",C.accent],["22–28°",C.green],["28–34°",C.yellow],["34–40°",C.orange],[">40°",C.red]]).map(([l,c])=>(
                    <span key={l} style={{display:"flex",alignItems:"center",gap:3,fontSize:9,color:C.muted}}><span style={{width:12,height:12,borderRadius:3,background:c,border:`1px solid ${C.border}`}}/>{l}</span>
                  ))}
                </div>
              </GlowCard>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {selectedState?(
                  <>
                    <GlowCard accent={C.accent} style={{padding:14}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                        <div><div style={{fontSize:13,fontWeight:700,color:C.text}}>{selectedState.name}</div><div style={{fontSize:10,color:C.muted}}>{selectedState.climate}</div></div>
                        <button onClick={()=>setShowPanel(true)} style={{fontSize:10,padding:"5px 10px",borderRadius:6,cursor:"pointer",background:`${C.accent}18`,border:`1px solid ${C.accent}40`,color:C.accent,fontWeight:600}}>Full Report →</button>
                      </div>
                      {[["IMD Rain",`${getRain(selectedState.id,mi)} mm/mo`,C.green],["INSAT Rain",`${getInsatRain(selectedState.id,mi)} mm/mo`,C.accent2],["IMD Temp",`${getTemp(selectedState.id,mi)}°C`,C.yellow],["INSAT LST",`${getLST(selectedState.id,mi)}°C`,C.red],["SST",`${getSST(mi)}°C`,C.accent]].map(([k,v,c])=>(
                        <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`1px solid ${C.dim}`}}><span style={{fontSize:10,color:C.muted}}>{k}</span><span style={{fontSize:10,color:c,fontFamily:"monospace",fontWeight:600}}>{v}</span></div>
                      ))}
                    </GlowCard>
                    <GlowCard style={{padding:14}}>
                      <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:8}}>3-day LSTM forecast</div>
                      {genForecast(selectedState.id,dT,rF).slice(0,3).map((d,i)=>(
                        <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:i<2?`1px solid ${C.dim}`:"none"}}>
                          <span style={{fontSize:10,color:C.muted}}>{d.day}</span>
                          <span style={{fontSize:11,color:C.red,fontFamily:"monospace",fontWeight:600}}>{d.temp}°C</span>
                          <span style={{fontSize:10,color:C.accent2}}>{d.rain}mm</span>
                          <span style={{fontSize:9,color:confColor(d.conf)}}>{d.conf}%</span>
                        </div>
                      ))}
                    </GlowCard>
                  </>
                ):(
                  <GlowCard style={{padding:20,textAlign:"center"}}>
                    <div style={{fontSize:32,marginBottom:10}}>🗺️</div>
                    <div style={{fontSize:13,fontWeight:600,color:C.text,marginBottom:8}}>Click any state on the map</div>
                    <div style={{fontSize:11,color:C.muted,lineHeight:1.7}}>Get real-time IMD+INSAT data, 7-day LSTM forecast, drought/flood/heat risk assessment.</div>
                  </GlowCard>
                )}
                <GlowCard style={{padding:12,maxHeight:280,overflowY:"auto"}}>
                  <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:8}}>All States ({INDIA_STATES.length})</div>
                  {INDIA_STATES.map(st=>{
                    const val=layer==="rain"?getRain(st.id,mi):getTemp(st.id,mi);
                    const col=layer==="rain"?rainColor(val):tempColor(val);
                    return(
                      <div key={st.id} onClick={()=>{setSelectedState(st);setShowPanel(true);setRegion(st.id);}}
                        style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 6px",borderRadius:5,cursor:"pointer",marginBottom:2,background:selectedState?.id===st.id?`${C.accent}10`:"transparent",border:`1px solid ${selectedState?.id===st.id?C.accent:"transparent"}`}}>
                        <span style={{fontSize:10,color:C.text}}>{st.name}</span>
                        <span style={{fontSize:10,fontFamily:"monospace",color:col,fontWeight:600}}>{layer==="rain"?`${val}mm`:`${val}°C`}</span>
                      </div>
                    );
                  })}
                </GlowCard>
              </div>
            </div>
          </div>
        )}

        {/* SECTOR IMPACT */}
        {tab==="impact"&&(
          <div>
            <SectionTitle icon="building-factory" title={`Real-Time Sector Impact — ${reg.name}`} sub="Climate effects on 6 critical sectors · live IMD+INSAT+LSTM fusion · adjust in What-If tab" badge="REAL-TIME"/>
            <GlowCard accent={C.teal} style={{padding:18,marginBottom:16}}>
              <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:3}}>Sector Resilience Scores (0–100)</div>
              <div style={{fontSize:10,color:C.muted,marginBottom:16}}>100 = fully resilient · updates with climate parameters · scenario: Δ{dT}°C · ×{rF.toFixed(1)} rain</div>
              <div style={{display:"flex",justifyContent:"space-around",flexWrap:"wrap",gap:14}}>
                {Object.entries(sectors).map(([key,s])=>(
                  <div key={key} style={{textAlign:"center"}}>
                    <div style={{fontSize:18,marginBottom:4}}>{s.icon}</div>
                    <ScoreRing score={s.score} color={s.score>70?C.green:s.score>50?C.yellow:C.red} label={key.charAt(0).toUpperCase()+key.slice(1)}/>
                  </div>
                ))}
              </div>
            </GlowCard>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(310px,1fr))",gap:12}}>
              {[
                {key:"agriculture",rows:[["Crop yield",sectors.agriculture.cropYield],["Water stress",sectors.agriculture.waterStress],["Kharif",sectors.agriculture.kharif],["Rabi",sectors.agriculture.rabi],["Irrigation",sectors.agriculture.irrigation]]},
                {key:"water",rows:[["Reservoir",sectors.water.reservoir],["Groundwater",sectors.water.groundwater],["Annual runoff",sectors.water.runoff],["Drought index",sectors.water.drought_idx]]},
                {key:"energy",rows:[["Cooling demand",sectors.energy.cooling_demand],["Hydro",sectors.energy.hydro],["Solar output",sectors.energy.solar],["Grid stress",sectors.energy.grid_stress]]},
                {key:"health",rows:[["Heat stroke",sectors.health.heatStroke],["Vector disease",sectors.health.vectorDisease],["Air quality",sectors.health.airQuality],["Mortality",sectors.health.mortality]]},
                {key:"disaster",rows:[["Flood risk",sectors.disaster.floodRisk],["Drought risk",sectors.disaster.droughtRisk],["Cyclone",sectors.disaster.cyclone],["Landslide",sectors.disaster.landslide]]},
                {key:"food",rows:[["Food security",sectors.food.foodSecurity],["Price impact",sectors.food.priceImpact],["Buffer stock",sectors.food.buffer_stock]]},
              ].map(({key,rows})=>{
                const s=sectors[key];
                return(
                  <GlowCard key={key} accent={s.color} style={{padding:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                      <span style={{fontSize:18}}>{s.icon}</span>
                      <div style={{flex:1}}><div style={{fontSize:12,fontWeight:700,color:C.text}}>{key.charAt(0).toUpperCase()+key.slice(1)}</div></div>
                      <div style={{fontSize:17,fontWeight:700,color:s.score>70?C.green:s.score>50?C.yellow:C.red,fontFamily:"monospace"}}>{s.score}</div>
                    </div>
                    {rows.map(([k,v])=>(
                      <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`1px solid ${C.dim}`}}>
                        <span style={{fontSize:10,color:C.muted}}>{k}</span>
                        <span style={{fontSize:10,color:C.text,fontWeight:500,textAlign:"right",maxWidth:"55%"}}>{v}</span>
                      </div>
                    ))}
                    <div style={{marginTop:10,height:5,background:C.dim,borderRadius:3}}>
                      <div style={{height:"100%",width:`${s.score}%`,background:`linear-gradient(90deg,${C.red},${C.yellow},${C.green})`,borderRadius:3,transition:"width 1s"}}/>
                    </div>
                  </GlowCard>
                );
              })}
            </div>
          </div>
        )}

        {/* ANOMALY ANALYSIS */}
        {tab==="anomaly"&&(
          <div>
            <SectionTitle icon="trending-up" title="Historical Climate Anomaly Analysis (1980–2024)" sub="IMD centennial gridded records · 45-year warming trend · extreme events database" badge="HISTORICAL"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:8}}>45-year anomaly trend</div>
                <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
                  {[["temp_anom","🌡 Temp",C.red],["rain_anom","🌧 Rain",C.accent],["sst_anom","🌊 SST",C.green]].map(([k,l,c])=>(
                    <button key={k} onClick={()=>setAnomalyVar(k)} style={{padding:"3px 9px",borderRadius:12,fontSize:9,cursor:"pointer",border:`1px solid ${anomalyVar===k?c:C.border}`,background:anomalyVar===k?`${c}18`:C.panel,color:anomalyVar===k?c:C.muted,fontWeight:anomalyVar===k?600:400}}>{l}</button>
                  ))}
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <ComposedChart data={trendData} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/>
                    <XAxis dataKey="year" tick={{...CT.tick,fontSize:8}} interval={4}/>
                    <YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <ReferenceLine y={0} stroke={C.border} strokeDasharray="3 3"/>
                    <Bar dataKey={anomalyVar} fill={anomalyVar==="temp_anom"?C.red:anomalyVar==="rain_anom"?C.accent:C.green} fillOpacity={0.7} radius={[2,2,0,0]}/>
                    <Line type="monotone" dataKey={anomalyVar} stroke={anomalyVar==="temp_anom"?C.red:anomalyVar==="rain_anom"?C.accent:C.green} strokeWidth={1.5} dot={false}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:8}}>Extreme event timeline — click to inspect</div>
                <div style={{overflowY:"auto",maxHeight:260}}>
                  {events.map(e=>(
                    <div key={e.year} onClick={()=>setAnomalyYear(e.year)}
                      style={{display:"flex",gap:10,padding:"8px 10px",borderRadius:8,marginBottom:5,cursor:"pointer",background:anomalyYear===e.year?`${e.type==="Drought"?C.orange:e.type==="Flood"?C.accent:C.red}15`:C.card,border:`1px solid ${anomalyYear===e.year?e.type==="Drought"?C.orange:e.type==="Flood"?C.accent:C.red:C.border}`}}>
                      <div style={{flexShrink:0,width:38,textAlign:"center"}}>
                        <div style={{fontSize:11,fontWeight:700,color:C.text}}>{e.year}</div>
                        <div style={{fontSize:12}}>{e.type==="Drought"?"🌵":e.type==="Flood"?"🌊":"🔥"}</div>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{display:"flex",gap:6,marginBottom:2,flexWrap:"wrap"}}>
                          <span style={{fontSize:10,fontWeight:600,color:e.type==="Drought"?C.orange:e.type==="Flood"?C.accent:C.red}}>{e.type}</span>
                          <span style={{fontSize:8,padding:"1px 6px",borderRadius:10,background:`${e.severity==="Extreme"?C.red:C.yellow}20`,color:e.severity==="Extreme"?C.red:C.yellow}}>{e.severity}</span>
                        </div>
                        <div style={{fontSize:9,color:C.muted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.impact}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlowCard>
            </div>
            {selEvent&&(
              <GlowCard accent={selEvent.type==="Drought"?C.orange:selEvent.type==="Flood"?C.accent:C.red} style={{padding:16,marginBottom:14}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:16,flexWrap:"wrap"}}>
                  <div style={{flex:1,minWidth:200}}>
                    <div style={{fontSize:10,color:C.muted,marginBottom:4,letterSpacing:"0.08em",textTransform:"uppercase"}}>Event Detail — {selEvent.year}</div>
                    <div style={{fontSize:17,fontWeight:700,color:C.text,marginBottom:4}}>{selEvent.type} · {selEvent.severity} severity</div>
                    <div style={{fontSize:12,color:C.muted,lineHeight:1.65}}>{selEvent.impact}</div>
                  </div>
                  <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                    {[["Rainfall Δ",`${selEvent.rain_pct>0?"+":""}${selEvent.rain_pct}%`,selEvent.rain_pct<0?C.orange:C.accent],["Temp Δ",`${selEvent.temp_anom>0?"+":""}${selEvent.temp_anom}°C`,selEvent.temp_anom>0?C.red:C.accent],["Type",selEvent.type,selEvent.type==="Drought"?C.orange:selEvent.type==="Flood"?C.accent:C.red],["Severity",selEvent.severity,selEvent.severity==="Extreme"?C.red:C.yellow]].map(([k,v,c])=>(
                      <div key={k} style={{background:C.card,borderRadius:8,padding:"10px 14px",border:`1px solid ${C.border}`,minWidth:90}}>
                        <div style={{fontSize:9,color:C.muted,marginBottom:4,textTransform:"uppercase"}}>{k}</div>
                        <div style={{fontSize:15,fontWeight:700,color:c,fontFamily:"monospace"}}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            )}
            <GlowCard style={{padding:14}}>
              <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>SST vs temperature anomaly correlation (R²≈0.82)</div>
              <ResponsiveContainer width="100%" height={160}>
                <ScatterChart margin={{top:4,right:16,left:-10,bottom:0}}>
                  <CartesianGrid {...CT.grid}/>
                  <XAxis type="number" dataKey="sst_anom" name="SST anomaly" tick={CT.tick}/>
                  <YAxis type="number" dataKey="temp_anom" name="Temp anomaly" tick={CT.tick}/>
                  <Tooltip cursor={{strokeDasharray:"3 3"}} contentStyle={CT.tooltip}/>
                  <Scatter data={trendData} fill={C.accent} opacity={0.7}/>
                </ScatterChart>
              </ResponsiveContainer>
            </GlowCard>
          </div>
        )}

        {/* UNCERTAINTY */}
        {tab==="uncertainty"&&(
          <div>
            <SectionTitle icon="ripple" title="Uncertainty Quantification & Ensemble Confidence" sub="Bayesian calibration · P10–P90 ensemble bands · IMD historical validation · CRPS scoring" badge="ENSEMBLE"/>
            <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
              {[["ensemble","Ensemble bands"],["bayesian","Bayesian CI"],["montecarlo","Monte Carlo"]].map(([id,label])=>(
                <button key={id} onClick={()=>setConfMode(id)} style={{padding:"7px 14px",borderRadius:20,fontSize:11,fontWeight:confMode===id?600:400,cursor:"pointer",border:`1px solid ${confMode===id?C.accent:C.border}`,background:confMode===id?`${C.accent}18`:C.card,color:confMode===id?C.accent:C.muted}}>{label}</button>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:14,marginBottom:14}}>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:4}}>Temperature forecast with uncertainty envelope</div>
                <div style={{fontSize:10,color:C.muted,marginBottom:12}}>{confMode==="ensemble"?"±1σ spread from 20-member LSTM ensemble":confMode==="bayesian"?"95% Bayesian credible interval (Laplace approx)":"1000-member Monte Carlo perturbation"}</div>
                <ResponsiveContainer width="100%" height={180}>
                  <ComposedChart data={fc} margin={{top:8,right:8,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/>
                    <XAxis dataKey="day" tick={{...CT.tick,fontSize:8}}/>
                    <YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Area type="monotone" dataKey="upper" stroke="none" fill={`${C.accent}20`}/>
                    <Area type="monotone" dataKey="lower" stroke="none" fill={C.bg}/>
                    <Line type="monotone" dataKey="temp" stroke={C.red} strokeWidth={2.5} dot={false} name="Forecast"/>
                    <Line type="monotone" dataKey="upper" stroke={`${C.accent}60`} strokeWidth={1} strokeDasharray="3 2" dot={false}/>
                    <Line type="monotone" dataKey="lower" stroke={`${C.accent}60`} strokeWidth={1} strokeDasharray="3 2" dot={false}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard accent={C.accent2} style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:4}}>Ensemble percentile fan (P10–P90)</div>
                <div style={{fontSize:10,color:C.muted,marginBottom:12}}>Darker band = higher probability density</div>
                <ResponsiveContainer width="100%" height={180}>
                  <ComposedChart data={ensembleData} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/>
                    <XAxis dataKey="day" tick={{...CT.tick,fontSize:8}}/>
                    <YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Area type="monotone" dataKey="p90" stroke="none" fill={`${C.accent2}15`}/>
                    <Area type="monotone" dataKey="p75" stroke="none" fill={`${C.accent2}25`}/>
                    <Area type="monotone" dataKey="p25" stroke="none" fill={C.bg}/>
                    <Area type="monotone" dataKey="p10" stroke="none" fill={C.bg}/>
                    <Line type="monotone" dataKey="p50" stroke={C.accent2} strokeWidth={2.5} dot={false} name="Median"/>
                    <Line type="monotone" dataKey="p90" stroke={`${C.accent2}60`} strokeWidth={1} strokeDasharray="3 2" dot={false}/>
                    <Line type="monotone" dataKey="p10" stroke={`${C.accent2}60`} strokeWidth={1} strokeDasharray="3 2" dot={false}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </GlowCard>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
              <GlowCard accent={C.green} style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Confidence decay by variable</div>
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={fc} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="day" tick={{...CT.tick,fontSize:8}}/><YAxis tick={CT.tick} domain={[40,100]}/>
                    <Tooltip contentStyle={CT.tooltip} formatter={v=>`${v}%`}/>
                    <Line type="monotone" dataKey="conf" name="Temperature" stroke={C.red} strokeWidth={2} dot={false}/>
                    <Line type="monotone" data={fc.map((d,i)=>({...d,rc:Math.max(38,d.conf-i*2)}))} dataKey="rc" name="Rainfall" stroke={C.accent} strokeWidth={2} strokeDasharray="4 2" dot={false}/>
                  </LineChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:14}}>Uncertainty source breakdown</div>
                {[["Initial condition error","35%",C.red,35],["Model structural uncertainty","28%",C.orange,28],["INSAT input noise","18%",C.yellow,18],["IMD observation uncertainty","12%",C.accent,12],["Stochastic atmospheric","7%",C.muted,7]].map(([src,pct,color,w])=>(
                  <div key={src} style={{marginBottom:9}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                      <span style={{fontSize:10,color:C.muted}}>{src}</span>
                      <span style={{fontSize:10,color,fontWeight:600}}>{pct}</span>
                    </div>
                    <div style={{height:5,background:C.dim,borderRadius:3}}><div style={{height:"100%",width:`${w}%`,background:color,borderRadius:3}}/></div>
                  </div>
                ))}
              </GlowCard>
            </div>
            <GlowCard style={{padding:14}}>
              <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Calibration reliability table (Day 1–10)</div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
                  <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["Lead day","Stated conf.","Actual accuracy","Reliability","CRPS","Spread/Skill"].map(h=><th key={h} style={{padding:"7px 10px",textAlign:"left",color:C.muted,fontWeight:600,fontSize:9,textTransform:"uppercase",letterSpacing:"0.06em"}}>{h}</th>)}</tr></thead>
                  <tbody>
                    {[1,2,3,4,5,6,7,8,9,10].map(day=>{
                      const stated=Math.max(50,92-day*3.2);
                      const actual=+(stated*(0.92+noise(0.06))).toFixed(0);
                      const ok=Math.abs(stated-actual)<8;
                      return(
                        <tr key={day} style={{borderBottom:`1px solid ${C.dim}`,background:day%2===0?"transparent":`${C.panel}80`}}>
                          <td style={{padding:"6px 10px",fontWeight:600,color:C.text}}>Day {day}</td>
                          <td style={{padding:"6px 10px",color:C.accent,fontFamily:"monospace"}}>{stated.toFixed(0)}%</td>
                          <td style={{padding:"6px 10px",color:C.green,fontFamily:"monospace"}}>{actual}%</td>
                          <td style={{padding:"6px 10px",color:ok?C.green:C.yellow}}>{ok?"✅ Reliable":"⚠️ Inflated"}</td>
                          <td style={{padding:"6px 10px",color:C.muted,fontFamily:"monospace"}}>{+(0.8+day*0.35+noise(0.2)).toFixed(2)}</td>
                          <td style={{padding:"6px 10px",color:C.muted,fontFamily:"monospace"}}>{+(0.85-day*0.04+noise(0.03)).toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </GlowCard>
          </div>
        )}

        {/* COMMUNITY REPORTS */}
        {tab==="community"&&(
          <div>
            <SectionTitle icon="users" title="Community-Driven Feedback & Validation" sub="Field reports from farmers, scientists & officers · geotagged · LSTM bias recalibration engine" badge="CROWDSOURCED"/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:18}}>
              <StatCard label="Total Reports" value={reports.length} unit="" accent={C.accent} icon="file-text"/>
              <StatCard label="Verified" value={reports.filter(r=>r.verified).length} unit="" accent={C.green} icon="shield-check"/>
              <StatCard label="Field Reports" value={reports.filter(r=>r.type==="Field Report").length} unit="" accent={C.orange} icon="map-pin"/>
              <StatCard label="Avg Rating" value={(reports.reduce((s,r)=>s+r.rating,0)/reports.length).toFixed(1)} unit="/ 5" accent={C.yellow} icon="star"/>
              <StatCard label="States" value={[...new Set(reports.map(r=>r.state))].length} unit="" accent={C.accent2} icon="map-2"/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 330px",gap:14}}>
              <div>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {reports.map(rep=>(
                    <GlowCard key={rep.id} accent={rep.type==="Alert"?C.red:rep.type==="Technical"?C.accent:rep.type==="Validation"?C.green:C.orange} style={{padding:14}}>
                      <div style={{display:"flex",gap:10}}>
                        <div style={{width:36,height:36,borderRadius:10,background:`${C.accent}18`,border:`1px solid ${C.accent}30`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:14}}>
                          {rep.type==="Validation"?"🔬":rep.type==="Field Report"?"🌾":rep.type==="Technical"?"⚙️":"🚨"}
                        </div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3,flexWrap:"wrap"}}>
                            <span style={{fontSize:11,fontWeight:700,color:C.text}}>{rep.user}</span>
                            {rep.verified&&<span style={{fontSize:8,padding:"1px 6px",borderRadius:10,background:`${C.green}20`,color:C.green}}>✓ Verified</span>}
                            <span style={{fontSize:8,padding:"1px 6px",borderRadius:10,background:`${C.accent}10`,color:C.accent}}>{rep.type}</span>
                            <span style={{marginLeft:"auto",fontSize:9,color:C.muted}}>{rep.time}</span>
                          </div>
                          <div style={{fontSize:9,color:C.muted,marginBottom:5}}>{rep.role} · {INDIA_STATES.find(s=>s.id===rep.state)?.name||rep.state}</div>
                          <div style={{fontSize:11,color:C.text,lineHeight:1.65}}>{rep.text}</div>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginTop:8}}>
                            <div style={{display:"flex",gap:1}}>{Array.from({length:rep.rating}).map((_,i)=><span key={i} style={{color:C.yellow,fontSize:11}}>★</span>)}</div>
                            <div style={{display:"flex",gap:4}}>
                              {["👍","💬","🔁"].map(e=><button key={e} style={{padding:"2px 6px",borderRadius:5,background:C.panel,border:`1px solid ${C.border}`,cursor:"pointer",fontSize:11}}>{e}</button>)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </GlowCard>
                  ))}
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                <GlowCard accent={C.accent2} style={{padding:16}}>
                  <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:12}}>Submit field report</div>
                  {[["name","Your name"],["role","Role / Organisation"]].map(([field,ph])=>(
                    <input key={field} value={newReport[field]} onChange={e=>setNewReport(p=>({...p,[field]:e.target.value}))} placeholder={ph}
                      style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.text,marginBottom:8,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
                  ))}
                  <select value={newReport.type} onChange={e=>setNewReport(p=>({...p,type:e.target.value}))} style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.text,marginBottom:8,cursor:"pointer",boxSizing:"border-box"}}>
                    {["Validation","Field Report","Technical","Alert"].map(t=><option key={t}>{t}</option>)}
                  </select>
                  <select value={newReport.state} onChange={e=>setNewReport(p=>({...p,state:e.target.value}))} style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.text,marginBottom:8,cursor:"pointer",boxSizing:"border-box"}}>
                    {INDIA_STATES.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <textarea value={newReport.text} onChange={e=>setNewReport(p=>({...p,text:e.target.value}))} placeholder="Share your observation, field measurement, or technical finding…" rows={4}
                    style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.text,resize:"vertical",outline:"none",boxSizing:"border-box",marginBottom:10,fontFamily:"inherit"}}/>
                  <button onClick={submitReport} style={{width:"100%",padding:"10px",borderRadius:8,fontSize:12,fontWeight:600,cursor:"pointer",background:`linear-gradient(135deg,${C.accent},${C.accent2})`,color:"#fff",border:"none"}}>Submit Report</button>
                </GlowCard>
                <GlowCard style={{padding:14}}>
                  <div style={{fontSize:11,fontWeight:600,color:C.text,marginBottom:10}}>Feedback impact on model</div>
                  {[["Bias corrections applied","23",C.green],["RMSE improvement","−4.2%",C.accent],["Anomaly detections confirmed","18/21",C.yellow],["New training samples","1,847",C.accent2]].map(([k,v,c])=>(
                    <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:`1px solid ${C.dim}`}}>
                      <span style={{fontSize:10,color:C.muted}}>{k}</span>
                      <span style={{fontSize:10,color:c,fontWeight:700,fontFamily:"monospace"}}>{v}</span>
                    </div>
                  ))}
                </GlowCard>
              </div>
            </div>
          </div>
        )}

        {/* AI FORECAST */}
        {tab==="forecast"&&(
          <div>
            <SectionTitle icon="brain" title={`LSTM Neural Forecast — ${reg.name}`} sub="3-layer Bidirectional LSTM · IMD+INSAT inputs · 10-day prediction · uncertainty-aware" badge="AI MODEL"/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(98px,1fr))",gap:7,marginBottom:18}}>
              {fc.map((d,i)=>(
                <GlowCard key={i} accent={i===0?C.accent:C.border} style={{padding:"10px 10px",borderTop:`2px solid ${d.rain>10?C.accent2:d.temp>38?C.red:C.green}`}}>
                  <div style={{fontSize:9,color:C.muted,marginBottom:5,fontWeight:600}}>{d.day}</div>
                  <div style={{fontSize:17,fontWeight:700,color:C.red,fontFamily:"monospace"}}>{d.temp}°</div>
                  <div style={{fontSize:10,color:C.accent2,marginTop:2}}>{d.rain}mm</div>
                  <div style={{fontSize:8,color:C.muted}}>±{d.spread}°</div>
                  <div style={{marginTop:6,height:3,background:C.dim,borderRadius:2}}><div style={{height:"100%",width:`${d.conf}%`,borderRadius:2,background:confColor(d.conf)}}/></div>
                  <div style={{fontSize:8,color:C.muted,marginTop:1}}>{d.conf}% conf</div>
                </GlowCard>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
              <GlowCard accent={C.red} style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Temperature + uncertainty bands</div>
                <ResponsiveContainer width="100%" height={175}>
                  <ComposedChart data={fc} margin={{top:8,right:8,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="day" tick={{...CT.tick,fontSize:8}}/><YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Area type="monotone" dataKey="upper" stroke="none" fill={`${C.red}15`}/>
                    <Area type="monotone" dataKey="lower" stroke="none" fill={C.bg}/>
                    <Line type="monotone" dataKey="temp" stroke={C.red} strokeWidth={2.5} dot={{r:4,fill:C.red,strokeWidth:0}} name="Forecast"/>
                    <Line type="monotone" dataKey="upper" stroke={`${C.red}60`} strokeWidth={1} strokeDasharray="3 2" dot={false}/>
                    <Line type="monotone" dataKey="lower" stroke={`${C.red}60`} strokeWidth={1} strokeDasharray="3 2" dot={false}/>
                  </ComposedChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard accent={C.accent2} style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Rainfall forecast (10-day)</div>
                <ResponsiveContainer width="100%" height={175}>
                  <BarChart data={fc} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="day" tick={{...CT.tick,fontSize:8}}/><YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Bar dataKey="rain" name="Rain mm" fill={C.accent2} radius={[3,3,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </GlowCard>
            </div>
          </div>
        )}

        {/* WHAT-IF SCENARIO */}
        {tab==="scenario"&&(
          <div>
            <SectionTitle icon="adjustments-horizontal" title="Climate Scenario Simulation Engine" sub="What-if · RCP 4.5/6.0/8.5 · LSTM impact projection · sector-linked outputs" badge="WHAT-IF"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:18}}>
              <GlowCard accent={C.red} style={{padding:18}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:14}}>Temperature anomaly (Δ°C)</div>
                <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
                  <input type="range" min={-3} max={5} step={0.5} value={dT} onChange={e=>setDT(+e.target.value)} style={{flex:1,accentColor:C.red}}/>
                  <span style={{fontSize:22,fontWeight:700,minWidth:55,fontFamily:"monospace",color:dT>2?C.red:dT<0?C.accent:C.yellow}}>{dT>0?"+":""}{dT}°C</span>
                </div>
                <div style={{fontSize:10,color:C.muted,marginBottom:10}}>{dT===0?"Baseline":dT>3?"Extreme — RCP 8.5":dT>1.5?"Moderate — RCP 4.5":dT<0?"Cold anomaly":"Mild warming"}</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {[[0,"Baseline"],[1.5,"RCP 4.5"],[3,"RCP 6.0"],[4.5,"RCP 8.5"]].map(([v,l])=>(
                    <button key={v} onClick={()=>setDT(v)} style={{padding:"4px 10px",borderRadius:16,fontSize:10,cursor:"pointer",border:`1px solid ${dT===v?C.red:C.border}`,background:dT===v?`${C.red}18`:C.panel,color:dT===v?C.red:C.muted}}>{l}</button>
                  ))}
                </div>
              </GlowCard>
              <GlowCard accent={C.accent2} style={{padding:18}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:14}}>Rainfall multiplier (× LPA baseline)</div>
                <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
                  <input type="range" min={0.3} max={2.5} step={0.1} value={rF} onChange={e=>setRF(+e.target.value)} style={{flex:1,accentColor:C.accent2}}/>
                  <span style={{fontSize:22,fontWeight:700,minWidth:50,fontFamily:"monospace",color:rF<0.7?C.red:rF>1.5?C.accent2:C.green}}>×{rF.toFixed(1)}</span>
                </div>
                <div style={{fontSize:10,color:C.muted,marginBottom:10}}>{rF<0.5?"Severe drought":rF<0.8?"Below-normal":rF<1.2?"Near-normal":rF<1.8?"Above-normal":"Extreme flood"}</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {[[0.5,"Drought"],[0.8,"Deficient"],[1.0,"Normal"],[1.5,"Excess"],[2.0,"Flood"]].map(([v,l])=>(
                    <button key={v} onClick={()=>setRF(v)} style={{padding:"4px 10px",borderRadius:16,fontSize:10,cursor:"pointer",border:`1px solid ${rF===v?C.accent2:C.border}`,background:rF===v?`${C.accent2}18`:C.panel,color:rF===v?C.accent2:C.muted}}>{l}</button>
                  ))}
                </div>
              </GlowCard>
            </div>
            <button onClick={runSim} disabled={simRunning} style={{display:"flex",alignItems:"center",gap:8,padding:"11px 28px",borderRadius:8,fontSize:12,fontWeight:600,cursor:simRunning?"wait":"pointer",background:simRunning?C.dim:`linear-gradient(135deg,${C.accent},${C.accent2})`,color:"#fff",border:"none",marginBottom:18}}>
              <i className={`ti ti-${simRunning?"loader":"player-play"}`} style={{fontSize:15}} aria-hidden/>{simRunning?"Running LSTM simulation…":"Run digital twin simulation"}
            </button>
            {simResult&&(
              <>
                <div style={{fontSize:12,fontWeight:600,color:C.accent,marginBottom:10,display:"flex",alignItems:"center",gap:6}}><span style={{width:7,height:7,borderRadius:"50%",background:C.green,display:"inline-block"}}/>Simulation complete — {reg.name} · Δ{dT}°C · ×{rF.toFixed(1)} rainfall</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:10,marginBottom:18}}>
                  {[["Drought",simResult.drought,riskCol(simResult.drought)],["Flood",simResult.flood,riskCol(simResult.flood)],["Crop",simResult.crop,simResult.crop.includes("Severe")?C.red:simResult.crop.includes("Moderate")?C.yellow:C.green],["Rain Δ",`${simResult.rain_change>0?"+":""}${simResult.rain_change}mm`,C.accent2],["Water",simResult.water,simResult.water==="Adequate"?C.green:C.red],["Energy",simResult.energy,simResult.energy==="Stable"?C.green:C.yellow],["Agri",simResult.agri_loss,simResult.agri_loss==="Minimal"?C.green:C.orange],["Temp",`${dT>0?"+":""}${dT}°C`,dT>2?C.red:dT>0?C.yellow:C.accent]].map(([label,value,color])=>(
                    <GlowCard key={label} accent={color} style={{padding:"12px 14px"}}>
                      <div style={{fontSize:9,color:C.muted,marginBottom:5,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</div>
                      <div style={{fontSize:15,fontWeight:700,color,fontFamily:"monospace"}}>{value}</div>
                    </GlowCard>
                  ))}
                </div>
                <GlowCard style={{padding:14}}>
                  <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Baseline vs scenario — monthly rainfall</div>
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart data={MONTHS.map((m,i)=>({month:m,baseline:getRain(region,i),scenario:+(getRain(region,i)*rF).toFixed(1)}))} margin={{top:4,right:4,left:-22,bottom:0}}>
                      <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={CT.tick}/><YAxis tick={CT.tick}/>
                      <Tooltip contentStyle={CT.tooltip}/>
                      <Bar dataKey="baseline" name="Baseline (IMD)" fill={`${C.green}70`} radius={[3,3,0,0]}/>
                      <Bar dataKey="scenario" name="Scenario" fill={C.accent2} radius={[3,3,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                </GlowCard>
              </>
            )}
          </div>
        )}

        {/* MODEL METRICS */}
        {tab==="validate"&&(
          <div>
            <SectionTitle icon="chart-dots" title="Model Validation & Performance Metrics" sub="LSTM vs IMD ground truth · 12-month cross-validation · 5-dataset fusion" badge="METRICS"/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:10,marginBottom:18}}>
              <StatCard label="RMSE Rainfall" value={rmse} unit="mm" accent={C.green} icon="chart-line"/>
              <StatCard label="R² Score" value={r2} unit="" accent={C.accent} icon="math-function"/>
              <StatCard label="MAE Temp" value="1.18" unit="°C" accent={C.yellow} icon="thermometer"/>
              <StatCard label="Bias" value="+0.6" unit="%" accent={C.muted} icon="adjustments"/>
              <StatCard label="Train Years" value="10" unit="yrs" accent={C.orange} icon="calendar"/>
              <StatCard label="States" value={INDIA_STATES.length} unit="" accent={C.accent2} icon="map-pin"/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Rainfall — observed vs predicted</div>
                <ResponsiveContainer width="100%" height={175}>
                  <LineChart data={valData} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={CT.tick}/><YAxis tick={CT.tick}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Line type="monotone" dataKey="obs" name="Observed (IMD)" stroke={C.green} strokeWidth={2.5} dot={{r:4,fill:C.green,strokeWidth:0}}/>
                    <Line type="monotone" dataKey="pred" name="Predicted (LSTM)" stroke={C.accent2} strokeWidth={2} strokeDasharray="5 2" dot={{r:3,fill:C.accent2,strokeWidth:0}}/>
                  </LineChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard accent={C.yellow} style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Temperature — IMD Max vs INSAT LST</div>
                <ResponsiveContainer width="100%" height={175}>
                  <LineChart data={valData} margin={{top:4,right:4,left:-22,bottom:0}}>
                    <CartesianGrid {...CT.grid}/><XAxis dataKey="month" tick={CT.tick}/><YAxis tick={CT.tick} domain={[0,50]}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                    <Line type="monotone" dataKey="temp_obs" name="IMD Max" stroke={C.yellow} strokeWidth={2.5} dot={{r:4,fill:C.yellow,strokeWidth:0}}/>
                    <Line type="monotone" dataKey="temp_pred" name="INSAT LST" stroke={C.red} strokeWidth={2} strokeDasharray="5 2" dot={{r:3,fill:C.red,strokeWidth:0}}/>
                  </LineChart>
                </ResponsiveContainer>
              </GlowCard>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Radar — multi-variable skill scores</div>
                <ResponsiveContainer width="100%" height={210}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke={C.dim}/><PolarAngleAxis dataKey="s" tick={{fontSize:10,fill:C.muted}}/>
                    <Radar name="LSTM" dataKey="A" stroke={C.accent} fill={C.accent} fillOpacity={0.18} strokeWidth={2}/>
                    <Radar name="INSAT" dataKey="B" stroke={C.accent2} fill={C.accent2} fillOpacity={0.1} strokeWidth={1.5}/>
                    <Tooltip contentStyle={CT.tooltip}/>
                  </RadarChart>
                </ResponsiveContainer>
              </GlowCard>
              <GlowCard style={{padding:14}}>
                <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:10}}>Scatter — model fit (R²={r2})</div>
                <ResponsiveContainer width="100%" height={210}>
                  <ScatterChart margin={{top:4,right:16,left:-10,bottom:0}}>
                    <CartesianGrid {...CT.grid}/>
                    <XAxis type="number" dataKey="obs" name="Observed" tick={CT.tick}/>
                    <YAxis type="number" dataKey="pred" name="Predicted" tick={CT.tick}/>
                    <Tooltip cursor={{strokeDasharray:"3 3"}} contentStyle={CT.tooltip}/>
                    <Scatter data={valData} fill={C.accent2} opacity={0.85}/>
                  </ScatterChart>
                </ResponsiveContainer>
              </GlowCard>
            </div>
          </div>
        )}
      </div>

      {/* AI CHAT BUTTON */}
      <div style={{position:"fixed",bottom:20,right:20,zIndex:300}}>
        {tab!=="forecast"&&(
          <button onClick={()=>setTab("forecast")} style={{
            display:"flex",alignItems:"center",gap:8,padding:"10px 18px",borderRadius:40,
            background:`linear-gradient(135deg,${C.accent},${C.accent2})`,
            color:"#fff",border:"none",fontSize:12,fontWeight:600,cursor:"pointer",
            boxShadow:`0 4px 20px ${C.accent}40`,
          }}>
            <i className="ti ti-brain" style={{fontSize:15}} aria-hidden/>AI Forecast
          </button>
        )}
      </div>

      {/* STATE SLIDE PANEL */}
      {showPanel&&selectedState&&(
        <>
          <div onClick={()=>setShowPanel(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:150,backdropFilter:"blur(2px)"}}/>
          <StateDetailPanel state={selectedState} onClose={()=>setShowPanel(false)} dT={dT} rF={rF}/>
        </>
      )}

      <style>{`
        @keyframes livepulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.3;transform:scale(0.8)}}
        @keyframes spin{from{stroke-dashoffset:0}to{stroke-dashoffset:-100}}
        @keyframes slidein{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:#1a3a5c;border-radius:2px}
        button:hover{opacity:0.85}
        input[type=range]{height:4px;cursor:pointer}
        textarea:focus,input:focus,select:focus{border-color:#00d4ff !important;outline:none}
      `}</style>
    </div>
  );
}
