// Menambah pencarian, filter, dan data proyek dari Supabase tanpa mengubah render lama
(()=>{
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),url=u=>/^https?:\/\//i.test(u||"")?esc(u):"";
let q="",cat="";const base=render;
function apply(){document.querySelectorAll("#projects article").forEach((a,i)=>{const p=PROJECTS[i];
a.hidden=!((!cat||(p.cats||p.cat.split(", ")).includes(cat))&&(p.name+p.tech.join(" ")).toLowerCase().includes(q.toLowerCase()));
if("featured" in p)a.classList.toggle("main",p.featured)})}
render=()=>{base();const h=document.querySelector("#projects h2");
const cats=["Web Development","Cloud Computing","Inventory Management","Database Management","Automation","UI/UX Design"];
h.insertAdjacentHTML("afterend",`<div class="row" style="margin-bottom:20px"><input id="q" type="search" aria-label="Cari proyek / Search projects" placeholder="${t("Cari proyek","Search projects")}" style="max-width:300px"><select id="cat" aria-label="Kategori / Category" style="padding:10px;border-radius:8px;background:var(--panel);color:var(--tx)"><option value="">${t("Semua kategori","All categories")}</option>${cats.map(c=>`<option>${c}</option>`).join("")}</select></div>`);
const i=document.querySelector("#q"),s=document.querySelector("#cat");i.value=q;s.value=cat;
i.oninput=()=>{q=i.value;apply()};s.onchange=()=>{cat=s.value;apply()};apply()};
render();
if(!SUPA.url||!window.supabase)return;
supabase.createClient(SUPA.url,SUPA.key,{auth:{persistSession:false}}).from("projects").select("*").eq("status","published").order("display_order").then(({data,error})=>{
if(error){console.error(error);toast(t("Gagal memuat proyek terbaru.","Could not load the latest projects."));return}
const two=(a,b)=>a?[esc(a),esc(b||a)]:null;
PROJECTS.splice(0,PROJECTS.length,...data.map(r=>({name:esc(r.title),cats:r.category,cat:esc([...r.category,r.progress].filter(Boolean).join(", ")),cover:esc(r.title),image:url(r.thumbnail_url),
demo:url(r.live_demo_url),repo:url(r.github_url),featured:r.is_featured,desc:two(r.short_description,r.short_description_en)||["",""],
background:two(r.problem_statement),goals:two(r.objectives),workflow:two(r.full_description),process:null,
tech:r.technologies.map(esc),features:r.features.map(f=>[esc(f),esc(f)]),shots:r.gallery.map(url).filter(Boolean)})));
render()})})();
