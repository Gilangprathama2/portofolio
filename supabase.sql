create table public.admins(user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.admins where user_id=auth.uid()) $$;

create table public.projects(
 id uuid primary key default gen_random_uuid(),
 title text not null, slug text not null unique check(slug ~ '^[a-z0-9-]+$'),
 category text[] not null default '{}',
 short_description text not null default '', short_description_en text not null default '',
 full_description text not null default '', problem_statement text not null default '', objectives text not null default '',
 features text[] not null default '{}', technologies text[] not null default '{}',
 thumbnail_url text, gallery text[] not null default '{}', live_demo_url text, github_url text,
 progress text not null default '',
 status text not null default 'draft' check(status in('draft','published')),
 is_featured boolean not null default false, display_order int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create function public.touch() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
create trigger touch before update on public.projects for each row execute function public.touch();

alter table public.projects enable row level security;
create policy "publik baca published" on public.projects for select using(status='published' or public.is_admin());
create policy "admin tambah" on public.projects for insert to authenticated with check(public.is_admin());
create policy "admin ubah" on public.projects for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin hapus" on public.projects for delete to authenticated using(public.is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('projects','projects',true,2097152,array['image/jpeg','image/png','image/webp']);
create policy "admin kelola gambar" on storage.objects for all to authenticated
 using(bucket_id='projects' and public.is_admin()) with check(bucket_id='projects' and public.is_admin());

insert into public.projects(title,slug,category,short_description,short_description_en,technologies,features,status,is_featured,display_order) values
('Puyo Silky Dessert Inventory Management & Tracking System','puyo-inventory','{Web Development,Inventory Management}',
 'Sistem manajemen dan pelacakan inventaris berbasis web untuk Puyo Silky Dessert.','A web-based inventory management and tracking system developed for Puyo Silky Dessert.',
 '{}','{Operasional inventaris,Pemantauan pergerakan stok}','published',true,1),
('Smart Cloud POS & Inventory Management','smart-cloud-pos','{Web Development,Cloud Computing,Inventory Management,Database Management}',
 'Aplikasi POS dan inventaris berbasis cloud yang menyatukan penjualan, stok, dan data bisnis.','A cloud-connected POS and inventory web application.',
 '{Lovable,Vercel,Supabase,PostgreSQL}','{Transaksi POS,Manajemen inventaris,Endpoint prediksi Machine Learning,PDF Surat Jalan,Pelacakan kedaluwarsa FIFO,PWA,Kebijakan akses PostgreSQL}','published',false,2),
('Telegram Bot Dispendukcapil Services','telegram-dispendukcapil','{Automation,Cloud Computing}',
 'Bot Telegram interaktif untuk akses informasi layanan administrasi kependudukan.','An interactive Telegram bot for population administration information.',
 '{Telegram BotFather,Railway,Node.js / Python}','{Bot interaktif,Deployment cloud}','published',false,3);
