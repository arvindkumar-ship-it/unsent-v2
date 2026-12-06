import {useEffect,useState} from 'react';import {Link,NavLink,useLocation} from 'react-router-dom';import {motion} from 'framer-motion';
import {Instagram,Menu,X,Coffee,Users,House,BookOpen,TrainFront,DoorOpen,Flower2,Sunset} from 'lucide-react';
export async function api(url:string,opt:RequestInit={}){const r=await fetch(url,{...opt,headers:{'Content-Type':'application/json'},credentials:'same-origin'});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Something went wrong');return d}
export const DEPTS=[
{n:'01',slug:'almost-us',name:'Almost Us',blurb:'Unfinished love stories, situationships and relationships that never happened.',prompt:'What would you say if things had gone differently?',Icon:Coffee},
{n:'02',slug:'people-we-lost',name:'People We Lost',blurb:'Friendships that faded and people who became memories.',prompt:'What do you miss about the person you no longer know?',Icon:Users},
{n:'03',slug:'dear-home',name:'Dear Home',blurb:'Unspoken feelings towards parents, siblings and family.',prompt:'What have you always wanted to tell your family?',Icon:House},
{n:'04',slug:'dear-myself',name:'Dear Myself',blurb:'Your younger self, future self, or the person you are becoming.',prompt:'What does your younger self deserve to hear?',Icon:BookOpen},
{n:'05',slug:'to-a-stranger',name:'To a Stranger',blurb:'Someone you met briefly but never forgot.',prompt:'Who passed through your life but somehow stayed?',Icon:TrainFront},
{n:'06',slug:'behind-closed-doors',name:'Behind Closed Doors',blurb:'Secrets, regrets, confessions and things never admitted.',prompt:'What have you been carrying in silence?',Icon:DoorOpen},
{n:'07',slug:'the-good-things',name:'The Good Things',blurb:'Gratitude, kindness and beautiful memories.',prompt:'Who made your life a little better without knowing?',Icon:Flower2},
{n:'08',slug:'the-last-goodbye',name:'The Last Goodbye',blurb:'Closure, unfinished farewells and final words.',prompt:'What would your final conversation sound like?',Icon:Sunset}];
export const MOODS=['Nostalgic','Grateful','Heartbroken','Hopeful','Confused','Relieved','Bittersweet','Uncertain'];
export const deptName=(s:string)=>DEPTS.find(d=>d.slug===s)?.name||s;
export const fmt=(s:string)=>new Date(s.replace(' ','T')+(s.includes('T')?'':'Z')).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
export const Wordmark=({size='text-3xl',light=false}:{size?:string,light?:boolean})=><span className={`font-serif italic ${size} ${light?'text-ivory':'text-ink'}`}>unsent<span className={light?'text-ivory':'text-wine'}>.</span></span>;
export function Seal({s=64}:{s?:number}){return <svg width={s} height={s} viewBox="0 0 64 64"><path d="M32 3c6 0 9 5 15 6s9 7 8 13 5 9 3 15-9 9-12 14-8 8-14 7-9-6-15-8S6 44 7 38s-3-9 0-15 8-8 11-12S26 3 32 3z" fill="#581D2B"/><circle cx="32" cy="32" r="19" fill="none" stroke="#7a2e40" strokeWidth="2"/><text x="32" y="42" textAnchor="middle" fontFamily="Cormorant Garamond,serif" fontStyle="italic" fontSize="30" fill="#e9c9cf">u</text></svg>}
export function Emblem({s=110,c='#581D2B'}:{s?:number,c?:string}){return <svg width={s} height={s} viewBox="0 0 120 120" fill="none"><defs><path id="cp" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0"/></defs><circle cx="60" cy="60" r="56" stroke={c} strokeWidth="1.5"/><circle cx="60" cy="60" r="30" stroke={c}/><text fontFamily="IBM Plex Mono" fontSize="8.4" letterSpacing="2" fill={c}><textPath href="#cp">THE UNSENT DEPARTMENT · FOR EVERYTHING LEFT UNSAID ·</textPath></text><text x="60" y="58" textAnchor="middle" fontFamily="IBM Plex Mono" fontSize="7" fill={c}>EST.</text><text x="60" y="71" textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontSize="17" fill={c}>2026</text></svg>}
export function Envelope({sealed=true,intro=true}:{sealed?:boolean,intro?:boolean}){return(
<motion.div initial={intro?{y:24,opacity:0,rotate:-4}:false} animate={{y:0,opacity:1,rotate:-2}} transition={{duration:1.1,ease:'easeOut'}} className="relative w-full max-w-[520px] mx-auto aspect-[4/3]">
 <motion.div animate={{y:[0,-6,0]}} transition={{repeat:Infinity,duration:6,ease:'easeInOut'}} className="absolute inset-0">
  <div className="absolute left-[9%] right-[9%] top-[2%] bottom-[40%] bg-warm shadow-md px-5 pt-4 overflow-hidden" style={{transform:'rotate(1.5deg)'}}>
   <p className="font-hand text-wine text-xl leading-6">to someone, somewhere.</p>
   <div className="mt-2 space-y-[9px] opacity-40">{[90,100,70,95].map((w,i)=><div key={i} className="h-px bg-ink" style={{width:w+'%'}}/>)}</div></div>
  <svg viewBox="0 0 520 390" className="absolute inset-0 w-full h-full drop-shadow-[0_18px_28px_rgba(36,35,33,.18)]">
   <rect x="10" y="90" width="500" height="290" fill="#FFFCF7"/><path d="M10 380L260 220 510 380" fill="#EFE8DA"/><path d="M10 90L260 270 510 90V380H10z" fill="none"/>
   <path d="M10 90L260 290 510 90" stroke="#E7DFD2" strokeWidth="2" fill="#F7F3EB"/><rect x="10" y="90" width="500" height="290" fill="none" stroke="#E7DFD2"/></svg>
  <div className="absolute right-[8%] top-[34%] w-[72px] bg-oat border-2 border-dashed border-taupe p-1.5 rotate-3"><div className="bg-wine/90 h-14 grid place-items-center lbl text-ivory text-[8px] text-center">UNSENT<br/>2026</div></div>
  <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2">{sealed&&<motion.div initial={{scale:0}} animate={{scale:1}} transition={{delay:.9,type:'spring'}}><Seal s={78}/></motion.div>}</div>
 </motion.div></motion.div>)}
export function Nav(){const [o,setO]=useState(false),[sc,setSc]=useState(false),[ig,setIg]=useState<string|null>(null),loc=useLocation();
 useEffect(()=>{const f=()=>setSc(scrollY>40);addEventListener('scroll',f);api('/api/config').then(c=>setIg(c.instagram)).catch(()=>{});return()=>removeEventListener('scroll',f)},[]);useEffect(()=>setO(false),[loc]);
 const L=[['/#departments','Departments'],['/archive','The Archive'],['/story','Our Story']];
 return <><header className={`sticky top-0 z-40 border-b border-ink/15 transition ${sc?'bg-ivory/90 backdrop-blur':'bg-ivory'}`}><div className="max-w-[1400px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between">
  <Link to="/" aria-label="unsent. home"><Wordmark/></Link>
  <nav className="hidden md:flex items-center gap-9 text-sm">{L.map(([h,t])=><a key={t} href={h} className="hover:text-wine">{t}</a>)}
   {ig&&<a href={ig} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18}/></a>}<Link to="/write" className="btn !py-2.5">Write a Letter</Link></nav>
  <button className="md:hidden" onClick={()=>setO(true)} aria-label="Open menu"><Menu/></button></div></header><InAppBanner/>
  {o&&<motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 z-[60] bg-ivory p-8 flex flex-col"><button className="self-end" onClick={()=>setO(false)} aria-label="Close menu"><X size={28}/></button>
   <div className="flex-1 flex flex-col justify-center gap-3">{[...L,['/write','Write a Letter']].map(([h,t],i)=><motion.a key={t} href={h} initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.08*i}} className="h-serif text-4xl italic border border-ink/25 px-5 py-4 active:border-wine active:text-wine transition-colors">{t}</motion.a>)}</div></motion.div>}</>}
