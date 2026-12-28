const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const CATS=["Web Development","Cloud Computing","Inventory Management","Database Management","Automation","UI/UX Design"];
let db,rows=[],cur=null,timer;
const toast=m=>{$("#toast").textContent=m;clearTimeout(timer);timer=setTimeout(()=>$("#toast").textContent="",5000)};
const ok=r=>{if(r.error)throw r.error;return r.data};
async function enter(){const {data:{session}}=await db.auth.getSession();if(!session)return;
const r=await db.rpc("is_admin");if(!r.data){await db.auth.signOut();$("#msg").textContent="Akun ini bukan admin.";return}
$("#login").hidden=true;$("#app").hidden=false;load()}
async function load(){try{rows=ok(await db.from("projects").select("*").order("display_order"));draw()}catch(e){$("#list").textContent="Gagal memuat: "+e.message}}
function draw(){const n=f=>rows.filter(f).length;
$("#stats").innerHTML=[["Total",rows.length],["Published",n(r=>r.status==="published")],["Draft",n(r=>r.status==="draft")],["Featured",n(r=>r.is_featured)]].map(s=>`<div class="card">${s[0]}<b>${s[1]}</b></div>`).join("");
$("#recent").innerHTML=[...rows].sort((a,b)=>b.updated_at.localeCompare(a.updated_at)).slice(0,5).map(r=>`<p>${esc(r.title)}, diperbarui ${new Date(r.updated_at).toLocaleString("id-ID")}</p>`).join("")||"Belum ada aktivitas.";
const q=$("#q").value.toLowerCase(),s=$("#fs").value,c=$("#fc").value;
$("#list").innerHTML=rows.filter(r=>r.title.toLowerCase().includes(q)&&(!s||r.status===s)&&(!c||r.category.includes(c))).map(r=>`<div class="card row">${r.thumbnail_url?`<img class="thumb" src="${esc(r.thumbnail_url)}" alt="">`:""}<div style="flex:1;min-width:200px"><b>${esc(r.title)}</b><br><small>${r.status}${r.is_featured?", featured":""}, urutan ${r.display_order}</small></div><button data-view="${r.id}">Detail</button><button data-edit="${r.id}">Edit</button><button class="bad" data-del="${r.id}">Hapus</button></div>`).join("")||"Tidak ada proyek."}
const field=(k,l,v,area,extra="")=>`<label>${l}${area?`<textarea name="${k}" rows="3">${esc(v)}</textarea>`:`<input name="${k}" value="${esc(v)}" ${extra}>`}</label>`;
function edit(r){cur=r;r=r||{category:[],features:[],technologies:[],gallery:[],display_order:rows.length+1};
$("#f").innerHTML=`<h2>${cur?"Edit":"Tambah"} proyek</h2>`+field("title","Judul",r.title,0,"required")+field("slug","Slug (otomatis jika kosong)",r.slug)
+`<fieldset><legend>Kategori</legend>${CATS.map(c=>`<label><input type="checkbox" name="category" value="${c}" ${r.category.includes(c)?"checked":""}> ${c}</label>`).join("")}</fieldset>`
+field("short_description","Deskripsi singkat (ID)",r.short_description,1)+field("short_description_en","Short description (EN)",r.short_description_en,1)+field("full_description","Deskripsi lengkap",r.full_description,1)+field("problem_statement","Problem statement",r.problem_statement,1)+field("objectives","Objectives",r.objectives,1)
+field("features","Fitur utama (satu per baris)",r.features.join("\n"),1)+field("technologies","Teknologi (satu per baris)",r.technologies.join("\n"),1)
+`<label>Thumbnail (JPG/PNG/WebP, maks 2 MB)<input type="file" name="thumb" accept="image/jpeg,image/png,image/webp"></label>${r.thumbnail_url?`<img src="${esc(r.thumbnail_url)}" alt="Thumbnail" width="160">`:""}
<label>Tambah screenshot<input type="file" name="shots" multiple accept="image/jpeg,image/png,image/webp"></label>${r.gallery.map((g,i)=>`<label><img src="${esc(g)}" alt="Screenshot" width="100"> <input type="checkbox" name="drop" value="${i}"> Hapus</label>`).join("")}`
+field("live_demo_url","Live Demo URL",r.live_demo_url,0,'type="url"')+field("github_url","GitHub URL",r.github_url,0,'type="url"')+field("progress","Status proyek (mis. Selesai, Dikembangkan)",r.progress)+field("display_order","Urutan",r.display_order,0,'type="number"')
+`<label><input type="checkbox" name="is_featured" ${r.is_featured?"checked":""}> Featured</label><div class="row"><button type="button" data-preview>Preview</button><button value="draft">Simpan sebagai draft</button><button class="pri" value="published">${cur?.status==="published"?"Update":"Publish"}</button><button type="button" data-close>Batal</button></div>`;
$("#ed").showModal()}
function read(){const d=new FormData($("#f")),o={};
["title","slug","short_description","short_description_en","full_description","problem_statement","objectives","progress"].forEach(k=>o[k]=d.get(k).trim());
["features","technologies"].forEach(k=>o[k]=d.get(k).split("\n").map(x=>x.trim()).filter(Boolean));
o.slug=(o.slug||o.title).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
o.category=d.getAll("category");o.live_demo_url=d.get("live_demo_url")||null;o.github_url=d.get("github_url")||null;
o.display_order=+d.get("display_order")||0;o.is_featured=d.has("is_featured");return o}
function view(p,imgs){$("#pv").innerHTML=`<button data-close>Tutup</button><h2>${esc(p.title)}</h2><p>${esc(p.category.join(", "))}</p>${imgs.map(u=>`<img src="${esc(u)}" alt="">`).join("")}${["short_description","full_description","problem_statement","objectives"].map(k=>`<p>${esc(p[k])}</p>`).join("")}<p>Fitur: ${esc(p.features.join(", "))}</p><p>Teknologi: ${esc(p.technologies.join(", "))}</p>`;$("#pv").showModal()}
const path=u=>(u||"").split("/object/public/projects/")[1];
const clean=async urls=>{const p=urls.map(path).filter(Boolean);if(p.length)await db.storage.from("projects").remove(p)};
async function upload(file){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>2097152)throw Error(file.name+": harus JPG/PNG/WebP maksimal 2 MB");
const name=crypto.randomUUID()+"."+file.type.split("/")[1];ok(await db.storage.from("projects").upload(name,file));return db.storage.from("projects").getPublicUrl(name).data.publicUrl}
async function save(status){const btns=$("#f").querySelectorAll("button"),added=[];btns.forEach(b=>b.disabled=true);
try{const f=$("#f"),o=read(),d=new FormData(f),drop=d.getAll("drop").map(Number),old=cur?.gallery||[];o.status=status;
if(!o.title||!o.slug)throw Error("Judul wajib diisi");
o.thumbnail_url=cur?.thumbnail_url||null;const t=f.thumb.files[0];if(t){o.thumbnail_url=await upload(t);added.push(o.thumbnail_url)}
o.gallery=old.filter((_,i)=>!drop.includes(i));for(const s of f.shots.files){const u=await upload(s);added.push(u);o.gallery.push(u)}
ok(cur?await db.from("projects").update(o).eq("id",cur.id).select().single():await db.from("projects").insert(o).select().single());
await clean([...old.filter((_,i)=>drop.includes(i)),...(t?[cur?.thumbnail_url]:[])]);
$("#ed").close();toast("Proyek tersimpan");load()}catch(e){await clean(added);toast("Gagal: "+e.message)}finally{btns.forEach(b=>b.disabled=false)}}
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,find=id=>rows.find(r=>r.id===id);
if(b.id==="add")edit();if(d.edit)edit(find(d.edit));if("close" in d)b.closest("dialog").close();
if(d.view){const p=find(d.view);view(p,[p.thumbnail_url,...p.gallery].filter(Boolean))}
if("preview" in d){const f=$("#f"),files=[...f.thumb.files,...f.shots.files].map(x=>URL.createObjectURL(x));view(read(),files.length?files:[cur?.thumbnail_url,...(cur?.gallery||[])].filter(Boolean))}
if(d.del){const p=find(d.del);$("#pv").innerHTML=`<p>Hapus "${esc(p.title)}" secara permanen?</p><button data-close>Batal</button> <button class="bad" data-yes="${p.id}">Ya, hapus</button>`;$("#pv").showModal()}
if(d.yes){const p=find(d.yes);$("#pv").close();try{ok(await db.from("projects").delete().eq("id",p.id).select().single());await clean([p.thumbnail_url,...p.gallery]);toast("Proyek dihapus");load()}catch(x){toast("Gagal: "+x.message)}}
if(b.id==="out"){await db.auth.signOut();location.reload()}});
$("#f").addEventListener("submit",e=>{e.preventDefault();save(e.submitter.value)});
["q","fs","fc"].forEach(i=>$("#"+i).addEventListener("input",draw));
$("#fc").innerHTML='<option value="">Semua kategori</option>'+CATS.map(c=>`<option>${c}</option>`).join("");
$("#login").addEventListener("submit",async e=>{e.preventDefault();if(!db){$("#msg").textContent="Supabase belum dikonfigurasi. Isi config.js.";return}
const {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));if(error)$("#msg").textContent="Login gagal: "+error.message;else enter()});
if(SUPA.url&&window.supabase){db=supabase.createClient(SUPA.url,SUPA.key);enter()}else $("#msg").textContent="Supabase belum dikonfigurasi. Isi config.js.";
