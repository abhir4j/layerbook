import type {Metadata} from 'next'
import './globals.css'
export const metadata: Metadata = {
  title: 'Layerbook — Engineering library',
  description: 'Learn software development through hands-on courses, short tutorials and practical reference sheets.',
  icons:{icon:'/favicon.svg'}
}
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>
}
