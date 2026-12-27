"use strict";
const $=id=>document.getElementById(id), NS="http://www.w3.org/2000/svg";
const el=(tag,at={},par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e};
const h=(tag,at={},par,html)=>{const e=document.createElement(tag);for(const k in at)e.setAttribute(k,at[k]);if(html!=null)e.innerHTML=html;if(par)par.appendChild(e);return e};
const fmt=(x,n=1)=>x.toFixed(n).replace(".",",");
const num=s=>parseFloat(String(s).replace(/\s/g,"").replace("%","").replace(",","."));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LABS=[[0,"Empfang",3],[1,"Variabilität",5],[2,"Selektion",5],[3,"Birkenspanner",5],[4,"Gendrift",5],[5,"Verhalten",5],[6,"Koevolution",5],[7,"Artbildung",5],[8,"Adaptive Radiation",5],[9,"Stammbäume",5],[10,"Molekularlabor",5],[11,"Theorie",5],[12,"Humanevolution",5],[13,"Abschluss",4]];
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0}
function mix(n,seed){const r=rng(seed),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* Speicher: alles liegt nur im Browser dieses Geraets (Schluessel ev_...) */
const Store={get(k,d){try{const v=localStorage.getItem("ev_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem("ev_"+k,JSON.stringify(v));return true}catch(e){return false}},
  me(){let m=this.get("me",null);if(!m){m={uid:Math.random().toString(36).slice(2,10),name:"",start:Date.now()};this.set("me",m)}return m},
  all(){const o={v:1,me:this.me(),sum:this.get("sum",{}),labs:{},sp:this.get("sp",{}),log:this.get("log",{}),ts:Date.now()};LABS.forEach(l=>{const x=this.get("lab"+l[0],null);if(x)o.labs[l[0]]=x});return o},
  code(){const b=new TextEncoder().encode(JSON.stringify(this.all()));let s="";b.forEach(c=>s+=String.fromCharCode(c));const p=btoa(s);return "EVO1."+p+"."+hash("evo-sz|"+p).toString(36)},
  read(t){const m=String(t).replace(/\s+/g,"").match(/EVO1\.([A-Za-z0-9+\/=]+)\.([a-z0-9]+)/);if(!m)return null;if(hash("evo-sz|"+m[1]).toString(36)!==m[2])return null;
    try{return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))))}catch(e){return null}},
  load(d){this.set("me",d.me);const s=this.get("sum",{});LABS.forEach(l=>{const n=d.labs[l[0]],a=this.get("lab"+l[0],null);if(n&&(!a||(n.t||0)>=(a.t||0))){this.set("lab"+l[0],n);if(d.sum[l[0]])s[l[0]]=d.sum[l[0]]}});this.set("sum",s);
    const sp=this.get("sp",{});for(const k in d.sp)if(!sp[k]||d.sp[k].end&&!sp[k].end)sp[k]=d.sp[k];this.set("sp",sp);
    const lg=this.get("log",{});for(const k in d.log)lg[k]=Math.max(lg[k]||0,d.log[k]);this.set("log",lg)}};
