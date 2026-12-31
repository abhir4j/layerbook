'use client'

import {useState,useEffect,useRef,type ReactNode} from 'react'
import {BookOpen,Bookmark,Check,Clock3,Layers,Play,Search,SlidersHorizontal,SquarePlay,FileText,FolderOpen,GraduationCap,X,ChartNoAxesColumn,Star,Download,PanelTop,Clipboard,BookMarked,Menu,PenLine,Link2} from 'lucide-react'
import {toCard,type Card,type Entry,type Lesson,type Asset,fileURL,videoId,kinds,levels} from '../lib/models'

export async function api<T>(query='',init:RequestInit={}):Promise<T>{
 const res=await fetch('/api/library'+query,{...init,cache:'no-store',headers:{'X-Layerbook':'studio',...init.headers}})
 const data=await res.json().catch(()=>null) as (T&{error?:string})|null
 if(!res.ok||!data)throw new Error(data?.error||'Could not reach the library. Try again.')
 return data
}
export function Brand(){return <a href="/" className="brand"><img width={36} height={36} src="/favicon.svg" alt=""/>Layerbook</a>}
export const typeIcon={Course:BookOpen,Tutorial:SquarePlay,Resource:FolderOpen,Article:FileText}
export const typeName={Course:'Courses',Tutorial:'Tutorials',Resource:'Resources',Article:'Articles'}
const picks:Entry[]=[
  {
    "id": "yt-python",
    "title": "Python | freeCodeCamp",
    "topic": "Python",
    "minutes": 267,
    "cover": "python",
    "summary": "Learn variables, loops, functions and classes with Mike Dane.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502400000,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Python | freeCodeCamp",
        "body": "Practice after watching\n\nBuild a guessing game that counts attempts and stops after five guesses.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=rfscVS0vtbw"
      }
    ]
  },
  {
    "id": "yt-sql",
    "title": "SQL | freeCodeCamp",
    "topic": "SQL",
    "minutes": 260,
    "cover": "data",
    "summary": "Query a company database with Mike Dane using joins, aggregates and subqueries.",
    "kind": "Tutorial",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399999,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "SQL | freeCodeCamp",
        "body": "Practice after watching\n\nCreate customer and order tables. Use a LEFT JOIN to find customers with zero orders.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=HXV3zeQKqGY"
      }
    ]
  },
  {
    "id": "yt-html",
    "title": "HTML & CSS | SuperSimpleDev",
    "topic": "Frontend",
    "minutes": 391,
    "cover": "layout",
    "summary": "Build a responsive video homepage with CSS Grid, Flexbox and positioning.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399998,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "HTML & CSS | SuperSimpleDev",
        "body": "Practice after watching\n\nRecreate the Layerbook card grid with one column on mobile and three on desktop.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=G3e-cpL7ofc"
      }
    ]
  },
  {
    "id": "yt-node",
    "title": "Node.js & Express | freeCodeCamp",
    "topic": "Backend",
    "minutes": 494,
    "cover": "cloud",
    "summary": "Follow John Smilga from Node modules and async file operations to Express routes and middleware.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399997,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Node.js & Express | freeCodeCamp",
        "body": "Practice after watching\n\nBuild GET and POST routes for a reading list. Reject an empty title and test both responses.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=Oe421EPjeBE"
      }
    ]
  },
  {
    "id": "yt-c",
    "title": "C Programming | freeCodeCamp",
    "topic": "C",
    "minutes": 226,
    "cover": "keyboard",
    "summary": "Practice C with Mike Dane, from console input and loops to pointers and structs.",
    "kind": "Tutorial",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399996,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "C Programming | freeCodeCamp",
        "body": "Practice after watching\n\nStore three student records in an array of structs and print the highest score.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=KJgsSFOSQv0"
      }
    ]
  },
  {
    "id": "yt-react",
    "title": "React | Bro Code",
    "topic": "Frontend",
    "minutes": 243,
    "cover": "layout",
    "summary": "Turn a page into reusable components and manage forms, state and effects with hooks.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399990,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "React | Bro Code",
        "body": "Practice after watching\n\nBuild a task list with a filter for unfinished tasks. Keep each task editable.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=CgkZ7MvWUAA"
      }
    ]
  },
  {
    "id": "yt-java",
    "title": "Java | Programming with Mosh",
    "topic": "Java",
    "minutes": 150,
    "cover": "computer",
    "summary": "Start with the JDK, then use types, conditions and loops to build a calculator.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399989,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Java | Programming with Mosh",
        "body": "Practice after watching\n\nWrite a program that reads five marks and prints the average and highest score.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=eIrMbAQSU34"
      }
    ]
  },
  {
    "id": "yt-python-hindi",
    "title": "Python in Hindi | CodeWithHarry",
    "topic": "Python",
    "minutes": 650,
    "cover": "python",
    "summary": "Learn Python in Hindi through exercises on collections, functions, files and classes.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399988,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Python in Hindi | CodeWithHarry",
        "body": "Practice after watching\n\nBuild a contact book that saves names and numbers to a file and reloads them on startup.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=UrsmFxEIp5k"
      }
    ]
  },
  {
    "id": "yt-typescript",
    "title": "TypeScript | freeCodeCamp",
    "topic": "TypeScript",
    "minutes": 286,
    "cover": "keyboard",
    "summary": "Add type checks to JavaScript with interfaces, unions, narrowing and generics.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399987,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "TypeScript | freeCodeCamp",
        "body": "Practice after watching\n\nModel a request as loading, success or error. Make the compiler catch attempts to read data before success.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=30LWjhZzg50"
      }
    ]
  },
  {
    "id": "yt-cpp",
    "title": "C++ | freeCodeCamp",
    "topic": "C++",
    "minutes": 241,
    "cover": "computer",
    "summary": "Practice functions, arrays, pointers and classes with short console programs.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399986,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "C++ | freeCodeCamp",
        "body": "Practice after watching\n\nBuild a quiz with a Question class. Shuffle five questions and display the final score.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=vLnPwxZdW4Y"
      }
    ]
  },
  {
    "id": "yt-ml",
    "title": "Machine Learning for Everybody | freeCodeCamp",
    "topic": "Machine Learning",
    "minutes": 234,
    "cover": "data",
    "summary": "Compare classifiers and regression models and learn why a separate test set matters.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399985,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Machine Learning for Everybody | freeCodeCamp",
        "body": "Practice after watching\n\nTrain two classifiers on the same split of the Iris dataset. Compare their mistakes on the test set.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=i_LwzRVP7bg"
      }
    ]
  },
  {
    "id": "yt-docker",
    "title": "Docker | freeCodeCamp",
    "topic": "DevOps",
    "minutes": 130,
    "cover": "cloud",
    "summary": "Package an application in an image and learn how containers use networks and volumes.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399984,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Docker | freeCodeCamp",
        "body": "Practice after watching\n\nContainerize a small web server. Map its port and verify that the homepage opens from the host.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=fqMOX6JJhGo"
      }
    ]
  },
  {
    "id": "yt-flutter",
    "title": "Flutter & Dart | freeCodeCamp",
    "topic": "Mobile",
    "minutes": 2220,
    "cover": "layout",
    "summary": "Build a cross-platform notes app with Dart, Flutter widgets, authentication and persistent storage.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399983,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Flutter & Dart | freeCodeCamp",
        "body": "Practice after watching\n\nAdd a search field to the notes screen. Check that clearing it restores the complete list.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=VPvVD8t02U8"
      }
    ]
  },
  {
    "id": "yt-algorithms",
    "title": "Algorithms & Data Structures | freeCodeCamp",
    "topic": "DSA",
    "minutes": 322,
    "cover": "branch",
    "summary": "Compare linear and binary search, explore linked lists and trace merge sort.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399982,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Algorithms & Data Structures | freeCodeCamp",
        "body": "Practice after watching\n\nCount comparisons for both search algorithms on a sorted list of 100 numbers. Try a missing target too.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=8hly31xKli0"
      }
    ]
  },
  {
    "id": "yt-kubernetes",
    "title": "Kubernetes | TechWorld with Nana",
    "topic": "DevOps",
    "minutes": 226,
    "cover": "cloud",
    "summary": "Learn how pods, deployments, services and configuration fit together in a cluster.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399981,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Kubernetes | TechWorld with Nana",
        "body": "Practice after watching\n\nDeploy a sample web app locally with two replicas. Delete one pod and watch the deployment replace it.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=X48VuDVv0do"
      }
    ]
  },
  {
    "id": "yt-pytorch",
    "title": "Deep Learning with PyTorch | freeCodeCamp",
    "topic": "Machine Learning",
    "minutes": 1540,
    "cover": "data",
    "summary": "Practice tensor operations, training loops, image classification and transfer learning.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399980,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Deep Learning with PyTorch | freeCodeCamp",
        "body": "Practice after watching\n\nTrain a small image classifier. Plot training and validation loss and inspect three wrong predictions.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=V_xro1bcAuA"
      }
    ]
  },
  {
    "id": "yt-networks",
    "title": "Neural Networks Explained | 3Blue1Brown",
    "topic": "Machine Learning",
    "minutes": 19,
    "cover": "branch",
    "summary": "See how layers of neurons turn handwritten digits into predictions.",
    "kind": "Tutorial",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399979,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Neural Networks Explained | 3Blue1Brown",
        "body": "Practice after watching\n\nDraw a network with three inputs, two hidden neurons and one output. Count the weights and biases.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=aircAruvnKk"
      }
    ]
  }
]

