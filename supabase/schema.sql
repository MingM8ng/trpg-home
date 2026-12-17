-- TRPG 미니홈 저장소 설정
-- Supabase 대시보드 > SQL Editor > New query 에 이 파일 전체를 붙여넣고 Run 을 누르세요.
-- 여러 번 실행해도 안전해요.

-- 1) 홈(사이트): 계정 하나당 홈 하나, 주소 이름(slug)은 겹치지 않음
create table if not exists public.sites (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null unique references auth.users(id) on delete cascade,
  slug       text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,29}$'),
  created_at timestamptz not null default now()
);

-- 2) 기록: 일정·탐사자·시나리오·관계·팔레트·설정을 홈별로 저장
create table if not exists public.records (
  site_id    uuid not null references public.sites(id) on delete cascade,
  col        text not null check (col in ('events','pcs','scenarios','rels','themes','meta')),
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (site_id, col, id)
);

alter table public.sites   enable row level security;
alter table public.records enable row level security;

-- 누구나(로그인 안 한 방문자 포함) 읽기 가능, 쓰기는 주인만
drop policy if exists "sites: anyone can read"   on public.sites;
drop policy if exists "sites: owner can insert"  on public.sites;
drop policy if exists "sites: owner can update"  on public.sites;
drop policy if exists "sites: owner can delete"  on public.sites;
create policy "sites: anyone can read"  on public.sites for select using (true);
create policy "sites: owner can insert" on public.sites for insert to authenticated with check (owner = auth.uid());
create policy "sites: owner can update" on public.sites for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "sites: owner can delete" on public.sites for delete to authenticated using (owner = auth.uid());

drop policy if exists "records: anyone can read"  on public.records;
drop policy if exists "records: owner can insert" on public.records;
drop policy if exists "records: owner can update" on public.records;
drop policy if exists "records: owner can delete" on public.records;
create policy "records: anyone can read" on public.records for select using (true);
create policy "records: owner can insert" on public.records for insert to authenticated
  with check (exists (select 1 from public.sites s where s.id = site_id and s.owner = auth.uid()));
create policy "records: owner can update" on public.records for update to authenticated
  using      (exists (select 1 from public.sites s where s.id = site_id and s.owner = auth.uid()))
  with check (exists (select 1 from public.sites s where s.id = site_id and s.owner = auth.uid()));
create policy "records: owner can delete" on public.records for delete to authenticated
  using (exists (select 1 from public.sites s where s.id = site_id and s.owner = auth.uid()));

grant select on public.sites, public.records to anon, authenticated;
grant insert, update, delete on public.sites, public.records to authenticated;

-- 3) 파일(이미지·폰트·시트 그림): 공개 읽기, 각자 자기 폴더에만 올리기/지우기
insert into storage.buckets (id, name, public)
values ('site-files', 'site-files', true)
on conflict (id) do update set public = true;

drop policy if exists "site-files: anyone can read"   on storage.objects;
drop policy if exists "site-files: owner can upload"  on storage.objects;
drop policy if exists "site-files: owner can update"  on storage.objects;
drop policy if exists "site-files: owner can delete"  on storage.objects;
create policy "site-files: anyone can read" on storage.objects for select using (bucket_id = 'site-files');
create policy "site-files: owner can upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "site-files: owner can update" on storage.objects for update to authenticated
  using (bucket_id = 'site-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "site-files: owner can delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site-files' and (storage.foldername(name))[1] = auth.uid()::text);
