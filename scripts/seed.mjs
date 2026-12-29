import {initial} from '../lib/initial.ts'
import {writeFileSync} from 'node:fs'
if(initial.some(e=>e.status!=='published'||e.custom||e.lessons.some(l=>l.files.length)))throw new Error('Only public, attachment-free samples belong here')
const sql=initial.map(e=>"insert into layerbook_private.entries (id, document) values ('"+e.id+"', '"+JSON.stringify(e).replaceAll("'","''")+"'::jsonb) on conflict (id) do nothing;")
writeFileSync(new URL('../supabase/seed.sql',import.meta.url),'-- Public starter lessons. Existing changes are preserved.\n'+sql.join('\n')+'\n')
