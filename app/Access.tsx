'use client'
import {useEffect,useState,type FormEvent} from 'react'
import {client} from '../lib/browser'
import Studio from './Studio'
import {Brand} from './Library'

export default function Access(){
 const [state,setState]=useState<'checking'|'out'|'owner'>('checking')
 const [error,report]=useState('')
 const [pending,busy]=useState(false)
 useEffect(()=>{
  const db=client()
  let open=true
  async function check(){
   const {data,error}=await db.rpc('layerbook_is_owner')
   if(!open)return
   if(error)report('Could not check access. Try again in a moment.')
   setState(data===true?'owner':'out')
  }
  check()
  const {data}=db.auth.onAuthStateChange(event=>{if(open&&event==='SIGNED_OUT')setState('out')})
  return ()=>{open=false;data.subscription.unsubscribe()}
 },[])
 async function login(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(pending)return
  const form=new FormData(e.currentTarget)
  busy(true);report('')
  try{
   const db=client()
   const signed=await db.auth.signInWithPassword({email:String(form.get('email')).trim(),password:String(form.get('password'))})
   if(signed.error){report('Check your owner email and password, then try again.');return}
   const {data,error}=await db.rpc('layerbook_is_owner')
   if(error||data!==true){
    await db.auth.signOut({scope:'local'})
    report(error?'Could not check access. Please retry.':'This account does not have publishing access.')
    return
   }
   setState('owner')
  }catch{report('Could not sign in. Check the connection and try again.')}finally{busy(false)}
 }
 async function logout(){
  const {error}=await client().auth.signOut({scope:'local'})
  if(error){alert('Could not sign out. Please try again.');return}
  setState('out')
 }
 if(state==='owner')return <Studio signOut={logout}/>
 return <><header><div className="wrap navbar"><Brand/><div className="extras"><a href="/" className="quiet">View library</a></div></div></header>
 <main className="wrap loginpage">
 <form className="sheet" onSubmit={login}>
 <span className="kicker">LAYERBOOK</span>
 <h1>Creator studio</h1><p>Sign in with your library owner account.</p>
 <label>Email address<input name="email" type="email" autoComplete="username" required/></label>
 <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
 {error&&<p role="alert">{error}</p>}
 <button disabled={pending||state==='checking'} className="dark">{pending?'Signing in…':state==='checking'?'Checking access…':'Sign in'}</button>
 </form>
 <img alt="" src="/keyboard.svg"/>
 </main></>
}
