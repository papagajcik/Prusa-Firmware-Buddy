"use strict";
const $=id=>document.getElementById(id);
const pages={dashboard:"Přehled",history:"Historie",filament:"Filament",maintenance:"Údržba",settings:"Nastavení"};
const initial=()=>({version:1,settings:{owner:"",theme:"dark",electricity:6,watts:120,favorites:["history","filament"]},spools:[],jobs:[],maintenance:[]});
const num=(v,max=100000)=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=max;
const txt=(v,n=100)=>typeof v==="string"&&v.length>0&&v.length<=n;
function validate(s){
 if(!s||s.version!==1||!s.settings||!["spools","jobs","maintenance"].every(k=>Array.isArray(s[k])&&s[k].length<=10000))throw Error("Neplatná záloha");
 let t=s.settings;if(typeof t.owner!=="string"||t.owner.length>80||!["dark","light"].includes(t.theme)||!num(t.electricity,100)||!num(t.watts,1000)||!Array.isArray(t.favorites)||!t.favorites.every(k=>Object.hasOwn(pages,k)))throw Error("Neplatné nastavení");
 if(!s.spools.every(x=>x&&txt(x.id,64)&&txt(x.name,80)&&num(x.grams)&&num(x.price))||new Set(s.spools.map(x=>x.id)).size!==s.spools.length)throw Error("Neplatné cívky");
 if(!s.jobs.every(x=>x&&txt(x.id,64)&&txt(x.printer,80)&&txt(x.name)&&txt(x.spool,80)&&num(x.grams)&&num(x.hours,10000)&&num(x.cost,1e9)&&txt(x.date,40)))throw Error("Neplatná historie");
 if(!s.maintenance.every(x=>x&&txt(x.id,64)&&txt(x.printer,80)&&txt(x.name)&&num(x.interval,10000)&&x.interval>=1&&num(x.last,1e9)))throw Error("Neplatná údržba");
 return s;
}
let state=initial();try{const saved=localStorage.getItem("papouprint-companion-v1");if(saved)state=validate(JSON.parse(saved))}catch(e){$("message").textContent="Uložená data nelze načíst: "+e.message}
function save(){try{localStorage.setItem("papouprint-companion-v1",JSON.stringify(state));return true}catch(e){$("message").textContent="Chyba ukládání: "+e.message;return false}}
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);if(cls)node.className=cls;return node}
function card(title,lines){const d=el("article",undefined,"card");d.append(el("strong",title));for(const l of lines)d.append(el("p",l));return d}
function button(title,fn){const b=el("button",title);b.type="button";b.addEventListener("click",fn);return b}
function show(k){for(const p of Object.keys(pages))$(p).hidden=p!==k;document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===k))}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>show(b.dataset.page)));
function money(n){return n.toLocaleString("cs-CZ",{style:"currency",currency:"CZK"})}
function fmt(n){return Number(n).toLocaleString("cs-CZ",{maximumFractionDigits:2})}
const totalHours=printer=>state.jobs.filter(j=>!printer||j.printer===printer).reduce((a,b)=>a+b.hours,0);
const price=(spool,g,h)=>g/1000*spool.price+h*state.settings.watts/1000*state.settings.electricity;
const uid=()=>crypto.randomUUID();
const formData=f=>Object.fromEntries(new FormData(f));
function updateEstimate(){const d=formData($("job-form")),s=state.spools.find(x=>x.id===d.spool);$("estimate").textContent=s&&d.grams!==""&&d.hours!==""?"Odhad: "+money(price(s,Number(d.grams),Number(d.hours))):"Vyber cívku a doplň parametry."}
function render(){
 document.body.classList.toggle("light",state.settings.theme==="light");$("greeting").textContent=state.settings.owner?"Vítej, "+state.settings.owner:"Tvoje tisková dílna";
 $("totals").replaceChildren(card("Tisky",[state.jobs.length+" záznamů"]),card("Hodiny",[fmt(totalHours())+" h"]),card("Materiál",[fmt(state.jobs.reduce((a,j)=>a+j.grams,0))+" g"]),card("Odhad nákladů",[money(state.jobs.reduce((a,j)=>a+j.cost,0))]));
 $("favorites").replaceChildren(...state.settings.favorites.map(k=>button(pages[k],()=>show(k))));
 $("jobs").replaceChildren(...state.jobs.slice().reverse().map(j=>{const d=el("div",undefined,"entry");d.append(el("strong",j.name),el("span",j.printer+" · "+j.spool+" · "+fmt(j.grams)+" g · "+fmt(j.hours)+" h · "+money(j.cost)+" · "+j.date));return d}));
 $("spools").replaceChildren(...state.spools.map(s=>card(s.name,[fmt(s.grams)+" g zbývá",money(s.price)+" / kg"])));
 const selected=$("spool-select").value;$("spool-select").replaceChildren(...state.spools.map(s=>{const o=el("option",s.name+" ("+fmt(s.grams)+" g)");o.value=s.id;return o}));if(state.spools.some(s=>s.id===selected))$("spool-select").value=selected;updateEstimate();
 $("maintenance-list").replaceChildren(...state.maintenance.map(m=>{const hours=totalHours(m.printer),remaining=Math.max(0,m.interval-Math.max(0,hours-m.last));const d=card(m.name,[m.printer,remaining===0?"Čas na kontrolu":"Zbývá "+fmt(remaining)+" h"]);d.append(button("Zaznamenat provedení",()=>{m.last=totalHours(m.printer);save();render()}));return d}));
 const f=$("settings-form");for(const k of ["owner","theme","electricity","watts"])f.elements[k].value=state.settings[k];
 $("favorite-settings").replaceChildren(...Object.entries(pages).filter(([k])=>k!=="dashboard").map(([k,name])=>{const label=el("label");const c=el("input");c.type="checkbox";c.checked=state.settings.favorites.includes(k);c.addEventListener("change",()=>{state.settings.favorites=c.checked?[...new Set([...state.settings.favorites,k])]:state.settings.favorites.filter(v=>v!==k);save();render()});label.append(c,document.createTextNode(name));return label}));
}
function bind(id,fn){$(id).addEventListener("submit",e=>{e.preventDefault();try{fn(formData(e.currentTarget));save();if(id!=="settings-form")e.currentTarget.reset();render();$("message").textContent="Uloženo."}catch(err){$("message").textContent=err.message}})}
bind("spool-form",d=>{let grams=Number(d.grams),p=Number(d.price);if(!txt(d.name.trim(),80)||!num(grams)||!num(p))throw Error("Neplatná cívka");state.spools.push({id:uid(),name:d.name.trim(),grams,price:p})});
bind("job-form",d=>{const s=state.spools.find(x=>x.id===d.spool),g=Number(d.grams),h=Number(d.hours);if(!s||!txt(d.printer.trim(),80)||!txt(d.name.trim())||!num(g)||!num(h,10000)||g>s.grams)throw Error("Zkontroluj parametry a zásobu filamentu");const cost=price(s,g,h);if(!num(cost,1e9))throw Error("Neplatná cena");s.grams=Math.max(0,s.grams-g);state.jobs.push({id:uid(),printer:d.printer.trim(),name:d.name.trim(),spool:s.name,grams:g,hours:h,cost,date:new Date().toISOString()})});
$("job-form").addEventListener("input",updateEstimate);
bind("maintenance-form",d=>{const interval=Number(d.interval),printer=d.printer.trim();if(!txt(printer,80)||!txt(d.name.trim())||!num(interval,10000)||interval<1)throw Error("Neplatný interval");state.maintenance.push({id:uid(),printer,name:d.name.trim(),interval,last:totalHours(printer)})});
bind("settings-form",d=>{const electricity=Number(d.electricity),watts=Number(d.watts);if(!num(electricity,100)||!num(watts,1000)||!["light","dark"].includes(d.theme))throw Error("Neplatné nastavení");Object.assign(state.settings,{owner:d.owner.trim(),theme:d.theme,electricity,watts})});
$("backup").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"})),a=el("a");a.href=url;a.download="papouprint-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("restore").addEventListener("change",async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5e6)throw Error("Záloha je příliš velká");const s=validate(JSON.parse(await f.text()));if(confirm("Nahradit místní evidenci touto zálohou?")){state=s;save();render();$("message").textContent="Záloha obnovena."}}catch(err){$("message").textContent=err.message}finally{e.target.value=""}});
$("notifications").addEventListener("click",async()=>{if(!("Notification" in window)){$("message").textContent="Prohlížeč oznámení nepodporuje";return}const p=await Notification.requestPermission();$("message").textContent="Oznámení: "+p});
let previous=new Map(),polling=false;
async function read(path){const r=await fetch(path,{cache:"no-store"});if(!r.ok)throw Error("Nedostupné");return r.json()}
async function poll(){if(polling)return;polling=true;try{const list=await read("/api/printers");const cards=await Promise.all(list.map(async p=>{try{const s=await read("/api/status/"+encodeURIComponent(p.id)),old=previous.get(p.id);previous.set(p.id,s.state);if(old&&old!==s.state&&["FINISHED","STOPPED","ERROR","ATTENTION"].includes(s.state)&&"Notification" in window&&Notification.permission==="granted"){try{new Notification(p.name,{body:"Změna stavu: "+s.state})}catch(e){}}const temp=n=>n===null?"—":fmt(n)+" °C";return card(p.name,[s.state,"Tryska: "+temp(s.temp_nozzle),"Podložka: "+temp(s.temp_bed),s.job&&s.job.progress!==null?"Průběh: "+fmt(s.job.progress)+" %":"Bez údajů o úloze"]) }catch(e){return card(p.name,["Nedostupná / přístup odmítnut","Žádná aktuální data"])}}));$("printers").replaceChildren(...(cards.length?cards:[card("Offline režim",["Není nakonfigurována tiskárna.","Evidence funguje i bez připojení."])]))}catch(e){$("printers").replaceChildren(card("Nedostupné",["Spusť lokální server."]))}finally{polling=false}}
render();show("dashboard");poll();setInterval(poll,10000);
