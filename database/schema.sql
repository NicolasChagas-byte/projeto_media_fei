create table materias (
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    id text not null,
    nome text not null,
    semestre text not null,
    dados jsonb not null,
    criada_em timestamptz not null default now(),
    primary key (user_id, id)
);

create table notas (
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    materia_id text not null,
    notas jsonb not null default '{}',
    primary key (user_id, materia_id)
);

alter table materias enable row level security;
alter table notas enable row level security;

create policy "materias do dono" on materias for all to authenticated
    using (user_id = (select auth.uid()))
    with check (user_id, = (select auth.uid()));

create policy "notas do dono" on notas for all to authenticated
    using (user_id = (select auth.uid()))
    with check (user_id, = (select auth.uid()));

grant select, insert, update, delete on materias, notas to authenticated;