import {useEffect,useState} from 'react';import {Routes,Route,Link,useLocation} from 'react-router-dom';import {ArrowUpRight,Instagram} from 'lucide-react';
import {Nav,Footer,Envelope,Emblem,DEPTS,api,deptName,fmt,Wordmark} from './ui';import Write,{Receipt} from './Write';import {ArchivePage,LetterPage} from './Archive';import {AdminLogin,AdminDashboard} from './Admin';import Suggestions from './Suggestions';import InAppGate,{shouldShowGate} from './InAppGate';
function Home(){const [q,setQ]=useState('');const [items,setItems]=useState<any[]>([]);const [ig,setIg]=useState<string|null>(null);
 useEffect(()=>{api('/api/question').then(d=>setQ(d.text)).catch(()=>{});api('/api/archive?limit=3').then(d=>setItems(d.items)).catch(()=>{});api('/api/config').then(c=>setIg(c.instagram)).catch(()=>{})},[]);
 const spans=['md:col-span-7','md:col-span-5','md:col-span-4','md:col-span-4','md:col-span-4','md:col-span-8','md:col-span-4','md:col-span-8'];
 const tones=['bg-warm','bg-oat','bg-wine text-ivory','bg-sage/30','bg-oat','bg-warm','bg-wine text-ivory','bg-sage/30'];
 const words=['UNSAID WORDS','UNFINISHED STORIES','UNWRITTEN GOODBYES','UNFORGOTTEN PEOPLE'];
 return <>
 <div className="bg-ink text-ivory text-center py-2 lbl">THE DEPARTMENT IS NOW OPEN — EST. 2026 ✉</div>
 <Nav/>
 <section className="max-w-[1400px] mx-auto px-5 md:px-10 pt-14 md:pt-24 grid md:grid-cols-12 gap-10 items-center">
  <div className="md:col-span-7"><p className="lbl text-wine mb-6">An independent archive of human emotions</p>
   <h1 className="h-serif text-[clamp(2.75rem,8.4vw,7rem)]">Some words were<br/>never meant<br/>to <em className="text-wine">reach.</em></h1>
   <p className="mt-8 max-w-md text-lg text-ink/80">But they deserve somewhere to belong. A little corner of the internet for everything you never got to say.</p>
   <div className="mt-8 flex flex-wrap gap-3"><Link to="/write" className="btn">Write an unsent letter</Link><a href="#departments" className="btn btn2">Explore the departments</a></div>
   <p className="lbl mt-5 text-ink/60">No names. No accounts. Just words.</p></div>
  <div className="md:col-span-5"><Envelope/></div></section>
 <div className="border-y border-ink/20 mt-20 py-4 overflow-hidden"><div className="marq">{[0,1,2,3].map(k=><span key={k} className="h-serif italic text-3xl md:text-4xl whitespace-nowrap">{words.map(w=><span key={w} className="mx-6">{w} <span className="text-wine">•</span></span>)}</span>)}</div></div>
 <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-24 grid md:grid-cols-12 gap-10">
  <h2 className="h-serif text-5xl md:text-7xl md:col-span-7">Everyone has something they <em className="text-wine">never said.</em></h2>
  <div className="md:col-span-4 md:col-start-9 self-end"><p className="text-lg text-ink/80">An apology that arrived too late. A friendship that quietly ended. A feeling that never found its words. The Unsent Department is a place for all of it.</p><p className="font-hand text-3xl text-wine mt-6 -rotate-2">you can leave it here.</p></div></section>
 <section id="departments" className="max-w-[1400px] mx-auto px-5 md:px-10 scroll-mt-20">
  <div className="flex flex-wrap justify-between items-end gap-4 border-b border-ink/20 pb-6 mb-8"><h2 className="h-serif text-5xl md:text-6xl">Where do your words <em className="text-wine">belong?</em></h2><p className="max-w-xs text-ink/70">Different feelings. Different departments. Find somewhere for yours.</p></div>
  <div className="grid md:grid-cols-12 gap-4">{DEPTS.map((d,i)=><Link key={d.slug} to={`/write?d=${d.slug}`} className={`group relative p-7 min-h-[250px] flex flex-col justify-between overflow-hidden border border-ink/10 transition hover:-translate-y-1 hover:shadow-xl ${spans[i]} ${tones[i]}`}>
   <div className="flex justify-between"><span className="lbl">DEPT. {d.n}</span><d.Icon strokeWidth={1} size={i%3===0?84:56} className="opacity-50 group-hover:rotate-6 transition"/></div>
   <div><h3 className="h-serif text-4xl italic">{d.name}</h3><p className="mt-2 text-sm opacity-80 max-w-sm">{d.blurb}</p><p className="font-hand text-xl mt-3 opacity-90">“{d.prompt}”</p></div>
   <ArrowUpRight className="absolute bottom-6 right-6 transition group-hover:translate-x-1 group-hover:-translate-y-1"/></Link>)}</div></section>
 <section className="bg-wine text-ivory mt-24 py-24 px-5 md:px-10 text-center"><p className="lbl text-ivory/70">The Sunday Question — Issue No. 001</p>
  <h2 className="h-serif italic text-4xl md:text-7xl max-w-5xl mx-auto mt-8">{q||'…'}</h2><Link to="/write?d=dear-myself" className="inline-block mt-10 border border-ivory px-7 py-3.5 hover:bg-ivory hover:text-wine transition">Leave your answer</Link></section>
 <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-24"><div className="flex justify-between items-end border-b border-ink/20 pb-5"><h2 className="h-serif text-5xl">From the Archive</h2><Link to="/archive" className="lbl underline">View all</Link></div>
  {items.length?<div className="grid md:grid-cols-3 gap-6 mt-10">{items.map(l=><Link key={l.archive_id} to={`/archive/${l.archive_id}`} className="bg-warm p-8 border-t-2 border-wine shadow-sm hover:shadow-lg transition block"><p className="lbl text-wine">{l.archive_id}</p><p className="lbl text-ink/60 mt-1">{deptName(l.department)} · {fmt(l.published_at)}</p><p className="font-serif text-2xl mt-5 leading-snug whitespace-pre-line">{l.excerpt}{l.truncated?'…':''}</p><p className="lbl mt-6 underline">Read full letter</p></Link>)}</div>
  :<p className="font-serif italic text-3xl text-ink/50 mt-12">The archive is quietly waiting for its first published letter.</p>}</section>
 <section className="max-w-[1400px] mx-auto px-5 md:px-10 grid md:grid-cols-3 gap-px bg-ink/20 border-y border-ink/20">{['Find your department.','Write what you never said.','Seal your letter.'].map((t,i)=><div key={t} className="bg-ivory p-10"><p className="lbl text-wine">0{i+1}</p><h3 className="h-serif text-4xl mt-10">{t}</h3></div>)}</section>
 <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-24 text-center"><Emblem s={120}/><h2 className="h-serif text-5xl md:text-6xl mt-6">The words continue <em className="text-wine">beyond here.</em></h2>
  <p className="max-w-lg mx-auto mt-5 text-ink/75">Find selected letters, weekly questions and fragments of human stories on Instagram.</p>
  {ig?<a href={ig} target="_blank" rel="noreferrer" className="btn mt-8"><Instagram size={16}/> Follow on Instagram</a>:null}</section>
 <Footer/></>}
