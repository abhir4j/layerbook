'use client'
import {useState,useEffect,useRef} from 'react'
import {Plus,Upload,X,Eye,Trash2,ChevronDown,ChevronUp,PenLine,Search,LogOut,File,Star} from 'lucide-react'
import {client} from '../lib/browser'
import {bucket} from '../lib/config'
import {api,Brand,Cover,LessonContent,Modal,typeIcon} from './Library'
import {type Entry,type Lesson,type Card,type Asset,types,levels,kinds,covers,maxFileSize,validate} from '../lib/models'

const unit=():Lesson=>({id:crypto.randomUUID(),title:'',body:'',link:'',files:[]})
const blank=():Entry=>({id:crypto.randomUUID(),title:'',summary:'',kind:'Course',topic:'',level:'Beginner',minutes:15,cover:'computer',custom:null,lessons:[unit()],status:'draft',updated:0,featured:false})
const labels={draft:'Draft',published:'Published',coming:'Coming soon',archived:'Archived'}
const fail=(e:unknown)=>e instanceof Error?e.message:'Please try again.'
const formats=Object.keys(types).map(s=>'.'+s).join(',')
export default function Studio({signOut}:{signOut:()=>Promise<void>}){
 const [data,list]=useState<Card[]>([]),[entry,set]=useState<Entry|null>(null),[notice,notify]=useState(''),[working,work]=useState('Loading…')
 const [preview,show]=useState(false),[dirty,change]=useState(false),[idx,pick]=useState(0)
 const [query,search]=useState(''),[filter,status]=useState('all')
 const warning=useRef<HTMLDivElement>(null)
 async function refresh(){
  try{list(await api<Card[]>('?manage=1'))}catch(e){notify(fail(e))}finally{work('')}
 }
 useEffect(()=>{refresh()},[])
 useEffect(()=>{
  const unload=(e:BeforeUnloadEvent)=>{if(dirty||working==='Uploading…'){e.preventDefault();e.returnValue=true}}
  window.addEventListener('beforeunload',unload)
  return ()=>window.removeEventListener('beforeunload',unload)
 },[dirty,working])
 async function open(id?:string){
  notify('');work('Opening…')
  try{set(id?await api<Entry>('?manage=1&id='+id):blank());pick(0);change(false);window.scrollTo(0,0)}
  catch(e){notify(fail(e))}finally{work('')}
 }
 const active=entry?.lessons[idx]
 function update(diff:Partial<Entry>){if(!entry)return;notify('');change(true);set({...entry,...diff})}
 function edit(diff:Partial<Lesson>){if(entry)update({lessons:entry.lessons.map((l,i)=>i===idx?{...l,...diff}:l)})}
 function move(by:number){
  if(!entry)return
  const next=entry.lessons.slice()
  const [lesson]=next.splice(idx,1);next.splice(idx+by,0,lesson);update({lessons:next});pick(idx+by)
 }
 function back(){if(!dirty||confirm('Discard unsaved changes?')){set(null);notify('');change(false);window.scrollTo(0,0)}}
 function warn(msg:string){notify(msg);requestAnimationFrame(()=>warning.current?.scrollIntoView({block:'center'}))}
 async function submit(state:Entry['status']){
  if(!entry||working)return
  const next={...entry,status:state}
  const issue=validate(next);if(issue)return warn(issue)
  if(entry.status==='published'&&state!=='published'&&!confirm('This will take the current lessons offline. Continue?'))return
  if(state==='published'&&entry.status!=='published'&&!confirm('Publish these lessons and their files to everyone?'))return
  work('Saving…');notify('')
  try{
   await api('?manage=1',{method:'POST',body:JSON.stringify(next),headers:{'Content-Type':'application/json'}})
   set(null);change(false);notify(labels[state]+' · '+entry.title);search('');status('all');await refresh();window.scrollTo(0,0)
  }catch(e){warn(fail(e))}finally{work('')}
 }
 async function upload(file:File|undefined,cover:boolean){
  if(!file||!entry||!active||working)return
  if(file.size>maxFileSize||!file.size)return warn('Select a file between 1 byte and 40 MB.')
  work('Uploading…');notify('')
  try{
   const name=file.name.replace(/[\x00-\x1f\\/]/g,'').slice(0,180)
   const ext=name.split('.').pop()?.toLowerCase()||''
   if(!name.includes('.')||!Object.hasOwn(types,ext))return warn('Unsupported file format.')
   const type=types[ext]
   if(cover&&!type.startsWith('image/'))return warn('Select a JPG, PNG or WebP cover.')
   const id=crypto.randomUUID()
   const {error}=await client().storage.from(bucket).upload(id,file,{contentType:type,cacheControl:'0',upsert:false})
   if(error)return warn('Upload failed. Check the connection and your owner session, then try again.')
   const asset:Asset={id,name,type,size:file.size}
   if(cover)update({custom:asset})
   else edit({files:[...active.files,asset]})
  }catch(e){warn(fail(e))}finally{work('')}
 }
 const found=data.filter(c=>(filter==='all'||filter===c.status)&&[c.title,c.topic,c.kind].join(' ').toLowerCase().includes(query.toLowerCase()))
 return <><header><div className="wrap navbar"><Brand/><strong className="studioname">Creator studio</strong>
 <div className="extras"><a href="/" className="quiet">View library</a><button className="icon" disabled={!!working} onClick={()=>{if(!dirty||confirm('Discard unsaved changes and sign out?'))signOut()}} aria-label="Sign out" title="Sign out"><LogOut size={18}/></button></div></div></header>
 <main className="wrap studio">
 {(notice||working)&&<div ref={warning} className="message" role="status">{working||notice}</div>}
 {!entry||!active?<>
 <div className="between line"><div><h1>Content</h1><p>Manage your courses, tutorials, resources and articles.</p></div>
 <button className="dark" disabled={!!working} onClick={()=>open()}><Plus size={18}/>New content</button></div>
 <div className="between admin-search"><label className="search"><Search size={17}/><input placeholder="Search content" aria-label="Search content" value={query} onChange={e=>search(e.target.value)}/></label>
 <select aria-label="Filter by status" value={filter} onChange={e=>status(e.target.value)}><option value="all">All statuses</option>{Object.entries(labels).map(([key,t])=><option key={key} value={key}>{t}</option>)}</select></div>
 <div className="records">{found.map(c=>{
  const Icon=typeIcon[c.kind]
  return <button className="record" disabled={!!working} key={c.id} onClick={()=>open(c.id)}>
   <Cover item={c}/><div className="grow"><strong>{c.title} {c.featured&&<Star fill="currentColor" size={14}/>}</strong>
    <small><Icon size={14}/>{c.kind} · {c.topic}</small></div>
   <span className={'state '+c.status}>{labels[c.status]}</span><PenLine size={18}/></button>
 })}{!working&&!found.length&&<p className="notice">No matching content.</p>}</div>
 </>:<fieldset disabled={!!working} className="editor">
 <div className="between line"><div><button className="text" onClick={back}>All content</button><h1>{entry.updated?'Edit':'Create'} {entry.kind.toLowerCase()}</h1></div>
 <div className="actions"><button className="quiet" onClick={()=>show(true)}><Eye size={17}/>Preview</button><button className="quiet" onClick={()=>submit('draft')}>{entry.status==='published'?'Unpublish to draft':'Save draft'}</button>
 <button className="dark" onClick={()=>submit('published')}>{entry.status==='published'?'Publish changes':'Publish'}</button></div></div>
 <div className="editcols">
 <div className="sheet">
 <h2>Details</h2>
 <div className="pair">
 <label>Format<select value={entry.kind} onChange={e=>update({kind:e.target.value as Entry['kind']})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Topic<input placeholder="e.g. Backend" value={entry.topic} maxLength={50} onChange={e=>update({topic:e.target.value})}/></label></div>
 <label>Title<input value={entry.title} maxLength={110} onChange={e=>update({title:e.target.value})} placeholder="Name this entry"/></label>
 <label>Summary<textarea rows={3} value={entry.summary} maxLength={450} onChange={e=>update({summary:e.target.value})} placeholder="What will someone learn?"/></label>
 <div className="pair"><label>Level<select value={entry.level} onChange={e=>update({level:e.target.value as Entry['level']})}>{levels.map(k=><option key={k}>{k}</option>)}</select></label><label>Minutes<input type="number" min={1} max={9999} value={entry.minutes||''} onChange={e=>update({minutes:Number(e.target.value)})}/></label></div>
 <label>Cover</label><div className="sample"><Cover item={entry}/></div>
 <div className="samples">{covers.map(k=><button key={k} aria-label={'Use '+k+' cover'} onClick={()=>update({cover:k,custom:null})} aria-pressed={entry.cover===k&&!entry.custom}><div className={'art '+k}><img alt="" src={'/'+k+'.svg'}/></div></button>)}</div>
 <label className="upload"><Upload size={18}/>Upload cover<input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={e=>{upload(e.target.files?.[0],true);e.target.value=''}}/></label>
 <small>JPG, PNG or WebP. Landscape images work best.</small>
 <label className="check"><input type="checkbox" checked={entry.featured} onChange={e=>update({featured:e.target.checked})}/>Feature on the homepage</label>
 <small>The most recently updated featured publication appears first.</small>
 </div>
<div>
 <div className="sheet"><div className="between"><h2>Lessons</h2><button className="quiet" disabled={entry.lessons.length>=40} onClick={()=>{pick(entry.lessons.length);update({lessons:[...entry.lessons,unit()]})}}><Plus size={17}/>Add lesson</button></div>
 <div className="chaptertabs">{entry.lessons.map((l,i)=><button key={l.id} onClick={()=>pick(i)} aria-pressed={idx===i}>{i+1}. {l.title||'Untitled'}</button>)}</div>
 <div className="between"><h3>Lesson {idx+1}</h3><div className="actions">
 <button className="icon" disabled={idx===0} aria-label="Move up" onClick={()=>move(-1)}><ChevronUp/></button>
 <button className="icon" disabled={idx===entry.lessons.length-1} aria-label="Move down" onClick={()=>move(1)}><ChevronDown/></button>
 <button className="icon" disabled={entry.lessons.length===1} aria-label="Remove lesson" onClick={()=>{if(confirm('Remove this lesson from your edit?')){update({lessons:entry.lessons.filter((_,i)=>i!==idx)});pick(Math.max(0,idx-1))}}}><Trash2 size={17}/></button></div></div>
 <label>Lesson title<input maxLength={160} value={active.title} onChange={e=>edit({title:e.target.value})} placeholder="What does this section cover?"/></label>
 <label>Lesson text<textarea rows={12} maxLength={60000} value={active.body} onChange={e=>edit({body:e.target.value})} placeholder="Write a lesson or add a file below…"/></label>
 <small>Separate paragraphs with a blank line. Start section headings with ## and wrap code blocks in ~~~ on separate lines.</small>
 <label>Video or reference URL<input placeholder="https://…" maxLength={1500} value={active.link} onChange={e=>edit({link:e.target.value})}/></label>
 <small>YouTube links play in the lesson. Other HTTPS links open separately.</small>
 {active.files.map(f=><div key={f.id} className="attachment"><File size={17}/><span>{f.name}</span><button className="icon" aria-label={'Detach '+f.name} onClick={()=>edit({files:active.files.filter(x=>x.id!==f.id)})}><X size={16}/></button></div>)}
 {active.files.length<8&&<label className="upload"><Upload size={17}/>Attach file<input type="file" accept={formats} onChange={e=>{upload(e.target.files?.[0],false);e.target.value=''}}/></label>}
 <small>Up to 8 files per lesson, 40 MB each. PDF, Office documents, images, MP4, WebM, MP3, WAV, text, CSV, JSON and ZIP. Save the entry to keep these attachments linked.</small>
 </div>
 <div className="sheet more"><h2>Visibility</h2><p>Drafts and archived items stay private. Coming soon shows only the listing and cover. Published lessons and their files are public and free.</p>
 <div className="actions"><button className="quiet" onClick={()=>submit('coming')}>List as coming soon</button>{entry.updated>0&&entry.status!=='archived'&&<button className="text" onClick={()=>submit('archived')}>Archive</button>}</div></div>
 </div></div>
 <div className="between bottom"><span>{dirty?'Unsaved changes':labels[entry.status]}</span><div className="actions"><button className="quiet" onClick={back}>Cancel</button><button className="dark" onClick={()=>submit('published')}>{entry.status==='published'?'Publish changes':'Publish'}</button></div></div>
 {preview&&<Modal label="Preview lesson" close={()=>show(false)}><div className="between"><strong>Lesson preview</strong><button className="icon" aria-label="Close preview" onClick={()=>show(false)}><X/></button></div>
 <h2>{active.title||'Untitled'}</h2><LessonContent unit={active} asFile={entry.kind==='Resource'}/></Modal>}
 </fieldset>}
 </main></>
}
