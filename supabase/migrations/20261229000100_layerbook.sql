-- A single independent project can host this library. Only the functions below expose documents.
create schema if not exists layerbook_private;
revoke all on schema layerbook_private from public, anon, authenticated;

create table layerbook_private.owners (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table layerbook_private.entries (
  id text primary key check (id ~ '^[a-z0-9-]{1,70}$'),
  document jsonb not null,
  check (document ?& array['id','updated','lessons','status','title']),
  check (id = document->>'id'),
  check (document->>'status' in ('draft','archived','coming','published')),
  check (jsonb_typeof(document->'lessons') = 'array')
);
alter table layerbook_private.owners enable row level security;
alter table layerbook_private.entries enable row level security;
revoke all on layerbook_private.entries, layerbook_private.owners from public, anon, authenticated;

create function public.layerbook_is_owner()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from layerbook_private.owners o
    join auth.users u on u.id=o.user_id
    where o.user_id=(select auth.uid()) and u.email_confirmed_at is not null
  );
$$;

-- A list response never includes a lesson body. A teaser discloses only the card.
create function public.layerbook_read(p_id text default null, p_manage boolean default false)
returns setof jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if p_manage and not public.layerbook_is_owner() then
    raise exception 'Owner required' using errcode='42501';
  end if;
  return query
  select case when p_id is null
    then (e.document - 'lessons') || jsonb_build_object('count',jsonb_array_length(e.document->'lessons'))
    else e.document end
  from layerbook_private.entries e
  where (p_id is null or e.id=p_id)
    and (p_manage or e.document->>'status'='published'
       or (p_id is null and e.document->>'status'='coming'))
  order by (e.document->>'updated')::bigint desc,e.id;
end;
$$;

create function public.layerbook_save(p_document jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  expected bigint;
  result jsonb;
  asset jsonb;
begin
  if not public.layerbook_is_owner() then
    raise exception 'Owner required' using errcode='42501';
  end if;
  if p_document is null or not (p_document ?& array['id','updated','lessons','title','status'])
     or jsonb_array_length(p_document->'lessons') not between 1 and 40
     or octet_length(p_document::text)>450000 then
    raise exception 'Invalid document' using errcode='22023';
  end if;
  for asset in
    select p_document->'custom' where jsonb_typeof(p_document->'custom')='object'
    union all
    select a from jsonb_array_elements(p_document->'lessons') l
       cross join lateral jsonb_array_elements(l->'files') a
  loop
    if not exists (
      select 1 from storage.objects s where s.bucket_id='layerbook'
      and s.name=asset->>'id' and (s.metadata->>'size')::bigint=(asset->>'size')::bigint
      and s.metadata->>'mimetype'=asset->>'type'
    ) then raise exception 'Invalid attachment' using errcode='22023'; end if;
  end loop;
  expected:=(p_document->>'updated')::bigint;
  result:=jsonb_set(p_document,'{updated}',to_jsonb(greatest(expected+1,(extract(epoch from clock_timestamp())*1000)::bigint)));
  if expected=0 then
    insert into layerbook_private.entries(id,document) values(result->>'id',result)
    on conflict do nothing;
  else
    update layerbook_private.entries set document=result
    where id=result->>'id' and (document->>'updated')::bigint=expected;
  end if;
  if not found then raise exception 'Version conflict' using errcode='40001'; end if;
  return result;
end;
$$;

create function public.layerbook_file_visible(object_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from layerbook_private.entries e
    where (e.document->>'status' in ('published','coming') and e.document->'custom'->>'id'=object_name)
      or (e.document->>'status'='published' and e.document->'lessons'
          @> jsonb_build_array(jsonb_build_object('files',jsonb_build_array(jsonb_build_object('id',object_name)))))
  );
$$;

revoke all on function public.layerbook_is_owner(),public.layerbook_read(text,boolean),
 public.layerbook_save(jsonb),public.layerbook_file_visible(text) from public, anon, authenticated;
grant execute on function public.layerbook_is_owner(),public.layerbook_read(text,boolean),
 public.layerbook_file_visible(text) to anon, authenticated;
grant execute on function public.layerbook_save(jsonb) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('layerbook','layerbook',false,41943040,array[
 'image/jpeg','image/png','image/webp','audio/mpeg','audio/wav','video/mp4','video/webm',
 'application/pdf','application/zip','text/plain','text/markdown','text/csv','application/json',
 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]);
create policy layerbook_read_files on storage.objects for select to anon, authenticated
 using (bucket_id='layerbook' and ((select public.layerbook_is_owner()) or public.layerbook_file_visible(name)));
create policy layerbook_upload on storage.objects for insert to authenticated
 with check (bucket_id='layerbook' and (select public.layerbook_is_owner())
 and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
