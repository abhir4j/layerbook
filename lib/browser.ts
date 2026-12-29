import {createBrowserClient} from '@supabase/ssr'
import {endpoint,publicKey} from './config'
export function client(){return createBrowserClient(endpoint,publicKey)}
