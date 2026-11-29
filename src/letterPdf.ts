import {toPng,getFontEmbedCSS} from 'html-to-image';import {deptName} from './ui';
export const lastLetter={pages:[] as string[]};
const W=794,H=1123,LH=36,CW=558,LEFT=118,SIG='\u0000sig';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));
const SPRIG=`<svg width="70" height="70" viewBox="0 0 92 92" fill="none"><path d="M8 84C14 54 36 30 80 10" stroke="#929889" stroke-width="1.6"/><path d="M20 64c-10-2-14-10-14-17 9 0 14 7 14 17z" fill="#929889" opacity=".75"/><path d="M34 46c-8-4-10-12-8-19 8 3 12 11 8 19z" fill="#929889" opacity=".75"/><path d="M50 32c-5-7-4-14 0-19 6 5 6 13 0 19z" fill="#929889" opacity=".75"/><circle cx="66" cy="22" r="3.4" fill="#581D2B"/><circle cx="76" cy="14" r="2.6" fill="#581D2B"/><circle cx="58" cy="30" r="2.2" fill="#581D2B" opacity=".7"/></svg>`;
const HEART=`<svg width="170" height="18" viewBox="0 0 170 18"><path d="M4 9h68M98 9h68" stroke="#B5A89A" stroke-dasharray="2 4"/><path d="M85 16C75 9 76 3 80 3c2 0 4 2 5 4 1-2 3-4 5-4 4 0 5 6-5 13z" fill="#581D2B"/></svg>`;
const SEAL=`<svg width="74" height="74" viewBox="0 0 64 64"><path d="M32 3c6 0 9 5 15 6s9 7 8 13 5 9 3 15-9 9-12 14-8 8-14 7-9-6-15-8S6 44 7 38s-3-9 0-15 8-8 11-12S26 3 32 3z" fill="#581D2B"/><circle cx="32" cy="32" r="19" fill="none" stroke="#7a2e40" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Cormorant Garamond,serif" font-style="italic" font-size="30" fill="#e9c9cf">u</text></svg>`;
function splitLines(text:string):string[]{
 const host=document.createElement('div');host.style.cssText=`position:fixed;left:-10000px;top:0;width:${CW}px;font:italic 500 25px/${LH}px 'Cormorant Garamond',serif`;
 host.innerHTML=text.replace(/\r/g,'').split('\n').map(p=>`<div>${p.trim()?p.trim().split(/\s+/).flatMap(w=>w.match(/.{1,28}/gu)||[w]).map(w=>`<span>${esc(w)}</span>`).join(' '):'&nbsp;'}</div>`).join('');
 document.body.appendChild(host);const out:string[]=[];
 host.querySelectorAll(':scope>div').forEach(div=>{const sp=Array.from(div.querySelectorAll('span'));if(!sp.length){out.push('');return}let cur:string[]=[],last=-1;
  sp.forEach(s=>{const l=s.getBoundingClientRect().left;if(cur.length&&l<=last){out.push(cur.join(' '));cur=[]}cur.push(s.textContent||'');last=l});out.push(cur.join(' '))});
 host.remove();return out}
