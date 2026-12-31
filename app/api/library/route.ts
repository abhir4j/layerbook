import {z} from 'zod'
import {kinds,levels,statuses,covers,types,validate,toCard,type Entry} from '../../../lib/models'
import {bucket,connected,endpoint,publicKey} from '../../../lib/config'
import {reader,session} from '../../../lib/db'
import {sourceURL} from '../../../lib/source'

export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Vary':'Cookie'}
const json=(value:unknown,status=200)=>Response.json(value,{status,headers})
const fail=(error:string,status=400)=>json({error},status)
const key=z.string().regex(/^[a-z0-9-]{1,70}$/)
const attachment=z.object({id:key,name:z.string().max(180),type:z.string().max(140),size:z.number().positive()})
const lesson=z.object({
 id:key,title:z.string().trim().max(160),body:z.string().max(60000),
 link:z.union([z.literal(''),z.string().url().max(1500).startsWith('https://')]),
 files:z.array(attachment).max(8)
})
const schema=z.object({
 id:key,title:z.string().trim().min(1).max(110),summary:z.string().trim().min(1).max(450),
 kind:z.enum(kinds),topic:z.string().trim().min(1).max(50),level:z.enum(levels),minutes:z.number().int().min(1).max(9999),
 cover:z.enum(covers),custom:attachment.nullable(),lessons:z.array(lesson).min(1).max(40),status:z.enum(statuses),
 updated:z.number().int().min(0),featured:z.boolean()
})

const unavailable=()=>fail('The library is temporarily unavailable. Please try again.',503)
// Only the three existing public card images. Keep the original authorization
// and redirect for all other files, including downloads and Studio uploads.
const catalogCovers=new Set([
 '9a716985-1ba2-42e5-9d77-74f19f172f6f',
 '0c76c917-15af-4944-83e4-eedec2d48c4c',
 '384deedc-2af4-45ea-82ce-a404c18679e1'
])
async function deliver(r:Request,file:string,location:string){
 const redirect=new Response(null,{status:307,headers:{...headers,Location:location}})
 if(!catalogCovers.has(file)||new URL(r.url).searchParams.has('download'))return redirect
 try{
  const image=await fetch(location,{cache:'no-store',signal:AbortSignal.timeout(8000)})
  const type=image.headers.get('content-type')?.split(';')[0]||''
  if(image.ok&&/^image\/(jpeg|webp|png)$/i.test(type))
   return new Response(image.body,{headers:{...headers,'Content-Type':type,'Cache-Control':'private, max-age=3600'}})
 }catch{}
 return redirect
}
async function original(r:Request,id:string|null,file:string|null){
 if(endpoint||publicKey)return unavailable()
 const source=sourceURL()
 if(!source){
  // A fresh clone has a read-only sample catalog. Never mask live database failures with samples.
  if(process.env.VERCEL)return unavailable()
  const {initial}=await import('../../../lib/initial')
  if(file)return fail('File unavailable',404)
  const found=id?initial.find(e=>e.id===id):null
  return id?(found?json(found):fail('Item unavailable',404)):json(initial.map(toCard))
 }
 const url=new URL('/api/library',source)
 if(file){url.searchParams.set('file',file);return deliver(r,file,url.href)}
 if(id)url.searchParams.set('id',id)
 const result=await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9500)})
 if(result.status===404)return fail('Item unavailable',404)
 if(!result.ok)return unavailable()
 const value=await result.json()
 if(id){
  if(value?.status!=='published'||value.id!==id)return fail('Item unavailable',404)
  return json(value)
 }
 if(!Array.isArray(value))return unavailable()
 return json(value.filter(c=>['published','coming'].includes(c.status)).map(c=>({...c,lessons:undefined})))
}

export async function GET(r:Request){
 try{
  const q=new URL(r.url).searchParams,manage=q.has('manage'),id=q.get('id'),file=q.get('file')
  if((id!==null&&!key.safeParse(id).success)||(file!==null&&!key.safeParse(file).success))return fail('Invalid ID')
  if(!connected)return manage?fail('Owner sign-in required',403):original(r,id,file).catch(unavailable)
  const db=manage||file?await session():reader()
  if(file){
   const {data,error}=await db.storage.from(bucket).createSignedUrl(file,120,{download:q.has('download')})
   if(error||!data?.signedUrl)return fail('File unavailable',404)
   return deliver(r,file,data.signedUrl)
  }
  const {data,error}=await db.rpc('layerbook_read',{p_id:id,p_manage:manage})
  if(error)return error.code==='42501'?fail('Owner sign-in required',403):unavailable()
  if(id)return data?.[0]?json(data[0]):fail('This item is unavailable.',404)
  return json(data||[])
 }catch{return unavailable()}
}

export async function POST(r:Request){
 const origin=r.headers.get('origin')
 if(!connected||r.headers.get('x-layerbook')!=='studio'||r.headers.get('sec-fetch-site')==='cross-site'||(origin&&new URL(r.url).origin!==origin))return fail('Owner sign-in required',403)
 try{
  const db=await session()
  const {data:owner,error:authError}=await db.rpc('layerbook_is_owner')
  if(authError||owner!==true)return fail('Sign in with your owner account.',403)
  if(Number(r.headers.get('content-length'))>450000)return fail('Split this entry into smaller parts.',413)
  const result=schema.safeParse(await r.json().catch(()=>null))
  if(!result.success)return fail('Check the text lengths, links and lesson details.')
  const entry:Entry=result.data
  const issue=validate(entry)
  if(issue)return fail(issue)
  if(entry.custom&&!entry.custom.type.startsWith('image/'))return fail('The cover must be an image.')
  if(new Set(entry.lessons.map(l=>l.id)).size!==entry.lessons.length)return fail('Duplicate lesson')
  for(const a of [...entry.lessons.flatMap(l=>l.files),...(entry.custom?[entry.custom]:[])]){
   if(!Object.values(types).includes(a.type)||!z.string().uuid().safeParse(a.id).success)return fail('Invalid attachment.')
  }
  if(new TextEncoder().encode(JSON.stringify(entry)).length>420000)return fail('Split this entry into smaller parts.',413)
  const {data,error}=await db.rpc('layerbook_save',{p_document:entry})
  if(error){
   if(error.code==='40001')return fail('A newer version exists. Reload the studio before editing.',409)
   if(error.code==='42501')return fail('Owner sign-in required',403)
   if(error.code==='22023')return fail('Check your attachments and lesson details before saving.')
   return unavailable()
  }
  return json(data)
 }catch{return unavailable()}
}
