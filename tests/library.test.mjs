import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
import {initial} from '../lib/initial.ts'
import {videoId,validate} from '../lib/models.ts'

test('original course URLs and lessons remain consistent',()=>{
 assert.equal(initial.length,8)
 assert.equal(new Set(initial.map(e=>e.id)).size,initial.length)
 assert.equal(initial.flatMap(e=>e.lessons).length,14)
 for(const e of initial){
  assert.equal(validate(e),'')
  assert.equal(new Set(e.lessons.map(l=>l.id)).size,e.lessons.length)
 }
 assert.equal(videoId(initial[0].lessons[0].link),'LzMnsfqjzkA')
 assert.equal(videoId('https://example.org/watch?v=LzMnsfqjzkA'),'')
})

test('Postgres library permissions, upload visibility and concurrent edits',async t=>{
 const db=new PGlite()
 t.after(()=>db.close())
 const owner='11111111-2222-4333-8444-555555555555'
 const file='11111111-1111-4111-a111-111111111111'
 const get=async(sql,values=[])=> (await db.query(sql,values)).rows
 const rejected=code=>e=>e.code===code
 await db.exec(`create schema auth; create schema storage;
 create role anon; create role authenticated;
 create table auth.users(id uuid primary key, email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(bucket_id text,name text,metadata jsonb);
 alter table storage.objects enable row level security;
 grant usage on schema storage to anon,authenticated;
 grant select,insert on storage.objects to anon,authenticated;`)
 const load=path=>db.exec(readFileSync(new URL('../supabase/'+path,import.meta.url),'utf8'))
 await load('migrations/20261229000100_layerbook.sql')
 await load('seed.sql')
 await db.exec(`insert into auth.users values ('${owner}',now());insert into layerbook_private.owners values ('${owner}');set role anon;`)
 const list=(admin=false)=>get('select layerbook_read(null,$1) as card',[admin])
 const read=(id,admin=false)=>get('select layerbook_read($1,$2) as item',[id,admin])
 const save=async e=>(await get('select layerbook_save($1::jsonb) as result',[JSON.stringify(e)]))[0].result
 const upload=()=>get("insert into storage.objects values ('layerbook',$1,$2)",[file,{size:5,mimetype:'text/plain'}])
 const media=()=>get("select name from storage.objects")
 const cards=await list()
 assert.equal(cards.length,initial.length)
 assert.ok(cards.every(({card})=>!('lessons' in card)))
 for(const entry of initial)assert.deepEqual((await read(entry.id))[0].item,entry)
 await assert.rejects(list(true),rejected('42501'))
 await assert.rejects(get('select * from layerbook_private.entries'),rejected('42501'))
 await assert.rejects(upload(),rejected('42501'))
 await db.exec("reset role;set role authenticated;set test.uid='33333333-2222-4333-8444-555555555555';")
 await assert.rejects(save(initial[0]),rejected('42501'))
 await assert.rejects(upload(),rejected('42501'))
 await db.exec(`set test.uid='${owner}';`)
 const doc={...initial[0],status:'draft',lessons:[{...initial[0].lessons[0],files:[{id:file,size:5,type:'text/plain',name:'private.txt'}]}]}
 await assert.rejects(save(doc),rejected('22023'))
 await upload()
 assert.equal((await media()).length,1)
 const draft=await save(doc)
 await assert.rejects(save(doc),rejected('40001'))
 assert.equal((await read(doc.id,true))[0].item.status,'draft')
 await db.exec('reset role;reset test.uid;set role anon;')
 assert.equal((await list()).length,7)
 assert.deepEqual(await read(doc.id),[])
 assert.deepEqual(await media(),[])
 for(const status of ['coming','published','archived']){
  await db.exec(`reset role;set role authenticated;set test.uid='${owner}';`)
  Object.assign(draft,await save({...draft,status}))
  await db.exec('reset role;reset test.uid;set role anon;')
  assert.equal((await read(doc.id)).length,status==='published'?1:0)
  assert.equal((await list()).length,status==='archived'?7:8)
  assert.equal((await media()).length,status==='published'?1:0)
 }
 await db.exec('reset role;')
 await load('seed.sql')
 assert.equal((await read(doc.id)).length,0)
})
