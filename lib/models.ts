export const kinds=['Course','Tutorial','Resource','Article'] as const
export const levels=['Beginner','Intermediate','Advanced'] as const
export const statuses=['draft','published','coming','archived'] as const
export const covers=['computer','data','branch','paper','python','layout','cloud','keyboard'] as const
export type Asset={id:string,name:string,type:string,size:number}
export type Lesson={id:string,title:string,body:string,link:string,files:Asset[]}
export type Entry={
 id:string,title:string,summary:string,kind:typeof kinds[number],topic:string,
 level:typeof levels[number],minutes:number,cover:typeof covers[number],
 custom:Asset|null,lessons:Lesson[],status:typeof statuses[number],updated:number,featured:boolean
}
export type Card=Omit<Entry,'lessons'> & {count:number}
export function toCard({lessons,...rest}:Entry):Card {return {...rest,count:lessons.length}}
export const fileURL=(a:Asset)=>'/api/library?file='+encodeURIComponent(a.id)
export const maxFileSize=40*1024*1024
export const types: Record<string,string>={
  jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',mp3:'audio/mpeg',
  wav:'audio/wav',mp4:'video/mp4',webm:'video/webm',pdf:'application/pdf',zip:'application/zip',
  txt:'text/plain',md:'text/markdown',csv:'text/csv',json:'application/json',
  docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}
export function videoId(raw:string){
 try{
  const u=new URL(raw)
  let id=''
  if(u.hostname==='youtu.be')id=u.pathname.slice(1)
  else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=u.searchParams.get('v')||u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1]||''
  return /^[\w-]{11}$/.test(id)?id:''
 }catch{return ''}
}
export function validate(item:Entry){
 if(!item.title.trim()||!item.summary.trim()||!item.topic.trim())return 'Enter a title, a topic and a summary.'
 if(item.lessons.some(x=>x.link&&!/^https:\/\/[^\s]+$/i.test(x.link)))return 'Use full https:// links.'
 if(item.status==='published'&&(!item.lessons.length||item.lessons.some(x=>!x.title.trim()||!(x.body.trim()||x.link||x.files.length))))return 'Each published lesson needs a title and some text, a link or a file.'
 if(item.minutes<1||!Number.isInteger(item.minutes)||item.minutes>9999)return 'Enter a length between 1 and 9999 minutes.'
 return ''
}
