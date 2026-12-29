import {createServerClient} from '@supabase/ssr'
import {createClient} from '@supabase/supabase-js'
import {cookies} from 'next/headers'
import {endpoint,publicKey} from './config'

export function reader(){
 return createClient(endpoint,publicKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
}

// Called only in route handlers. Each request gets its own cookie store.
export async function session(){
 const jar=await cookies()
 return createServerClient(endpoint,publicKey,{cookies:{
   getAll:()=>jar.getAll(),
   setAll:changes=>{for(const {name,value,options} of changes)jar.set(name,value,options)}
 }})
}
