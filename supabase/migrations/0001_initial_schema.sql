-- Initial Portfolio Schema, Indexes, Triggers, RLS Policies, and Storage Buckets

create extension if not exists "pgcrypto";

-- Automatic updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Owner registry for RLS enforcement
create table if not exists public.portfolio_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.portfolio_owners enable row level security;

create or replace function public.is_portfolio_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.portfolio_owners
    where user_id = auth.uid()
  );
$$;

create policy "Owners can view owner registry"
  on public.portfolio_owners for select
  to authenticated
  using (user_id = auth.uid());

-- Profiles (singleton id = 1)
create table if not exists public.profiles (
  id integer primary key default 1 check (id = 1),
  name text not null,
  title text not null,
  subtitle text not null,
  headline text not null,
  location text not null,
  years_experience text not null,
  email text not null,
  phone text,
  pronouns text,
  languages text[] not null default '{}',
  open_to_opportunities boolean not null default true,
  availability_status text not null,
  avatar_url text,
  status text not null default 'published' check (status in ('draft', 'published')),
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Hero Content (singleton id = 1)
create table if not exists public.hero_content (
  id integer primary key default 1 check (id = 1),
  headline text not null,
  supporting_line text not null,
  primary_cta_label text not null,
  secondary_cta_label text not null,
  resume_cta_label text not null,
  demo_label text not null,
  demo_sample_question text not null,
  demo_project_slug text not null,
  status text not null default 'published' check (status in ('draft', 'published')),
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- About Content (singleton id = 1)
create table if not exists public.about_content (
  id integer primary key default 1 check (id = 1),
  paragraphs text[] not null default '{}',
  engineering_interests text[] not null default '{}',
  services text[] not null default '{}',
  status text not null default 'published' check (status in ('draft', 'published')),
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Technology Categories
create table if not exists public.technology_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_technology_categories_order
  on public.technology_categories (display_order, is_published);

-- Technologies
create table if not exists public.technologies (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.technology_categories(id) on delete cascade,
  slug text not null unique,
  name text not null,
  icon_key text not null default 'code',
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_technologies_category_order
  on public.technologies (category_id, display_order, is_published);

-- Experiences
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  company text not null,
  role text not null,
  start_date text not null,
  end_date text,
  is_current boolean not null default false,
  location text,
  summary text,
  contributions text[] not null default '{}',
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_experiences_order
  on public.experiences (display_order, is_published);

-- Education
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  degree text not null,
  college text not null,
  university text not null,
  city text not null,
  graduation_date text not null,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_education_order
  on public.education (display_order, is_published);

-- Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_summary text not null,
  experience_id uuid not null references public.experiences(id) on delete restrict,
  user_need text not null,
  contribution text not null,
  engineering_decisions text[] not null default '{}',
  outcomes text[] not null default '{}',
  is_featured boolean not null default false,
  featured_order integer,
  display_order integer not null default 0,
  live_url text,
  repo_url text,
  status text not null default 'published' check (status in ('draft', 'published')),
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_experience
  on public.projects (experience_id);
create index if not exists idx_projects_featured_order
  on public.projects (is_featured, featured_order, display_order);

-- Project Technologies (join table)
create table if not exists public.project_technologies (
  project_id uuid not null references public.projects(id) on delete cascade,
  technology_id uuid not null references public.technologies(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (project_id, technology_id)
);

-- Project Media
create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  alt_text text not null,
  caption text,
  display_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_project_media_project
  on public.project_media (project_id, display_order);

-- Social Links
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  platform text not null,
  label text not null,
  url text not null,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Resume Files
create table if not exists public.resume_files (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null unique,
  public_url text not null,
  file_size integer not null,
  mime_type text not null,
  is_active boolean not null default false,
  uploaded_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Website Settings (singleton id = 1)
create table if not exists public.website_settings (
  id integer primary key default 1 check (id = 1),
  site_title text not null,
  active_resume_id uuid references public.resume_files(id) on delete set null,
  section_visibility jsonb not null,
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- SEO Settings (singleton id = 1)
create table if not exists public.seo_settings (
  id integer primary key default 1 check (id = 1),
  meta_title text not null,
  meta_description text not null,
  og_image_url text,
  canonical_url text,
  keywords text[] not null default '{}',
  published_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Contact Messages (private, owner-only)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  ip_hash text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_contact_messages_created
  on public.contact_messages (created_at desc, status);

-- Persistent Contact Rate Limits (server-only)
create table if not exists public.contact_rate_limits (
  identifier_hash text primary key,
  window_start timestamptz not null default timezone('utc', now()),
  request_count integer not null default 1,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Attach updated_at triggers
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'hero_content',
    'about_content',
    'technology_categories',
    'technologies',
    'experiences',
    'education',
    'projects',
    'project_media',
    'social_links',
    'resume_files',
    'website_settings',
    'seo_settings',
    'contact_messages',
    'contact_rate_limits'
  ]
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      tbl,
      tbl
    );
  end loop;
end $$;

-- Enable Row Level Security on every table (deny-by-default)
alter table public.profiles enable row level security;
alter table public.hero_content enable row level security;
alter table public.about_content enable row level security;
alter table public.technology_categories enable row level security;
alter table public.technologies enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.projects enable row level security;
alter table public.project_technologies enable row level security;
alter table public.project_media enable row level security;
alter table public.social_links enable row level security;
alter table public.resume_files enable row level security;
alter table public.website_settings enable row level security;
alter table public.seo_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.contact_rate_limits enable row level security;

-- Public read policies (published content only)
create policy "Public read published profile"
  on public.profiles for select
  to anon, authenticated
  using (published_snapshot is not null or status = 'published');

create policy "Public read published hero"
  on public.hero_content for select
  to anon, authenticated
  using (published_snapshot is not null or status = 'published');

create policy "Public read published about"
  on public.about_content for select
  to anon, authenticated
  using (published_snapshot is not null or status = 'published');

create policy "Public read published technology categories"
  on public.technology_categories for select
  to anon, authenticated
  using (is_published = true);

create policy "Public read published technologies"
  on public.technologies for select
  to anon, authenticated
  using (is_published = true);

create policy "Public read published experiences"
  on public.experiences for select
  to anon, authenticated
  using (is_published = true);

create policy "Public read published education"
  on public.education for select
  to anon, authenticated
  using (is_published = true);

create policy "Public read published projects"
  on public.projects for select
  to anon, authenticated
  using (published_snapshot is not null or status = 'published');

create policy "Public read published project technologies"
  on public.project_technologies for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id
        and (p.published_snapshot is not null or p.status = 'published')
    )
  );

create policy "Public read published project media"
  on public.project_media for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id
        and (p.published_snapshot is not null or p.status = 'published')
    )
  );

create policy "Public read published social links"
  on public.social_links for select
  to anon, authenticated
  using (is_published = true);

create policy "Public read active resume"
  on public.resume_files for select
  to anon, authenticated
  using (is_active = true);

create policy "Public read website settings"
  on public.website_settings for select
  to anon, authenticated
  using (true);

create policy "Public read seo settings"
  on public.seo_settings for select
  to anon, authenticated
  using (true);

-- Owner-only full access policies
create policy "Owner manage profiles"
  on public.profiles for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage hero"
  on public.hero_content for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage about"
  on public.about_content for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage technology categories"
  on public.technology_categories for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage technologies"
  on public.technologies for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage experiences"
  on public.experiences for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage education"
  on public.education for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage projects"
  on public.projects for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage project technologies"
  on public.project_technologies for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage project media"
  on public.project_media for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage social links"
  on public.social_links for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage resume files"
  on public.resume_files for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage website settings"
  on public.website_settings for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage seo settings"
  on public.seo_settings for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

create policy "Owner manage contact messages"
  on public.contact_messages for all to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- Storage Buckets for persistent media and resumes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'portfolio-media',
    'portfolio-media',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'portfolio-resumes',
    'portfolio-resumes',
    true,
    10485760,
    array['application/pdf']
  )
on conflict (id) do nothing;

create policy "Public read portfolio media"
  on storage.objects for select
  to public
  using (bucket_id in ('portfolio-media', 'portfolio-resumes'));

create policy "Owner upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('portfolio-media', 'portfolio-resumes')
    and public.is_portfolio_owner()
  );

create policy "Owner update portfolio media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('portfolio-media', 'portfolio-resumes')
    and public.is_portfolio_owner()
  );

create policy "Owner delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('portfolio-media', 'portfolio-resumes')
    and public.is_portfolio_owner()
  );

-- Explicit schema & table grants (RLS enforces row-level access)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on
  public.profiles,
  public.hero_content,
  public.about_content,
  public.technology_categories,
  public.technologies,
  public.experiences,
  public.education,
  public.projects,
  public.project_technologies,
  public.project_media,
  public.social_links,
  public.resume_files,
  public.website_settings,
  public.seo_settings
  to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
