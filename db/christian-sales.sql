-- Apply on the existing Christian Leads database before publishing the page.
begin;
alter table pf_studios.wahl add column if not exists vertrieb jsonb not null default '{}';
create or replace function public.studio_sales(p_token text, p_id uuid default null,
 p_revision uuid default null, p_daten jsonb default null, p_phase text default '',
 p_notiz text default '', p_monat integer default null, p_frist date default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_person constant uuid:='df291e24-d1b4-415d-9029-e6f16790b550';
 result jsonb;
 alt pf_studios.wahl%rowtype;
 verlauf jsonb;
 neu jsonb;
begin
 if not exists(select from pf_studios.sitzung s join public.staff a on a.id=s.staff_id
   where s.token=extensions.digest(p_token,'sha256') and s.bis>now() and s.staff_id=v_person
   and a.tenant_id='ab59bd61-1fac-4026-b9d4-d8e5785562e5' and a.is_active and a.deleted_at is null)
 then return null; end if;
 if p_id is null then
   return jsonb_build_object('ok',true,'sales',coalesce((select jsonb_object_agg(w.studio::text,w.vertrieb)
    from pf_studios.wahl w join pf_studios.liste l on l.id=w.studio and l.person=w.staff_id
    where w.staff_id=v_person),'{}'::jsonb));
 end if;
 if p_phase is null or p_phase not in ('','contact','interest','booked','demo','offer','decision','won','lost','later')
   or p_notiz is null or length(p_notiz)>1200 or p_monat not between 0 and 999999
   or p_frist not between date '1900-01-01' and date '9999-12-31'
 then return jsonb_build_object('invalid',true); end if;
 select * into alt from pf_studios.wahl where staff_id=v_person and studio=p_id for update;
 result:=public.studio_gespraech(p_token,p_id,p_daten,p_revision);
 if result->>'ok' is distinct from 'true' then return result; end if;
 verlauf:=coalesce(alt.vertrieb->'log','[]'::jsonb);
 if alt.vertrieb='{}'::jsonb and alt.gespraech<>'{}'::jsonb then
   verlauf:=jsonb_build_array(jsonb_build_object('data',alt.gespraech));
 end if;
 neu:=jsonb_build_object('phase',p_phase,'monthly',p_monat,'deadline',p_frist);
 verlauf:=verlauf||jsonb_build_array(neu||jsonb_build_object('at',now(),'note',p_notiz,'data',p_daten));
 neu:=neu||jsonb_build_object('log',verlauf);
 update pf_studios.wahl set vertrieb=neu where staff_id=v_person and studio=p_id;
 return result||jsonb_build_object('sales',neu);
end $$;
revoke all on function public.studio_sales(text,uuid,uuid,jsonb,text,text,integer,date) from public,authenticated;
grant execute on function public.studio_sales(text,uuid,uuid,jsonb,text,text,integer,date) to anon;
notify pgrst,'reload schema';
commit;
