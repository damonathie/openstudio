-- Une ligne par vraie vidéo demandée. Le fichier est dans le stockage d’objets, à l’adresse file_key.
create table videos (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  -- Numéro envoyé par le navigateur : la même demande reçue deux fois ne crée qu’une vidéo.
  request_id uuid not null,
  -- queued : pas encore commencée ; running : chez le fournisseur ; ready : fichier enregistré ; failed : voir error.
  status text not null default 'queued' check (status in ('queued', 'running', 'ready', 'failed')),
  error text,
  -- Les choix du formulaire, sans les images de départ.
  settings jsonb not null,
  favorite boolean not null default false,
  -- Tâche Trigger.dev, puis référence de la génération chez le fournisseur : elle redonne un lien frais au besoin.
  run_id text,
  operation jsonb,
  file_key text,
  file_size bigint,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  -- Une vidéo supprimée garde sa ligne : elle compte encore dans la limite sur 24 heures.
  deleted_at timestamptz,
  unique (user_id, request_id),
  check (status <> 'ready' or file_key is not null)
);

create index videos_by_user on videos (user_id, created_at desc);
