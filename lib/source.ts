// Temporary public read-through. Never forward authentication, writes or arbitrary query strings.
export function sourceURL(){
 const value=process.env.LAYERBOOK_SOURCE_URL?.trim()
 if(!value)return null
 const url=new URL(value)
 if(url.protocol!=='https:'||!url.hostname.endsWith('.chatgpt.site')||url.username||url.password||url.port)return null
 return url.origin
}
