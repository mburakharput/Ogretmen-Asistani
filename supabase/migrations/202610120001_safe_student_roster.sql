-- Preserves student IDs and every related row. Uses existing account_preferences.
-- Run only after checking the live students RLS and save_account_preference setup.
begin;
create or replace function public.sync_student_roster_safe(
 p_class_id text,p_year text,p_expected_students jsonb,p_source jsonb,p_plan jsonb,
 p_inactive_ids jsonb,p_state_revision integer
) returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 owner_id uuid:=auth.uid(); key_name text; actual jsonb; old_state jsonb;
 actual_revision integer; actual_year text; item jsonb; current_student public.students%rowtype;
 target_id public.students.id%type; active_ids text[]:='{}'; inactive_ids text[]:='{}';
 prior_ids text[]:='{}'; added integer:=0; updated integer:=0; archived integer:=0;
 reactivated integer:=0; skipped integer:=0; touched integer; saved record;
begin
 if owner_id is null then raise exception 'Authentication required'; end if;
 if p_class_id is null or p_year is null or p_state_revision is null
 or p_expected_students is null or p_source is null or p_plan is null or p_inactive_ids is null
 or jsonb_typeof(p_expected_students)<>'array'
 or p_class_id not in ('5-a','5-b','5-c','5-d') or p_year !~ '^\d{4}[–-]\d{4}$'
 or jsonb_typeof(p_source)<>'array' or jsonb_array_length(p_source) not between 1 and 300
 or jsonb_typeof(p_plan)<>'array' or jsonb_array_length(p_plan)<>jsonb_array_length(p_source)
 or jsonb_typeof(p_inactive_ids)<>'array' or p_state_revision<0 then raise exception 'Invalid roster'; end if;
 select coalesce(payload->>'academicYear','2026–2027') into actual_year
 from public.account_preferences where user_id=owner_id and key='profile';
 if regexp_replace(coalesce(actual_year,'2026–2027'),'\D','','g')<>regexp_replace(p_year,'\D','','g') then raise exception 'Year changed'; end if;
 key_name:='student-roster-state-v1:'||regexp_replace(p_year,'\D','','g')||':'||p_class_id;
 -- Serialize this operation; row locks also protect against ordinary updates.
 perform pg_advisory_xact_lock(hashtext('student-roster:'||p_class_id));
 perform 1 from public.students where class_id=p_class_id for update;
 select coalesce(jsonb_agg(jsonb_build_object('id',id::text,'student_no',student_no::text,
 'first_name',first_name,'last_name',last_name) order by id::text collate "C"),'[]'::jsonb)
 into actual from public.students where class_id=p_class_id;
 if actual is distinct from p_expected_students then raise exception 'Roster changed'; end if;
 select payload,revision into old_state,actual_revision from public.account_preferences
 where user_id=owner_id and key=key_name for update;
 if coalesce(actual_revision,0)<>p_state_revision then raise exception 'State changed'; end if;
 if old_state is not null and (old_state->>'version'<>'1' or jsonb_typeof(old_state->'inactiveIds')<>'array') then raise exception 'Invalid state'; end if;
 select coalesce(array_agg(value),'{}') into prior_ids from jsonb_array_elements_text(coalesce(old_state->'inactiveIds','[]'));
 if exists(select 1 from jsonb_array_elements(p_source) s where s->>'no' !~ '^[1-9]\d{0,9}$'
 or length(s->>'name') not between 3 and 160) or
 (select count(distinct s->>'no') from jsonb_array_elements(p_source) s)<>jsonb_array_length(p_source)
 then raise exception 'Invalid source'; end if;
 if (select count(distinct a->>'no') from jsonb_array_elements(p_plan) a)<>jsonb_array_length(p_plan)
 or exists(select 1 from jsonb_array_elements(p_plan) a where a->>'kind' is null or a->>'kind' not in ('keep','skip','insert','update')
 or a->>'no' is null or a->>'name' is null
 or (a->>'kind'<>'skip' and (a->>'first_name' is null or a->>'last_name' is null
 or length(trim(a->>'first_name')) not between 1 and 100 or length(trim(a->>'last_name')) not between 1 and 100))
 or not exists(select 1 from jsonb_array_elements(p_source) s where s->>'no'=a->>'no' and s->>'name'=a->>'name'))
 or (select count(a->>'id') from jsonb_array_elements(p_plan) a)<>(select count(distinct a->>'id') from jsonb_array_elements(p_plan) a)
 then raise exception 'Invalid plan'; end if;
 for item in select value from jsonb_array_elements(p_plan) loop
  target_id:=null;
  if item->>'kind'='skip' then skipped:=skipped+1; continue; end if;
  if item->>'kind'='insert' then
   if item->>'id' is not null or exists(select 1 from public.students where class_id=p_class_id and student_no::text=item->>'no') then raise exception 'Number occupied'; end if;
   insert into public.students(class_id,student_no,first_name,last_name,bep,inclusion)
   values(p_class_id,(item->>'no')::bigint,item->>'first_name',item->>'last_name',false,false)
   returning id into target_id; added:=added+1;
  else
   select * into current_student from public.students where class_id=p_class_id and id::text=item->>'id';
   if not found then raise exception 'Identity changed'; end if;
   target_id:=current_student.id;
   if item->>'kind'='keep' then
    if current_student.student_no::text<>item->>'no' or current_student.first_name<>item->>'first_name' or current_student.last_name<>item->>'last_name' then raise exception 'Identity changed'; end if;
   else
    if exists(select 1 from public.students where class_id=p_class_id and student_no::text=item->>'no' and id<>target_id) then raise exception 'Number occupied'; end if;
    update public.students set student_no=(item->>'no')::bigint,first_name=item->>'first_name',last_name=item->>'last_name'
    where class_id=p_class_id and id=target_id;
    get diagnostics touched=row_count;if touched<>1 then raise exception 'Update denied'; end if;
    updated:=updated+1;
   end if;
  end if;
  active_ids:=array_append(active_ids,target_id::text);
 end loop;
 if exists(select 1 from jsonb_array_elements_text(p_inactive_ids) i
 where i=any(active_ids) or not exists(select 1 from public.students where class_id=p_class_id and id::text=i)
 or exists(select 1 from public.students s join jsonb_array_elements(p_source) src on s.student_no::text=src->>'no' where s.class_id=p_class_id and s.id::text=i)) then raise exception 'Invalid archive selection'; end if;
 select coalesce(array_agg(distinct id order by id),'{}') into inactive_ids from (
 select unnest(prior_ids) id union select jsonb_array_elements_text(p_inactive_ids)) selected where not(id=any(active_ids));
 select count(*) into archived from unnest(inactive_ids) i where not(i=any(prior_ids));
 select count(*) into reactivated from unnest(prior_ids) i where i=any(active_ids);
 select * into saved from public.save_account_preference(key_name,p_state_revision,
 jsonb_build_object('version',1,'inactiveIds',to_jsonb(inactive_ids)));
 if not found then raise exception 'State conflict'; end if;
 return jsonb_build_object('applied',added+updated,'added',added,'updated',updated,'archived',archived,'reactivated',reactivated,'removed',0,'skipped',skipped);
end;
$$;
revoke all on function public.sync_student_roster_safe(text,text,jsonb,jsonb,jsonb,jsonb,integer) from public,anon;
grant execute on function public.sync_student_roster_safe(text,text,jsonb,jsonb,jsonb,jsonb,integer) to authenticated;
commit;