/* aktive Zeit: zaehlt nur, wenn die Seite sichtbar ist und in den letzten 2 Minuten etwas getan wurde */
let lastAct=Date.now();["pointerdown","keydown","scroll"].forEach(e=>addEventListener(e,()=>lastAct=Date.now(),{passive:true}));
/* Labor-Rahmen: Zustand, Kopfzeile, Freigaben */
const Lab={id:0,S:{quiz:{}},stamps:[],
  init(id,title,stamps){this.id=id;this.stamps=stamps;this.key="lab"+id;const j=Store.get(this.key,null);if(j)this.S=Object.assign(this.S,j);if(!this.S.quiz)this.S.quiz={};
    const hd=h("header",{},null,`<a href="index.html">← Institut</a><div class="logo" id="logo">Labor ${id} · ${title}</div><a href="stand.html">Mein Stand</a><div class="st" title="Laborfreigaben">${stamps.map((s,i)=>`<span id="st${i}">${s}</span>`).join("")}</div>`);
    document.body.prepend(hd);
    setInterval(()=>{if(document.hidden||Date.now()-lastAct>120000)return;this.S.sec=(this.S.sec||0)+15;Store.set(this.key,this.S);const g=Store.get("log",{}),d=new Date(),k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");g[k]=(g[k]||0)+15;Store.set("log",g)},15000);
    return this.S},
  save(){this.S.t=Date.now();if(!this.S.t0)this.S.t0=this.S.t;Store.set(this.key,this.S)},
  stamp(arr){arr.forEach((x,i)=>{const s=$("st"+i);if(s)s.className=x?"done":""});const m=Store.get("sum",{});m[this.id]=[arr.filter(Boolean).length,arr.length];Store.set("sum",m);return arr.every(Boolean)},
  qok(list){return list.every(q=>this.S.quiz[q.id]&&this.S.quiz[q.id].ok)},
  weak(list){return list.filter(q=>{const s=this.S.quiz[q.id];return s&&s.tries>1})},
  result(box,list,all){const R=$(box);if(!R)return;let o="";
    if(all)o+="<div class='merke'><b class='hand' style='font-size:24px'>Labor "+this.id+" abgeschlossen</b><br>Alle Freigaben erteilt. <a href='index.html'>Zurück zum Institut</a></div>";
    const w=[...new Set(this.weak(list).map(q=>q.back))];if(w.length)o+="<div class='tip'><b>Noch einmal ansehen:</b><ul style='margin:4px 0'>"+w.map(q=>"<li>"+q+"</li>").join("")+"</ul>Hier hast du mehr als einen Versuch gebraucht.</div>";
    else if(this.qok(list))o+="<div class='tip'>Checkpoint im ersten Anlauf bestanden.</div>";R.innerHTML=o}
};
/* Kurzschreibweise: bei Q steht die richtige Antwort im Array vorn, angezeigt wird gemischt */
const Q=(id,q,o,t,back,e)=>({id,q,o,r:0,t,back,e}),N=(id,q,n,tol,unit,t,back,e)=>({id,q,num:n,tol,unit,t,back,e});
function quiz(box,list,done){
  const b=$(box);b.innerHTML="";const S=Lab.S;
  list.forEach(q=>{
    const d=h("div",{class:"q"},b,"<p>"+q.q+"</p>"),fb=h("div",{class:"fb","aria-live":"polite"});
    const st=S.quiz[q.id]||{ok:0,tries:0};
    const good=()=>{fb.className="fb ok";fb.innerHTML="Richtig."+(q.e?" "+q.e:"")+(st.tries>1?" ("+st.tries+" Versuche)":"")};
    const bad=()=>{fb.className="fb no";fb.innerHTML="Noch nicht. Tipp: "+q.t};
    if(q.o){const w=h("div",{class:"opts"},d);
      mix(q.o.length,hash(Store.me().uid+Lab.id+q.id)).forEach(i=>{const bt=h("button",{},w,q.o[i]);if(st.ok&&i===q.r)bt.className="r";
        bt.onclick=()=>{if(st.ok||bt.className==="f")return;S.quiz[q.id]=st;st.tries++;if(i===q.r){st.ok=1;bt.className="r";good()}else{bt.className="f";bad()}Lab.save();done&&done()}});
    }else{const inp=h("input",{type:"text",inputmode:"decimal",id:"in_"+q.id,"aria-label":"Antwort"},d);d.append(" "+(q.unit||"")+" ");
      const bt=h("button",{},d,"prüfen");if(st.ok)inp.value=String(q.num).replace(".",",");
      bt.onclick=()=>{if(st.ok)return;const x=num(inp.value);if(isNaN(x))return;S.quiz[q.id]=st;st.tries++;if(Math.abs(x-q.num)<=q.tol+1e-9){st.ok=1;good()}else bad();Lab.save();done&&done()};
      inp.onkeydown=e=>{if(e.key==="Enter")bt.click()}}
    if(st.ok)good();d.appendChild(fb)});
}
/* Laborbericht: kurzer Text, den die Lehrkraft stichprobenartig liest */
const MINB=150;
function bericht(host,prompt,done){const b=$(host),S=Lab.S;b.innerHTML="<p><b>"+prompt+"</b></p><textarea id='brT' maxlength='1500' aria-label='Laborbericht' placeholder='Schreibe 3 bis 6 vollständige Sätze mit Fachbegriffen.'></textarea><div class='row'><button class='pri' id='brB'>Bericht abgeben</button><span id='brN' style='font-size:14px'></span></div><div class='fb' id='brF' aria-live='polite'></div><div class='tip'>Der Bericht steht in deinem Arbeitsstand. Die Praktikumsleitung liest Berichte stichprobenartig. Du kannst ihn jederzeit überarbeiten und neu abgeben.</div>";
  const T=$("brT"),n=()=>{$("brN").textContent=T.value.trim().length+" Zeichen (mindestens "+MINB+")"};T.value=S.brDraft||S.br||"";n();T.oninput=()=>{S.brDraft=T.value;Store.set(Lab.key,S);n()};
  const ok=()=>{$("brF").className="fb ok";$("brF").textContent="Abgegeben am "+new Date(S.brt).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short"})+"."};if(S.br)ok();
  $("brB").onclick=()=>{const v=T.value.trim();if(v.length<MINB){$("brF").className="fb no";$("brF").textContent="Noch zu kurz. Begründe deine Aussage und nutze Fachbegriffe.";return}S.br=v;S.brDraft="";S.brt=Date.now();Lab.save();ok();done&&done()}}
/* Reihenfolge ordnen: items in richtiger Folge */
function orderTask(host,items,key,done,hint){const S=Lab.S,b=$(host);let o=S[key]?items.map((x,i)=>i):mix(items.length,hash(Store.me().uid+key));if(!S[key]&&o.every((x,i)=>x===i))o.reverse();
  const dr=(chk,foc)=>{b.innerHTML="";o.forEach((k,i)=>{const r=h("div",{class:"ord"+(S[key]||chk&&k===i?" g":"")},b,"<b>"+(i+1)+"</b><span>"+items[k]+"</span>");if(!S[key])[["↑",-1,"nach oben"],["↓",1,"nach unten"]].forEach(([t,d,l])=>{const bt=h("button",{"aria-label":l,id:key+"_"+k+"_"+d},r,t);bt.disabled=i+d<0||i+d>=o.length;bt.onclick=()=>{[o[i],o[i+d]]=[o[i+d],o[i]];dr(false,key+"_"+k+"_"+d)}})});
    if(foc&&$(foc))$(foc).focus();
    if(!S[key]){const rw=h("div",{class:"row"},b),p=h("button",{class:"pri"},rw,"Reihenfolge prüfen");p.onclick=()=>{S[key+"T"]=(S[key+"T"]||0)+1;if(o.every((x,i)=>x===i)){S[key]=1}Lab.save();dr(true);done&&done()}}
    if(S[key]||chk){const f=h("div",{class:"fb "+(S[key]?"ok":"no")},b);f.textContent=S[key]?"Die Reihenfolge stimmt.":"Noch nicht. Grüne Schritte liegen richtig. "+(hint||"")}};dr()}
/* Erklaerfilm: gezeichnete Szenen mit Untertitel und Vorlesestimme des Geraets */
function film(host,title,sz){const b=$(host);b.className="film";b.innerHTML="<svg viewBox='0 0 640 330' role='img' aria-label='"+title+"'></svg><div class='sub' aria-live='polite'></div><div class='ctl'><button class='pri'>▶ Film starten</button><button aria-label='vorige Szene'>‹</button><button aria-label='nächste Szene'>›</button><button>Ton: an</button><span></span></div>";
  const s=b.querySelector("svg"),sub=b.querySelector(".sub"),[p,pv,nx,tn]=b.querySelectorAll("button"),pos=b.querySelector("span"),syn=window.speechSynthesis;let i=0,run=false,ton=!!syn,tm=0,tok=0;if(!syn)tn.remove();
  const show=()=>{s.innerHTML="";for(let x=0;x<640;x+=24)el("line",{x1:x,x2:x,y1:0,y2:330,stroke:"#e3f0f3"},s);for(let y=0;y<330;y+=24)el("line",{y1:y,y2:y,x1:0,x2:640,stroke:"#e3f0f3"},s);
    el("rect",{x:0,y:0,width:640,height:30,fill:"#0D5C6B"},s);tx(s,14,21,title,{fill:"#fff","font-size":16});const g=el("g",{class:"new"},s);sz[i][1](g);sub.textContent=sz[i][0];pos.textContent="Szene "+(i+1)+" von "+sz.length};
  const stop=()=>{run=false;tok++;clearTimeout(tm);syn&&syn.cancel();p.textContent="▶ "+(i?"weiter":"Film starten")};
  const say=()=>{const my=++tok,next=()=>{if(!run||my!==tok)return;tok++;clearTimeout(tm);if(i<sz.length-1){i++;show();say()}else{stop();i=0;p.textContent="▶ noch einmal"}};const ms=2200+sz[i][0].length*72;clearTimeout(tm);syn&&syn.cancel();
    if(ton){const u=new SpeechSynthesisUtterance(sz[i][0]);u.lang="de-DE";u.rate=.95;const v=syn.getVoices().find(v=>/^de/i.test(v.lang));if(v)u.voice=v;u.onend=()=>setTimeout(next,600);u.onerror=()=>{};syn.speak(u);tm=setTimeout(next,ms*1.7+4000)}else tm=setTimeout(next,ms)};
  p.onclick=()=>{if(run)stop();else{run=true;p.textContent="⏸ Pause";show();say()}};const go=d=>{stop();i=Math.max(0,Math.min(sz.length-1,i+d));show()};pv.onclick=()=>go(-1);nx.onclick=()=>go(1);tn.onclick=()=>{ton=!ton;tn.textContent="Ton: "+(ton?"an":"aus");if(run)say()};addEventListener("pagehide",stop);show()}
/* Zeichenbausteine */
const D="#0D5C6B";
function tx(g,x,y,t,a={}){const e=el("text",Object.assign({x,y,fill:D,"font-size":15,"font-weight":600,"font-family":"-apple-system,Segoe UI,Roboto,Arial,sans-serif"},a),g);String(t).split("|").forEach((l,i,A)=>{if(A.length===1)e.textContent=l;else el("tspan",{x,dy:i?"1.2em":0},e).textContent=l});return e}
const mid={"text-anchor":"middle"};
function box(g,x,y,w,hh,t,f="#fff",a={}){el("rect",{x,y,width:w,height:hh,rx:8,fill:f,stroke:D,"stroke-width":2},g);const n=t.split("|").length,fs=a["font-size"]||15;tx(g,x+w/2,y+hh/2+fs*.35-(n-1)*fs*.6,t,Object.assign({},mid,a))}
function arr(g,x1,y1,x2,y2,c=D){const a=Math.atan2(y2-y1,x2-x1);el("line",{x1,y1,x2:x2-8*Math.cos(a),y2:y2-8*Math.sin(a),stroke:c,"stroke-width":3},g);el("path",{d:`M${x2} ${y2} L${x2-13*Math.cos(a-.45)} ${y2-13*Math.sin(a-.45)} L${x2-13*Math.cos(a+.45)} ${y2-13*Math.sin(a+.45)} Z`,fill:c},g)}
const G=(g,x,y,k,r=0)=>el("g",{transform:`translate(${x} ${y}) rotate(${r}) scale(${k})`},g);
function beetle(p,x,y,k,c="#C8453B",dots=2,r=0){const g=G(p,x,y,k,r);[-10,0,10].forEach(d=>el("path",{d:`M-18 ${d} l-9 ${d/2-2} M18 ${d} l9 ${d/2-2}`,stroke:"#222","stroke-width":2,fill:"none"},g));el("circle",{cx:0,cy:-19,r:8,fill:"#222"},g);el("ellipse",{cx:0,cy:0,rx:18,ry:20,fill:c,stroke:"#222","stroke-width":2},g);el("line",{x1:0,x2:0,y1:-19,y2:20,stroke:"#222","stroke-width":1.5},g);const dc=c==="#2a2a2a"?"#C8453B":"#222";for(let i=0;i<dots/2;i++)[-1,1].forEach(s=>el("circle",{cx:s*(i%2?6:10),cy:-8+i*8,r:3.2,fill:dc},g));return g}
function moth(p,x,y,k,c,r=0,o=1){const g=G(p,x,y,k,r);g.setAttribute("opacity",o);const li=c==="dunkel"?["#3d3a36","#282623"]:["#e6e2d4","#8d897a"];el("path",{d:"M0 -10 L-35 -15 Q-38 2 -24 9 Q-20 17 -9 14 L0 6 L9 14 Q20 17 24 9 Q38 2 35 -15 Z",fill:li[0],stroke:li[1],"stroke-width":1.4},g);[[-20,-6],[-12,2],[-24,2],[18,-7],[12,1],[24,3],[-9,-9],[9,-8]].forEach(([a,b])=>el("circle",{cx:a,cy:b,r:1.6,fill:li[1]},g));el("ellipse",{cx:0,cy:0,rx:3.5,ry:12,fill:li[1]},g);el("path",{d:"M-1 -11 q-4 -8 -10 -10 M1 -11 q4 -8 10 -10",stroke:li[1],"stroke-width":1.4,fill:"none"},g);return g}
function bird(p,x,y,k,c="#8a6d4b",bl=14,bh=9,fl=1){const g=G(p,x,y,k);g.setAttribute("transform",`translate(${x} ${y}) scale(${k*fl} ${k})`);el("path",{d:"M-34 6 L-58 -2 L-54 10 Z",fill:c,stroke:"#222","stroke-width":1.5},g);el("path",{d:`M27 ${-22-bh/2} L${27+bl} ${-20} L27 ${-20+bh/2} Z`,fill:"#444",stroke:"#222"},g);el("ellipse",{cx:-6,cy:0,rx:32,ry:19,fill:c,stroke:"#222","stroke-width":1.5},g);el("circle",{cx:18,cy:-20,r:13,fill:c,stroke:"#222","stroke-width":1.5},g);el("path",{d:"M-24 -2 Q-6 14 12 0 Q-6 -10 -24 -2",fill:"#000",opacity:.22},g);el("circle",{cx:22,cy:-23,r:2.4,fill:"#fff",stroke:"#111"},g);el("path",{d:"M-8 18 v14 M4 18 v14",stroke:"#333","stroke-width":2.5},g);return g}
function fish(p,x,y,k,c="#E67E22",fl=1){const g=el("g",{transform:`translate(${x} ${y}) scale(${k*fl} ${k})`},p);el("path",{d:"M-24 0 L-42 -13 L-38 0 L-42 13 Z",fill:c,stroke:"#222","stroke-width":1.4},g);el("ellipse",{cx:0,cy:0,rx:28,ry:13,fill:c,stroke:"#222","stroke-width":1.4},g);el("circle",{cx:17,cy:-3,r:2.6,fill:"#fff",stroke:"#111"},g);return g}
function sea(p,x,y,k,hai){const g=G(p,x,y,k),c=hai?"#8a9aa8":"#6f93b8",o={fill:c,stroke:"#222","stroke-width":1.4};el("path",Object.assign({d:"M-6 -11 L-14 -27 L8 -12 Z"},o),g);el("path",Object.assign({d:hai?"M-38 0 L-60 -20 L-50 0 L-56 13 Z":"M-38 0 L-60 -5 L-52 2 L-58 12 Z"},o),g);el("path",Object.assign({d:hai?"M-42 0 Q0 -28 46 -4 Q30 12 0 12 Q-24 10 -42 0 Z":"M-42 0 Q0 -30 32 -8 L48 -1 L33 4 Q10 14 -42 0 Z"},o),g);el("path",Object.assign({d:"M4 9 L-6 25 L16 10 Z"},o),g);el("circle",{cx:29,cy:-4,r:2,fill:"#111"},g);if(hai)[12,16,20].forEach(a=>el("path",{d:`M${a} -6 q-3 6 0 11`,stroke:"#222",fill:"none"},g));return g}
function cat(p,x,y,k,c="#E8B45A"){const g=G(p,x,y,k);el("path",{d:"M-50 -6 Q-84 -22 -92 4",stroke:c,"stroke-width":7,fill:"none","stroke-linecap":"round"},g);[[-40,8,-54,36],[-30,10,-24,38],[28,8,46,34],[20,10,16,38]].forEach(a=>el("line",{x1:a[0],y1:a[1],x2:a[2],y2:a[3],stroke:c,"stroke-width":8,"stroke-linecap":"round"},g));el("path",{d:"M-52 0 Q-40 -20 0 -14 Q28 -24 42 -14 L40 8 Q0 16 -44 12 Z",fill:c},g);el("circle",{cx:52,cy:-20,r:13,fill:c},g);el("circle",{cx:46,cy:-32,r:4,fill:c},g);el("circle",{cx:57,cy:-22,r:2,fill:"#222"},g);el("path",{d:"M58 -19 l4 8",stroke:"#222","stroke-width":2},g);[[-38,-4],[-26,-8],[-28,4],[-14,-6],[-10,4],[2,-6],[8,3],[18,-10],[24,2],[32,-10]].forEach(a=>el("circle",{cx:a[0],cy:a[1],r:2.6,fill:"#4a3414"},g));return g}
function lizard(p,x,y,k,c="#5c9a4a"){const g=G(p,x,y,k);el("path",{d:"M-20 0 Q-50 -4 -66 14 Q-78 22 -92 12",stroke:c,"stroke-width":7,fill:"none","stroke-linecap":"round"},g);el("path",{d:"M-14 4 l-10 14 M-6 -4 l-8 -14 M18 4 l8 14 M22 -4 l6 -14",stroke:c,"stroke-width":5,"stroke-linecap":"round"},g);el("ellipse",{cx:4,cy:0,rx:30,ry:9,fill:c,stroke:"#222"},g);el("path",{d:"M32 -7 L54 0 L32 7 Z",fill:c,stroke:"#222"},g);el("circle",{cx:41,cy:-2,r:1.8,fill:"#111"},g);return g}
function bat(p,x,y,k){const g=G(p,x,y,k);el("path",{d:"M0 -6 Q-22 -30 -60 -18 Q-48 -8 -46 8 Q-36 -2 -28 10 Q-18 0 -8 10 L8 10 Q18 0 28 10 Q36 -2 46 8 Q48 -8 60 -18 Q22 -30 0 -6 Z",fill:"#5b4a58",stroke:"#222"},g);el("ellipse",{cx:0,cy:2,rx:8,ry:14,fill:"#7a6474",stroke:"#222"},g);el("path",{d:"M-7 -10 l-2 -12 l8 7 l2 0 l8 -7 l-2 12 Z",fill:"#7a6474",stroke:"#222"},g);return g}
function tree(p,x,y,k){const g=G(p,x,y,k);el("path",{d:"M-8 40 L-5 -10 h10 L8 40 Z",fill:"#8a6040"},g);[[-22,-20,24],[20,-22,25],[0,-44,28],[0,-16,22]].forEach(a=>el("circle",{cx:a[0],cy:a[1],r:a[2],fill:"#4f9e58"},g));return g}
function flower(p,x,y,k,c="#C063A8"){const g=G(p,x,y,k);el("path",{d:"M0 6 Q4 30 0 54 M0 34 q14 -12 22 -4",stroke:"#3E9B4F","stroke-width":4,fill:"none"},g);for(let i=0;i<8;i++)el("ellipse",{cx:0,cy:-14,rx:6,ry:12,fill:c,stroke:"#7a3a6a",transform:`rotate(${i*45})`},g);el("circle",{cx:0,cy:0,r:7,fill:"#FFC83D"},g);return g}
function chrom(p,x,y,k,c,l=26){const g=G(p,x,y,k);el("path",{d:`M-6 ${-l} L6 ${l} M6 ${-l} L-6 ${l}`,stroke:c,"stroke-width":9,"stroke-linecap":"round"},g);return g}
function helix(p,x,y,len,k=1){const g=G(p,x,y,k);let a="M0 0",b="M0 30";for(let i=4;i<=len;i+=4){a+=` L${i} ${15-15*Math.cos(i/18)}`;b+=` L${i} ${15+15*Math.cos(i/18)}`}for(let i=8;i<len;i+=12)el("line",{x1:i,x2:i,y1:15-15*Math.cos(i/18),y2:15+15*Math.cos(i/18),stroke:["#3E9B4F","#E67E22","#C8453B","#0097B2"][i/4%4|0]||"#3E9B4F","stroke-width":3},g);el("path",{d:a,stroke:D,"stroke-width":4,fill:"none"},g);el("path",{d:b,stroke:"#0097B2","stroke-width":4,fill:"none"},g);return g}
function kurve(g,x,y,w,hh,f,c){let d=`M${x} ${y}`;for(let i=0;i<=60;i++)d+=` L${x+w*i/60} ${y-hh*f(i/60)}`;el("path",{d:d+` L${x+w} ${y} Z`,fill:c,opacity:.45,stroke:D,"stroke-width":2},g);el("line",{x1:x,x2:x+w,y1:y,y2:y,stroke:D,"stroke-width":2},g)}
const glocke=(m,s)=>t=>Math.exp(-((t-m)**2)/(2*s*s));
function skull(p,x,y,k,t){const g=G(p,x,y,k),o={fill:"#f3ead6",stroke:"#6b5636","stroke-width":3,"stroke-linejoin":"round"},V={
sap:["M-72 -8 Q-72 -78 0 -80 Q58 -78 60 -22 L64 0 L58 26 L56 34 L8 38 Q-4 22 -30 24 Q-66 22 -72 -8 Z","M4 36 L56 36 L58 50 L64 72 Q44 80 24 66 L-6 40 Z",38,2],
nean:["M-90 0 Q-88 -50 -10 -60 Q34 -60 52 -34 L70 -26 Q74 -14 64 -8 L76 16 L74 34 L14 38 Q-2 24 -30 26 Q-82 28 -90 0 Z","M8 36 L74 36 L72 50 L60 70 Q36 76 22 64 L-6 40 Z",48,-2],
ere:["M-82 0 Q-78 -44 -14 -50 Q26 -50 44 -30 L66 -26 Q70 -14 60 -8 L78 18 L76 36 L14 40 Q-2 26 -28 26 Q-76 26 -82 0 Z","M8 38 L76 38 L72 54 L54 70 Q32 74 20 62 L-6 42 Z",44,0],
aus:["M-52 -2 Q-50 -40 -8 -42 Q18 -40 28 -24 L48 -20 Q52 -10 46 -4 L82 30 L80 44 L14 46 Q0 30 -18 28 Q-48 24 -52 -2 Z","M8 44 L80 46 L74 62 L46 74 Q26 76 16 64 L-6 46 Z",30,4]}[t];el("path",Object.assign({d:V[1]},o),g);el("path",Object.assign({d:V[0]},o),g);el("ellipse",{cx:V[2],cy:V[3],rx:13,ry:12,fill:"#6b5636"},g);if(t==="nean"||t==="ere")el("path",{d:t==="nean"?"M30 -24 Q52 -36 72 -20":"M26 -22 Q48 -34 68 -20",stroke:"#6b5636","stroke-width":6,fill:"none","stroke-linecap":"round"},g);el("path",{d:t==="aus"?"M34 45 H78":t==="sap"?"M22 37 H54":t==="nean"?"M32 37 H72":"M28 39 H74",stroke:"#6b5636","stroke-width":2.5,"stroke-dasharray":"5 3"},g);return g}
function hom(p,x,y,k,c,tool){const g=G(p,x,y,k),l=(d,w)=>el("path",{d,stroke:c,"stroke-width":w,fill:"none","stroke-linecap":"round","stroke-linejoin":"round"},g);l("M0 -62 L-14 -30 L-20 0 L-10 0",12);l("M0 -62 L12 -32 L16 0 L26 0",12);l("M0 -66 L2 -112",20);l("M0 -112 L-20 -84 L-14 -54",8);l("M4 -112 L24 -90 L"+(tool?"38 -110":"26 -60"),8);el("circle",{cx:6,cy:-138,r:15,fill:c},g);el("path",{d:"M16 -140 L27 -132 L17 -126 Z",fill:c},g);if(tool)el("path",{d:"M34 -108 L38 -126 L50 -118 L46 -104 Z",fill:"#8a8a88",stroke:"#444"},g);return g}
/* Landschaft fuer Titelbilder */
function land(g,sky="#d8eef4",gr="#a9cf8f",W=560,H=330){el("rect",{x:0,y:0,width:W,height:H,fill:sky},g);el("circle",{cx:W-70,cy:56,r:26,fill:"#FFC83D"},g);el("path",{d:`M0 ${H*.62} Q${W*.25} ${H*.45} ${W*.5} ${H*.6} T${W} ${H*.55} V${H} H0 Z`,fill:gr},g);el("path",{d:`M0 ${H*.8} Q${W*.3} ${H*.68} ${W*.6} ${H*.8} T${W} ${H*.76} V${H} H0 Z`,fill:"#000",opacity:.08},g)}
const FOOT=src=>`<footer><b>Quellen und Bildnachweis:</b> ${src} Simulationen, Grafiken und Erklärfilme: KI-gestützt erstellt, Vorlesestimme des Geräts. Modellwerte sind als solche gekennzeichnet. Aufbau und Gestaltung nach dem „Fotosynthese-Institut“ von EG. Schrift: Gochi Hand (OFL).<br>Gymnasium St. Ursula Dorsten · Biologie Q2 Grundkurs · Sz</footer>`;
/* Auswahltabelle: rows=[[Text, richtigeOption]], opts=[Texte]; setzt Lab.S[key]=1 */
function selTable(host,rows,opts,key,done,hint,head){
  const b=$(host),S=Lab.S,ord=opts.map((o,i)=>i).sort((a,c)=>opts[a].localeCompare(opts[c]));
  let o="<table>"+(head?"<tr><th>"+head[0]+"</th><th>"+head[1]+"</th></tr>":"");
  rows.forEach((r,i)=>{o+="<tr><td style='text-align:left'>"+r[0]+"</td><td><select id='"+key+i+"'><option value=''>bitte wählen</option>"+ord.map(j=>"<option value='"+j+"'"+(S[key]&&j===r[1]?" selected":"")+">"+opts[j]+"</option>").join("")+"</select></td></tr>"});
  b.innerHTML=o+"</table><div class='row'><button class='pri' id='"+key+"Btn'>Zuordnung prüfen</button></div><div class='fb' id='"+key+"Fb'></div>";
  $(key+"Btn").onclick=()=>{let n=0;rows.forEach((r,i)=>{const e=$(key+i),g=e.value!==""&&+e.value===r[1];e.style.borderColor=g?"#3E9B4F":"#C8453B";n+=g});const fb=$(key+"Fb");
    S[key+"T"]=(S[key+"T"]||0)+1;if(n===rows.length){S[key]=1;fb.className="fb ok";fb.textContent="Alle "+n+" Zuordnungen stimmen."}else{fb.className="fb no";fb.textContent=n+" von "+rows.length+" richtig. "+(hint||"")}Lab.save();done&&done()}}
/* Beschriftungsaufgabe: pos=[[Markenx,Markeny,Zielx,Ziely]], base(svg) zeichnet das Bild */
function labelTask(svgId,termsId,fbId,TERMS,pos,key,base,done){
  const S=Lab.S;S[key]=S[key]||{};let sel=null;
  const terms=()=>{const b=$(termsId);b.innerHTML="";TERMS.map((t,i)=>i).sort((a,c)=>TERMS[a].localeCompare(TERMS[c])).forEach(i=>{const ok=S[key][i]!=null,bt=h("button",{},b,ok?(i+1)+" · "+TERMS[i]:TERMS[i]);bt.className=ok?"used":sel===i?"on":"";bt.onclick=()=>{if(ok)return;sel=i;terms()}})};
  const draw=()=>{const s=$(svgId);s.innerHTML="";base(s);pos.forEach((p,i)=>{const ok=S[key][i]!=null;
    el("line",{x1:p[0],y1:p[1],x2:p[2],y2:p[3],stroke:"#0D5C6B","stroke-width":1.5},s);el("circle",{cx:p[2],cy:p[3],r:3,fill:"#0D5C6B"},s);
    const g=el("g",{style:"cursor:pointer",class:"mk"},s);el("circle",{cx:p[0],cy:p[1],r:19,fill:ok?"#FFC83D":"#fff",stroke:"#0D5C6B","stroke-width":2.5},g);
    el("text",{x:p[0],y:p[1]+6,"text-anchor":"middle","font-size":17,"font-weight":700,fill:"#0D5C6B"},g).textContent=i+1;
    g.addEventListener("click",()=>{if(ok)return;const fb=$(fbId);if(sel==null){fb.className="fb no";fb.textContent="Erst einen Begriff antippen.";return}
      if(sel===i){S[key][i]=1;sel=null;fb.className="fb ok";fb.textContent="Richtig: "+(i+1)+" = "+TERMS[i]+"."}else{fb.className="fb no";fb.textContent="Das passt nicht. Achte auf Lage und Form."}Lab.save();draw();terms();done&&done()})})};
  draw();terms();return{ok:()=>TERMS.every((t,i)=>S[key][i]!=null),pick:i=>{sel=i}}}
/* breite Versuchsbilder auf schmalen Bildschirmen seitlich verschiebbar machen */
addEventListener("load",()=>{document.querySelectorAll("svg.sim,#sim,#chart,#pipSvg").forEach(s=>{const vb=(s.getAttribute("viewBox")||"").split(" ");if(+vb[2]>=520&&!s.parentNode.classList.contains("scrollx")){const d=document.createElement("div");d.className="scrollx";s.parentNode.insertBefore(d,s);d.appendChild(s);s.classList.add("sim");const p=document.createElement("p");p.className="swipe";p.textContent="↔ Bild seitlich verschieben";d.after(p)}})});
