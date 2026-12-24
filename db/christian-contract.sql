begin;
create table if not exists pf_studios.vertragsentwurf (
 staff_id uuid primary key references pf_studios.zugang(staff_id) on delete cascade,
 dokument bytea not null
);
revoke all on pf_studios.vertragsentwurf from public, anon, authenticated;
alter table pf_studios.vertragsentwurf enable row level security;
create or replace function public.studio_vertragsentwurf(p_token text)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('docx',encode(v.dokument,'base64'))
 from pf_studios.vertragsentwurf v
 join pf_studios.sitzung s on v.staff_id=s.staff_id
 join public.staff a on a.id=v.staff_id
 where s.token=extensions.digest(p_token,'sha256') and s.bis>now()
 and a.id='df291e24-d1b4-415d-9029-e6f16790b550'
 and a.tenant_id='ab59bd61-1fac-4026-b9d4-d8e5785562e5'
 and a.is_active and a.deleted_at is null
$$;
revoke all on function public.studio_vertragsentwurf(text) from public,authenticated;
grant execute on function public.studio_vertragsentwurf(text) to anon;
notify pgrst,'reload schema';
commit;
