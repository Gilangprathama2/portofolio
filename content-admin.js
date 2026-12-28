(()=>{
const TABS={profil:["Profil & Kontak","name:Nama","title:Professional title","headline:Headline","availability:Status ketersediaan","descId*:Deskripsi hero (ID)","descEn*:Deskripsi hero (EN)","aboutId*:About Me (ID)","aboutEn*:About Me (EN)","email:Email","wa:WhatsApp","location:Lokasi","linkedin:LinkedIn URL","github:GitHub URL"],
media:["Foto & CV"],jobs:["Pengalaman","role:Posisi","roleEn:Posisi (EN)","place:Tempat","period:Periode","periodEn:Periode (EN)","points*:Tugas (satu per baris)","pointsEn*:Tugas EN (satu per baris)"],
edu:["Pendidikan","school:Sekolah / kampus","period:Periode","periodEn:Periode (EN)","focus:Fokus","focusEn:Fokus (EN)"],skills:["Keahlian","group:Kategori","items*:Skill (pisahkan dengan koma)"],
values:["Nilai Utama","title:Judul","text:Keterangan"],approach:["Pendekatan","title:Judul","text:Keterangan"],careers:["Minat Karier","title:Bidang"]};
const LIST=["jobs","edu","skills","values","approach","careers"];
const DEF={values:["Practical Problem Solver","Technology Enthusiast","Continuous Learner"].map(title=>({title,text:""})),
approach:[["Understanding Problems","Memahami masalah nyata sebelum mengembangkan solusi digital."],["Building Solutions","Mengembangkan aplikasi web yang fungsional dan mudah digunakan."],["Managing Data","Menata database terstruktur dan andal."],["Continuous Improvement","Terus belajar teknologi modern."]].map(([title,text])=>({title,text})),
careers:["Junior Web Developer","Junior Software Developer","IT Support / IT Staff","Database Management","Cloud Application Support","Freelance Web Developer"].map(title=>({title}))};
let data;
const input=(spec,o)=>{const [k,l]=spec.split(":"),key=k.replace("*",""),v=esc(o[key]);return`<label>${l}${k.endsWith("*")?`<textarea data-k="${key}" rows="3">${v}</textarea>`:`<input data-k="${key}" value="${v}">`}</label>`};
const item=(n,o)=>`<div class="card" data-item>${TABS[n].slice(1).map(s=>input(s,o)).join("")}<button type="button" data-up>Naikkan</button> <button type="button" class="bad" data-rm>Hapus</button></div>`;
const media=()=>`<label>Foto profil (JPG/PNG/WebP, maks 2 MB)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>${data.photo?`<img class="pre" src="${esc(data.photo)}" alt="Foto saat ini">`:"<p>Belum ada foto.</p>"}<label>CV (PDF, maks 5 MB)<input type="file" name="cv" accept="application/pdf"></label><p>${data.cv?`<a href="${esc(data.cv)}" target="_blank" rel="noopener">Lihat CV saat ini</a>`:"Belum ada CV."}</p>`;
$("aside").innerHTML=`<b>Portfolio Admin</b><button data-tab="overview">Dashboard</button><button data-tab="projects">Proyek & Gambar</button>${Object.entries(TABS).map(([k,v])=>`<button data-tab="${k}">${v[0]}</button>`).join("")}<a href="/" target="_blank">Lihat website ↗</a><button id="out">Logout</button>`;
$("main").insertAdjacentHTML("beforeend",'<section id="konten" hidden><form id="cf"></form></section>');
const form=$("#cf");
function build(){form.innerHTML=Object.entries(TABS).map(([n,v])=>`<div data-pane="${n}"><h2>${v[0]}</h2>${n==="media"?media():LIST.includes(n)?`<div data-list="${n}">${data[n].map(o=>item(n,o)).join("")}</div><button type="button" data-new="${n}">+ Tambah</button>`:v.slice(1).map(s=>input(s,data)).join("")}</div>`).join("")+'<div class="save"><button class="pri">Simpan perubahan</button></div>'}
async function show(tab){const content=tab in TABS;
if(content&&!data){const r=await db.from("site_content").select("data").eq("id",1).single();if(r.error)return toast("Gagal memuat konten. Sudah menjalankan content.sql? "+r.error.message);data={...DEF,...r.data.data};build()}
$("#overview").hidden=tab!=="overview";$("#projects").hidden=tab!=="projects";$("#konten").hidden=!content;
form.querySelectorAll("[data-pane]").forEach(p=>p.hidden=p.dataset.pane!==tab);
document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));scrollTo(0,0)}
$("aside").onclick=e=>{const t=e.target.dataset.tab;if(t)show(t)};show("overview");
form.onclick=e=>{const d=e.target.dataset,el=e.target.closest("[data-item]");
if(d.new)form.querySelector(`[data-list="${d.new}"]`).insertAdjacentHTML("beforeend",item(d.new,{}));
if("up" in d&&el.previousElementSibling)el.previousElementSibling.before(el);
if("rm" in d&&confirm("Hapus item ini? Berlaku setelah disimpan."))el.remove()};
const read=el=>Object.fromEntries([...el.querySelectorAll("[data-k]")].map(i=>[i.dataset.k,i.value.trim()]));
document.addEventListener("change",e=>{const i=e.target;if(i.type!=="file")return;const l=i.closest("label");let box=l.querySelector(".prev");if(!box)l.append(box=Object.assign(document.createElement("div"),{className:"prev row"}));
box.replaceChildren(...[...i.files].filter(f=>f.type.startsWith("image/")).map(f=>Object.assign(new Image(),{src:URL.createObjectURL(f),className:"pre",alt:f.name})))});
form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector(".pri");b.disabled=true;
try{const o={...data,...read(form.querySelector('[data-pane="profil"]'))};
LIST.forEach(n=>o[n]=[...form.querySelectorAll(`[data-list="${n}"]>[data-item]`)].map(read));
for(const [k,types,max] of [["photo",/^image\/(jpeg|png|webp)$/,2],["cv",/^application\/pdf$/,5]]){const f=form.elements[k].files[0];if(!f)continue;
if(!types.test(f.type)||f.size>max*1048576)throw Error(`File ${k} tidak sesuai format atau ukuran`);
const name=crypto.randomUUID()+"."+f.type.split("/")[1];ok(await db.storage.from("files").upload(name,f));o[k]=db.storage.from("files").getPublicUrl(name).data.publicUrl}
ok(await db.from("site_content").update({data:o}).eq("id",1).select().single());data=o;const tab=document.querySelector("[data-tab].on").dataset.tab;build();show(tab);toast("Tersimpan. Muat ulang website untuk melihatnya.")}
catch(x){toast("Gagal: "+x.message)}finally{b.disabled=false}}})();