function PublicImage({src,priority,fallback}:{src:string,priority:boolean,fallback:string}){
 const ref=useRef<HTMLImageElement>(null)
 useEffect(()=>{
  const img=ref.current
  if(!img)return
  let active=true,url=''
  async function load(){
   const cache=await caches.open('layerbook-public-covers-v1')
   let response=await cache.match(src)
   if(!response){
    response=await fetch(src)
    if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error()
    const copy=response.clone()
    void cache.put(src,copy).then(async()=>{
     const keys=await cache.keys()
     await Promise.all(keys.slice(0,Math.max(0,keys.length-12)).map(k=>cache.delete(k)))
    }).catch(()=>{})
   }
   const blob=await response.blob()
   if(active){url=URL.createObjectURL(blob);img!.src=url}
  }
  load().catch(()=>{if(active)img.src=src})
  return ()=>{active=false;if(url)URL.revokeObjectURL(url)}
 },[src])
 return <img ref={ref} decoding="async" fetchPriority={priority?'high':'auto'} alt="" onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}}/>
}
export function Cover({item,priority=false}:{item:Card|Entry,priority?:boolean}){
 const pick=picks.find(p=>p.id===item.id)
 const fallback='/'+item.cover+'.svg'
 const video=pick&&videoId(pick.lessons[0].link)
 const src=item.custom?fileURL(item.custom):video?'https://i.ytimg.com/vi/'+video+'/mqdefault.jpg':fallback
 return <div className={'art '+item.cover+(item.custom||video?' custom':'')}>
 {priority&&item.custom&&'count' in item&&item.status==='published'?
 <PublicImage key={src} src={src} priority={priority} fallback={fallback}/>:
 <img key={src} src={src} alt="" loading={priority?'eager':'lazy'} decoding="async" fetchPriority={priority?'high':'auto'} onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}}/>}
 </div>
}
function BookmarkButton({active,onClick,title}:{active:boolean,onClick:()=>void,title:string}){
 return <button className={'save'+(active?' selected':'')} aria-pressed={active} onClick={onClick} aria-label={(active?'Unsave ':'Save ')+title} title={active?'Remove from saved':'Save for later'}><Bookmark size={19} fill={active?'currentColor':'none'}/></button>
}
export function Meta({item}:{item:Card}){
 return <div className="meta">
 {item.kind==='Course'&&<><span><Layers size={16}/>{item.count} {item.count===1?'lesson':'lessons'}</span><i/></>}
 <span><Clock3 size={16}/>{item.minutes} min</span><i/><span><ChartNoAxesColumn size={17}/>{item.level}</span>
 </div>
}
function useDevice<T>(key:string,init:T):[T,(v:T)=>void]{
 const [value,put]=useState(init)
 useEffect(()=>{try{const v=localStorage.getItem('layerbook-'+key);if(v)put(JSON.parse(v))}catch{}},[key])
 return [value,(v:T)=>{put(v);try{localStorage.setItem('layerbook-'+key,JSON.stringify(v))}catch{alert('Browser storage is unavailable. Changes will last for this visit only.')}}]
}
export function Modal({children,close,label}:{children:ReactNode,close:()=>void,label:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[])
 return <dialog aria-label={label} ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><div className="modalbox">{children}</div></dialog>
}
function CodeBlock({text}:{text:string}){
 const [copied,set]=useState(false)
 async function copy(){try{await navigator.clipboard.writeText(text);set(true);setTimeout(()=>set(false),1700)}catch{alert('Please select the text and copy it manually.')}}
 return <div className="code"><button className="icon" onClick={copy} aria-label="Copy code">{copied?<Check/>:<Clipboard/>}</button><pre><code>{text}</code></pre></div>
}
function Notes({body}:{body:string}){
 return <div className="prose">{body.split('~~~').map((chunk,i)=>{
  if(i%2)return <CodeBlock key={i} text={chunk.replace(/^[\w-]*\r?\n/,'').trimEnd()}/>
  return chunk.trim().split(/\n\s*\n/).filter(Boolean).map((part,j)=>part.startsWith('## ')?<h2 key={i+'-'+j}>{part.slice(3)}</h2>:<p key={i+'-'+j}>{part}</p>)
 })}</div>
}
function Media({a}:{a:Asset}){
 const src=fileURL(a)
 return <div className="media">
 {a.type.startsWith('video/')?<video controls preload="metadata" src={src}/>:a.type.startsWith('audio/')?<audio controls preload="metadata" src={src}/>:a.type.startsWith('image/')?<img src={src} alt={a.name}/>:null}
 <a className="attachment" href={src+'&download=1'} download={a.name}><FileText size={20}/><span>{a.name}<small>{a.size>1048576?(a.size/1048576).toFixed(1)+' MB':Math.ceil(a.size/1024)+' KB'}</small></span><Download size={18}/></a></div>
}
export function LessonContent({unit,asFile=false}:{unit:Lesson,asFile?:boolean}){
 const id=videoId(unit.link)
 const [play,show]=useState(false)
 const text='data:text/plain;charset=utf-8,'+encodeURIComponent(unit.title+'\n\n'+unit.body)
 return <>
 {id&&(play?<iframe className="player" title={unit.title} src={'https://www.youtube-nocookie.com/embed/'+id} allowFullScreen/>:<button className="quiet yt" onClick={()=>show(true)}><Play size={17}/>Load YouTube video</button>)}
 {unit.files.filter(a=>/^(video|audio)\//.test(a.type)).map(a=><Media a={a} key={a.id}/>)}
 <Notes body={unit.body}/>
 {unit.link&&/^https:\/\//i.test(unit.link)&&<a className="source" href={unit.link} target="_blank" rel="noopener noreferrer"><Link2 size={17}/>{id?'Watch on YouTube':'Open reference'} · {unit.link.split('/')[2]}</a>}
 {unit.files.filter(a=>!/^(video|audio)\//.test(a.type)).map(a=><Media a={a} key={a.id}/>)}
 {asFile&&unit.body&&<a href={text} download={unit.title+'.txt'} className="quiet export"><Download size={18}/>Download notes</a>}
 </>
}
type HistoryMap=Record<string,{current:string,done:string[],time:number}>
const tabs=['Explore','My learning','Saved']
function readHash(){
 const [section,id,unit]=location.hash.slice(1).split('/')
 return {section:section||'explore',id,unit}
}
type Route=ReturnType<typeof readHash>
const initialRoute:Route={section:'explore',id:'',unit:''}
export default function Library(){
 const [cards,setCards]=useState<Card[]>([]),[item,choose]=useState<Entry|null>(null)
 const [route,setRoute]=useState(initialRoute),[error,report]=useState(''),[busy,wait]=useState(true)
 const [saved,save]=useDevice<string[]>('saves',[]),[records,record]=useDevice<HistoryMap>('records',{})
 const [query,search]=useState(''),[kind,selectKind]=useState('All'),[level,setLevel]=useState(''),[topic,setTopic]=useState(''),[sort,sortBy]=useState('Newest')
 const [filter,showFilter]=useState(false),[mobile,menu]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 const reset=()=>{search('');setLevel('');setTopic('');selectKind('All');sortBy('Newest')}
 function fetchList(){
  report('');wait(true)
  api<Card[]>().then(rows=>setCards([...rows,...picks.map(toCard)])).catch(e=>report(e.message)).finally(()=>wait(false))
 }
 useEffect(()=>{
  fetchList()
  const onHash=()=>{setRoute(readHash());report('');window.scrollTo(0,0);menu(false)}
  const shortcut=(e:KeyboardEvent)=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement).tagName)){e.preventDefault();input.current?.focus()}}
  onHash();window.addEventListener('hashchange',onHash);window.addEventListener('keydown',shortcut)
  return ()=>{window.removeEventListener('hashchange',onHash);window.removeEventListener('keydown',shortcut)}
 },[])
 const reading=route.section==='read'&&!!route.id
 useEffect(()=>{
  let valid=true
  if(reading){
   if(item?.id===route.id)return
   const pick=picks.find(p=>p.id===route.id)
   choose(null);(pick?Promise.resolve(pick):api<Entry>('?id='+encodeURIComponent(route.id))).then(data=>{if(valid)choose(data)}).catch(e=>{if(valid)report(e.message)})
  }else choose(null)
  return ()=>{valid=false}
 },[route.id,reading])
 useEffect(()=>{
  if(reading&&item?.id===route.id){
   const current=item.lessons.find(l=>l.id===route.unit)?.id||item.lessons[0].id
   record({...records,[item.id]:{current,done:records[item.id]?.done||[],time:Date.now()}})
  }
 },[item,route.unit])
 const tab=route.section==='saved'?2:route.section==='learning'?1:0
 const filters=[topic,level,sort==='Newest'?'':sort].filter(Boolean).length
 const finding=!!query.trim()
 const feature=tab===0&&!finding&&kind==='All'&&!filters?cards.find(c=>c.featured&&c.status==='published')||cards.find(c=>c.kind==='Course'&&c.status==='published'):undefined
 function bookmark(c:Card){
  return <BookmarkButton title={c.title} active={saved.includes(c.id)} onClick={()=>save(saved.includes(c.id)?saved.filter(id=>id!==c.id):[...saved,c.id])}/>
 }
 const path=(c:Card)=>'#read/'+c.id+'/'+(records[c.id]?.current||'')
 const action=(c:Card)=>c.status==='coming'?'Coming soon':records[c.id]?.done.length>=c.count?'Review':records[c.id]?'Continue learning':c.kind==='Course'?'Start course':c.kind==='Resource'?'View resource':'Start reading'
 const collection=cards.filter(c=>(tab===0||(tab===1?records[c.id]:saved.includes(c.id)))&&(!level||level===c.level)&&(!topic||c.topic===topic)&&(!finding||[c.title,c.summary,c.topic,c.kind,c.level].join(' ').toLowerCase().includes(query.trim().toLowerCase())))
 const list=collection.filter(c=>(kind==='All'||kind===c.kind)&&!(feature?.id===c.id&&collection.length>1))
 if(sort==='Shortest')list.sort((a,b)=>a.minutes-b.minutes)
 else if(sort==='Title')list.sort((a,b)=>a.title.localeCompare(b.title))
 else if(tab===1)list.sort((a,b)=>records[b.id].time-records[a.id].time)
 const choices=Array.from(new Set(cards.map(c=>c.topic))).sort()
 const nav=<>{tabs.map((t,i)=><a key={t} href={'#'+['explore','learning','saved'][i]} className={!reading&&tab===i?'current':''} onClick={()=>{reset();menu(false)}}>{t}</a>)}</>
 const header=<header><div className="wrap navbar"><Brand/><nav>{nav}</nav>
 <div className="extras"><label className="search"><Search size={18}/><input ref={input} placeholder="Search library" aria-label="Search library" value={query} onChange={e=>{search(e.target.value);if(reading)location.hash='explore'}}/>{query?<button className="icon" aria-label="Clear search" onClick={()=>search('')}><X size={16}/></button>:<kbd>/</kbd>}</label>
 <a className="studio-link" href="/studio"><PanelTop size={17}/>Studio</a>
 <button className="menu icon" aria-label="Open navigation" aria-expanded={mobile} onClick={()=>menu(!mobile)}>{mobile?<X/>:<Menu/>}</button></div></div>
 {mobile&&<nav className="mobilenav">{nav}</nav>}</header>
 const current=cards.find(c=>c.id===item?.id)
 const u=item?.lessons.findIndex(l=>l.id===route.unit)??0,index=Math.max(u,0)
 const unit=item?.lessons[index]
 function finish(){
  if(!item||!unit)return
  const old=records[item.id]?.done||[],done=Array.from(new Set([...old,unit.id]))
  record({...records,[item.id]:{done,current:unit.id,time:Date.now()}})
  const next=item.lessons[index+1]||item.lessons.find(l=>!done.includes(l.id))
  if(next)location.hash='read/'+item.id+'/'+next.id
 }
 const done=item?records[item.id]?.done||[]:[]
 const completed=item?.lessons.every(l=>done.includes(l.id))
 return <>{header}
 <main className="wrap">
 {error?<div className="notice"><h1>Unable to load</h1><p>{error}</p><a className="dark" href="/">Reload library</a></div>:
 busy||reading&&(!item||!unit||!current)?<div className="loading" role="status">Opening the library…</div>:
 reading&&item&&unit&&current?<div className="reader">
 <aside><a href="#explore" onClick={reset} className="back">Library</a>
 <h2>{item.title}</h2><Meta item={current}/>
 <progress value={item.lessons.filter(l=>done.includes(l.id)).length} max={item.lessons.length}/>
 <div className="lessonlist">{item.lessons.map((l,i)=><a key={l.id} className={i===index?'active':''} href={'#read/'+item.id+'/'+l.id}><span>{done.includes(l.id)?<Check size={15}/>:i+1}</span>{l.title}</a>)}</div></aside>
 <article className="reading" key={unit.id}><div className="between"><div className="eyebrow">{item.topic} · {item.kind==='Course'?'Lesson '+(index+1)+' of '+item.lessons.length:item.kind}</div>{bookmark(current)}</div>
 <h1>{unit.title}</h1><LessonContent unit={unit} asFile={item.kind==='Resource'}/>
 <div className="readfoot">{index>0&&<a className="quiet" href={'#read/'+item.id+'/'+item.lessons[index-1].id}>Previous</a>}
 {completed&&index===item.lessons.length-1?<a className="dark" href="#learning" onClick={reset}><Check size={18}/>Completed · My learning</a>:<button className="dark" onClick={finish}>{index<item.lessons.length-1?'Complete and continue':completed?'Completed':'Mark complete'}</button>}</div></article></div>
 :<>
 {feature&&<section className={'hero '+feature.cover}><div className="feature-text">
 <div className="eyebrow"><Star size={15} fill="currentColor"/>Featured {feature.kind.toLowerCase()}</div>
 <h1>{feature.title}</h1>
 <p>{feature.summary}</p>
 <Meta item={feature}/>
 <div className="actions"><a href={path(feature)} className="dark"><Play size={16} fill="currentColor"/>{action(feature)}</a>{bookmark(feature)}</div>
 </div><Cover item={feature} priority/></section>}
 <section className={'catalog '+(!feature?'solo':'')}>
 <div className="between catalog-head"><h2>{finding?'Search results':tab===0?'Explore the library':tabs[tab]}</h2>
 <button className={'quiet filter '+(filters?'active':'')} onClick={()=>showFilter(true)}><SlidersHorizontal size={17}/>Filters {filters>0&&'('+filters+')'}</button></div>
 {tab>0&&<p className="hint">Your {tab===1?'progress':'reading list'} is saved on this browser.</p>}
 <div className="types">{(['All',...kinds] as const).map(k=><button key={k} aria-pressed={kind===k} onClick={()=>selectKind(k)}>{k==='All'?'All':typeName[k]}</button>)}</div>
 {list.length?<div className="grid">{list.map((c,index)=>{
  const Icon=typeIcon[c.kind],coming=c.status==='coming',progress=records[c.id]
  return <article className="tile" key={c.id}>
   <div className="thumb"><Cover item={c} priority={index<2}/><div className="category"><Icon size={15}/>{c.kind}</div>{bookmark(c)}</div>
   <div className="tile-body"><span className="topic">{c.topic}</span>
   <h3>{coming?c.title:<a href={path(c)}>{c.title}</a>}</h3>
   {coming?<span className="soon">Coming soon</span>:<Meta item={c}/>}
   {progress&&!coming&&<div className="progress"><progress value={Math.min(c.count,progress.done.length)} max={c.count}/>{progress.done.length>=c.count?'Completed':progress.done.length+' of '+c.count+' complete'}</div>}
   </div></article>
 })}</div>:<div className="notice">{tab===2?<BookMarked/>:<GraduationCap/>}<h3>{finding||filters||kind!=='All'?'No matches':tab===1?'Your first lesson starts here':tab===2?'Save something for later':'New material is on the way'}</h3>
 <p>{finding||filters||kind!=='All'?'Try another topic or clear the filters.':tab===2?'Select the bookmark on any item to keep it here.':tab===1?'Open an item in Explore to track it here.':'Check back for new courses.'}</p>
 {(finding||filters>0||kind!=='All')?<button className="quiet" onClick={reset}>Clear filters</button>:tab!==0?<a href="#explore" className="dark" onClick={reset}>Explore library</a>:null}</div>}
 </section></>}
 </main><footer><div className="wrap between"><Brand/><a href="/studio"><PenLine size={16}/>Creator studio</a></div></footer>
 {filter&&<Modal label="Library filters" close={()=>showFilter(false)}><div className="between"><h2>Filters</h2><button className="icon" aria-label="Close" onClick={()=>showFilter(false)}><X/></button></div>
 <label>Topic<select value={topic} onChange={e=>setTopic(e.target.value)}><option value="">All topics</option>{choices.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Difficulty<select value={level} onChange={e=>setLevel(e.target.value)}><option value="">All levels</option>{levels.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Sort by<select value={sort} onChange={e=>sortBy(e.target.value)}><option>Newest</option><option>Shortest</option><option>Title</option></select></label>
 <div className="between"><button className="quiet" onClick={()=>{setLevel('');setTopic('');sortBy('Newest')}}>Reset</button><button onClick={()=>showFilter(false)} className="dark">Show {list.length} {list.length===1?'result':'results'}</button></div>
 </Modal>}</>
}