function Story(){const {hash}=useLocation();useEffect(()=>{hash&&document.querySelector(hash)?.scrollIntoView()},[hash]);
 const S=({id,t,children}:any)=><section id={id} className="grid md:grid-cols-12 gap-6 border-t border-ink/20 py-12 scroll-mt-20"><h2 className="h-serif text-4xl md:col-span-4 italic">{t}</h2><div className="md:col-span-7 space-y-4 text-lg text-ink/80">{children}</div></section>;
 return <><Nav/><div className="max-w-[1200px] mx-auto px-5 md:px-10 pt-16"><p className="lbl text-wine">Our Story</p><h1 className="h-serif text-[clamp(2.5rem,7vw,6rem)] mt-5 mb-16">We live in a world where everyone is talking, yet so much <em className="text-wine">remains unsaid.</em></h1>
 <S t="Why we exist"><p>The Unsent Department is an independent archive of the things people never said: apologies, goodbyes, confessions, gratitude. Writing them down can make them lighter.</p></S>
 <S t="What happens to your words"><p>Your letters stay yours. If you choose <b>Keep my letter private</b>, the text of your letter never reaches our server. It is not stored, and nobody can read it. Your only copy is the PDF you download.</p><p>If you choose <b>Allow anonymous publication</b>, your letter is saved so that a person can review it. It appears in the archive only after that review, and never with your name.</p></S>
 <S t="Our approach to anonymity"><p>You don't need an account and the sender is always “Anonymous”. We don't ask for your name. Please avoid real names, addresses or phone numbers. We make no promise of absolute anonymity or encryption.</p></S>
 <S t="Our publication philosophy"><p>Nothing is published automatically. Each letter is reviewed, may be lightly redacted, and carries only an archive number.</p></S>
 <S id="guidelines" t="Community guidelines"><p>No names, no harassment, no hate, no details that identify anyone. This is not a substitute for professional mental health support. If you are in crisis, please reach out to a local helpline or someone you trust.</p></S>
  <S id="privacy" t="Privacy policy"><p>Private letters are never stored . For letters you allow to be published, we store the letter. We use no tracking accounts. Admin sessions use a cookie; visitors get none.</p></S>
 <S t="Contact"><p>Write to the department via the Instagram link in the footer, once configured.</p></S></div><Footer/></>}
export default function App(){const {pathname}=useLocation();useEffect(()=>{if(!location.hash)scrollTo(0,0)},[pathname]);
 const [gate,setGate]=useState(()=>shouldShowGate(pathname));if(gate)return <InAppGate onStay={()=>setGate(false)}/>;
 return <Routes><Route path="/" element={<Home/>}/><Route path="/write" element={<><Nav/><Write/></>}/><Route path="/receipt/:id" element={<Receipt/>}/><Route path="/archive" element={<ArchivePage/>}/><Route path="/archive/:id" element={<LetterPage/>}/><Route path="/story" element={<Story/>}/><Route path="/suggestions" element={<Suggestions/>}/><Route path="/admin/login" element={<AdminLogin/>}/><Route path="/admin/dashboard" element={<AdminDashboard/>}/><Route path="*" element={<><Nav/><p className="h-serif text-6xl p-20">Nothing here. <Link to="/" className="text-wine italic">Go home.</Link></p></>}/></Routes>}