const mono=`font:400 12px/22px 'IBM Plex Mono',monospace`;
export async function makeLetterPdf(d:any):Promise<Blob>{
 await document.fonts.ready;await Promise.all(["italic 500 25px 'Cormorant Garamond'","500 30px Caveat","400 11px 'IBM Plex Mono'"].map(f=>document.fonts.load(f)));
 const date=new Date(d.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'}),dept=deptName(d.department);
 const h1=240+(d.title?56:0)+(d.to?44:0)+16,cap1=Math.floor((993-(72+h1))/LH),cap=Math.floor((993-120)/LH);
 const all=[...splitLines(d.body),'',SIG];const pages:string[][]=[all.splice(0,cap1)];while(all.length)pages.push(all.splice(0,cap));
 const N=pages.length,pub=d.mode==='private'?['PRIVACY','Private (only in this PDF)']:['PUBLICATION',d.mode==='publish'?'Permitted':'Unpublished'];
 const row=(k:string,v:string)=>`<div><span style="opacity:.55;display:inline-block;width:132px">${k}</span><span style="color:#581D2B">${esc(v)}</span></div>`;
 const line=(t:string)=>`<div style="height:${LH}px;border-bottom:1px solid #E7DFD2;white-space:pre;${t===SIG?"font:500 30px/36px Caveat,cursive;color:#581D2B;text-align:right":"font:italic 500 25px/36px 'Cormorant Garamond',serif;color:#242321"}">${t===SIG?'— Anonymous':esc(t)}</div>`;
 const html=pages.map((ls,i)=>{const first=i===0,top=first?72+h1:120,c=first?cap1:cap;
  const head=first?`<div style="position:absolute;left:${LEFT}px;top:72px;width:${CW}px;text-align:center"><div style="font:italic 500 66px/70px 'Cormorant Garamond',serif">unsent<span style="color:#581D2B">.</span></div><div style="font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.34em;margin-top:2px">THE DEPARTMENT</div></div><div style="position:absolute;left:${LEFT+(CW-170)/2}px;top:172px;width:170px;height:18px">${HEART.replace('<svg ','<svg style="display:block" ')}</div>
   <div style="position:absolute;left:${LEFT}px;top:206px;width:${CW}px;display:flex;justify-content:space-between;${mono}">${'<div>'+row('ARCHIVE NO.',d.archiveId)+row('DEPARTMENT',dept)+row('DATE',date)+row(pub[0],pub[1])+'</div>'}<div style="transform:rotate(-8deg)">${SEAL}</div></div>
   ${d.title?`<div style="position:absolute;left:${LEFT}px;top:312px;width:${CW}px;height:56px;font:italic 500 40px/48px 'Cormorant Garamond',serif;color:#581D2B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.title)}</div>`:''}
   ${d.to?`<div style="position:absolute;left:${LEFT}px;top:${312+(d.title?56:0)}px;width:${CW}px;height:44px;font:500 32px/40px Caveat,cursive;color:#581D2B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">To, ${esc(d.to)},</div>`:''}`
  :`<div style="position:absolute;left:${LEFT}px;top:70px;width:${CW}px;display:flex;justify-content:space-between;align-items:baseline"><span style="font:italic 500 30px/34px 'Cormorant Garamond',serif">unsent<span style="color:#581D2B">.</span></span><span style="font:400 11px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#929889">${esc(d.archiveId)} · ${esc(dept.toUpperCase())}</span></div>`;
  const corner=(s:string,pos:string)=>`<div style="position:absolute;${pos};transform:${s}">${SPRIG}</div>`;
  return `<div style="position:relative;width:${W}px;height:${H}px;background:#F7F3EB;overflow:hidden"><div style="position:absolute;inset:28px;border:2px solid #581D2B;border-radius:18px"></div><div style="position:absolute;inset:38px;border:1px dotted #B5A89A;border-radius:12px"></div>
   ${corner('none','top:42px;left:42px')}${corner('scaleX(-1)','top:42px;right:42px')}${corner('scaleY(-1)','bottom:42px;left:42px')}${corner('scale(-1,-1)','bottom:42px;right:42px')}${head}
   <div style="position:absolute;left:${LEFT}px;top:${top}px;width:${CW}px">${[...ls,...Array(Math.max(0,c-ls.length)).fill('')].map(line).join('')}</div>
   <div style="position:absolute;left:0;right:0;bottom:58px;text-align:center;font:400 10px/14px 'IBM Plex Mono',monospace;letter-spacing:.22em;color:#929889">THE UNSENT DEPARTMENT · EST. 2026 · ${i+1} / ${N}</div></div>`});
 lastLetter.pages=[];const host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0';document.body.appendChild(host);
 const {jsPDF}=await import('jspdf');const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});
 try{let css:string|undefined;for(let i=0;i<html.length;i++){host.innerHTML=html[i];const node=host.firstElementChild as HTMLElement;css=css??await getFontEmbedCSS(node);
  const img=await toPng(node,{pixelRatio:3,width:W,height:H,fontEmbedCSS:css});lastLetter.pages.push(img);if(i)pdf.addPage();pdf.addImage(img,'PNG',0,0,210,297,undefined,'FAST')}}finally{host.remove()}
 return pdf.output('blob')}
export async function downloadLetterPdf(d:any):Promise<string>{const url=URL.createObjectURL(await makeLetterPdf(d));const a=document.createElement('a');a.href=url;a.download=`unsent-${d.archiveId}.pdf`;document.body.appendChild(a);a.click();a.remove();return url}
