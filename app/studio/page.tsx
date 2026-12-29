import Access from '../Access'
import {connected,endpoint,publicKey} from '../../lib/config'
import {sourceURL} from '../../lib/source'
export const dynamic='force-dynamic'
export const metadata={title:'Creator studio · Layerbook',robots:{index:false,follow:false}}
export default function StudioPage(){
 if(connected)return <Access/>
 const source=!endpoint&&!publicKey?sourceURL():null
 return <main className="notice"><img src="/favicon.svg" width="48" alt=""/><h1>Creator studio</h1>
 {source?<><p>The original studio is still managing this library during migration. Updates appear here when you refresh.</p><a className="dark" href={source+'/studio'}>Open original studio</a></>:<p>Publishing is offline until the owner finishes Supabase setup.</p>}
 <p><a href="/">Back to library</a></p></main>
}
