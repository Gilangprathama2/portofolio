(()=>{
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),url=u=>/^https?:\/\//i.test(u||"")?esc(u):"",lines=s=>String(s||"").split("\n").filter(Boolean);
let c;const base=render,q=s=>document.querySelector(s),set=(s,x)=>{const e=q(s);if(e&&x)e.textContent=x};
render=()=>{base();if(!c)return;
set(".hero b",c.name);set(".hero h1",c.headline);set(".hero h3",c.title);set(".hero p",t(c.descId,c.descEn||c.descId));set("footer b",c.name);
const about=t(c.aboutId,c.aboutEn||c.aboutId),ps=document.querySelectorAll("#about .two p");
if(about){ps[0].textContent=about;ps[0].style.whiteSpace="pre-line";ps[1].hidden=true}
if(c.availability)q(".hero b").insertAdjacentHTML("beforebegin",`<span class="badge">● ${esc(c.availability)}</span><br>`);
const cards=(sel,list)=>{const g=q(sel);if(g&&list)g.innerHTML=list.map((x,i)=>`<div class="card rv in"><h3>${sel.includes("approach")?String(i+1).padStart(2,"0")+". ":""}${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join("")};
if(c.values&&c.values.some(x=>x.text))cards("#about .g",c.values);cards("#approach .g",c.approach);
const cr=q("#career .tags");if(cr&&c.careers)cr.innerHTML=c.careers.map(x=>`<span>${esc(x.title)}</span>`).join("");
const w=q('#contact a[href*="wa.me"]');if(w&&c.wa){w.textContent=c.wa;if(c.location)w.parentNode.lastChild.textContent=t("Lokasi","Location")+": "+c.location}};
if(!SUPA.url||!window.supabase)return;
supabase.createClient(SUPA.url,SUPA.key,{auth:{persistSession:false}}).from("site_content").select("data").eq("id",1).single().then(({data,error})=>{
if(error)return console.error(error);c=data.data;
const two=(a,b)=>[esc(a),esc(b||a)];
JOBS.splice(0,JOBS.length,...c.jobs.map(j=>{const en=lines(j.pointsEn);return[...two(j.role,j.roleEn),esc(j.place),j.period?two(j.period,j.periodEn):null,lines(j.points).map((p,i)=>two(p,en[i]))]}));
EDU.splice(0,EDU.length,...c.edu.map(e=>[esc(e.school),two(e.period,e.periodEn),e.focus?two(e.focus,e.focusEn):null]));
Object.keys(SKILLS).forEach(k=>delete SKILLS[k]);c.skills.forEach(s=>SKILLS[esc(s.group)]=esc(s.items));
const wa=(c.wa||"").replace(/\D/g,"").replace(/^0/,"62");
Object.assign(CFG,{email:esc(c.email||CFG.email),wa:wa||CFG.wa,linkedin:url(c.linkedin),github:url(c.github),photo:url(c.photo)||CFG.photo,cv:c.cv?c.cv+"?download=CV-Gilang-Abie-Prathama.pdf":CFG.cv});
render()})})();
