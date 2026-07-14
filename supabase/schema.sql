-- Schéma LOCMECA Services
-- À exécuter dans l'éditeur SQL du projet Supabase (Dashboard > SQL Editor).
--
-- Toutes les tables ont RLS activé SANS policy pour anon/authenticated :
-- aucune donnée n'est lisible ou modifiable directement depuis le navigateur.
-- Toute lecture/écriture passe par les routes API Next.js, qui utilisent la
-- clé service_role (contourne RLS) côté serveur uniquement.

-- ---------------------------------------------------------------------------
-- Table demandes
-- ---------------------------------------------------------------------------
create table if not exists public.demandes (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  prenom text not null,
  type_piece text not null,
  numero_piece text not null,
  telephone text not null,
  village text not null,
  type_terrain text not null check (type_terrain in ('champ', 'camp', 'route')),
  type_service text not null check (type_service in ('simple', 'main_oeuvre')),
  photo_piece_path text,
  date_creation timestamptz not null default now()
);

create index if not exists demandes_date_creation_idx on public.demandes (date_creation desc);
create index if not exists demandes_village_idx on public.demandes (village);
create index if not exists demandes_type_terrain_idx on public.demandes (type_terrain);

alter table public.demandes enable row level security;

-- ---------------------------------------------------------------------------
-- Table notifications (journal des SMS envoyés au gérant)
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid references public.demandes (id) on delete set null,
  destinataire text,
  message text not null,
  canal text not null default 'SMS',
  statut text not null check (statut in ('envoye', 'echec', 'non_configure')),
  date_envoi timestamptz not null default now()
);

create index if not exists notifications_date_envoi_idx on public.notifications (date_envoi desc);

alter table public.notifications enable row level security;

-- ---------------------------------------------------------------------------
-- Table config_gerant (une seule ligne — numéro/email de notification)
-- ---------------------------------------------------------------------------
create table if not exists public.config_gerant (
  id boolean primary key default true,
  telephone text,
  email text,
  updated_at timestamptz not null default now(),
  constraint config_gerant_singleton check (id)
);

alter table public.config_gerant enable row level security;

insert into public.config_gerant (id) values (true) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Stockage privé des photos de pièce d'identité
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('pieces-identite', 'pieces-identite', false)
on conflict (id) do nothing;

-- Aucune policy de storage pour anon/authenticated : seul le service_role
-- (utilisé côté serveur) peut lire ou écrire dans ce bucket. Les photos sont
-- servies au tableau de bord via des URLs signées à durée de vie courte,
-- générées à la demande par la route API du gérant.