export function Footer(){const [ig,setIg]=useState<string|null>(null);useEffect(()=>{api('/api/config').then(c=>setIg(c.instagram)).catch(()=>{})},[]);
 return <footer className="bg-ink text-ivory mt-24"><div className="max-w-[1400px] mx-auto px-5 md:px-10 py-16 grid md:grid-cols-12 gap-10">
  <div className="md:col-span-6"><Wordmark size="text-[clamp(4rem,10vw,9rem)]" light/><p className="lbl mt-4 text-taupe">For everything left unsaid.</p><p className="font-hand text-2xl text-taupe mt-8">Not everything needs to be sent.</p></div>
  <div className="md:col-span-3 flex flex-col gap-2 text-sm"><a href="/#departments">Departments</a><Link to="/write">Write a Letter</Link><Link to="/archive">The Archive</Link><Link to="/story">Our Story</Link></div>
  <div className="md:col-span-3 flex flex-col gap-2 text-sm"><Link to="/story#privacy">Privacy Policy</Link><Link to="/story#guidelines">Community Guidelines</Link><Link to="/suggestions">Suggestion Box</Link>{ig&&<a href={ig} target="_blank" rel="noreferrer">Instagram</a>}</div></div>
  <div className="border-t border-ivory/15 py-5 text-center lbl text-taupe">© 2026 The Unsent Department</div></footer>}

export const fmtIST=(s:string)=>new Date(s.replace(' ','T')+(s.includes('T')?'':'Z')).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true})+' IST';

export const isInApp=()=>/Instagram|FBAN|FBAV|FB_IAB|Snapchat|Line\//i.test(navigator.userAgent);
export function InAppBanner(){if(!isInApp())return null;const a=/Android/i.test(navigator.userAgent),intent=`intent://${location.host}${location.pathname}${location.search}#Intent;scheme=${location.protocol.replace(':','')};package=com.android.chrome;end`;
 return <div className="bg-wine text-ivory text-sm px-4 py-3 text-center">Instagram's browser blocks downloads. {a?<a href={intent} className="underline font-medium">Open in Chrome</a>:<span>Tap <b>⋯</b> then <b>Open in browser</b></span>} to download your PDF and receipt.</div>}
