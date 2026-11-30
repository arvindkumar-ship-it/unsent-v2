import express from 'express';import helmet from 'helmet';import rateLimit from 'express-rate-limit';import session from 'express-session';
import {DatabaseSync} from 'node:sqlite';import bcrypt from 'bcryptjs';import {z} from 'zod';import crypto from 'crypto';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const __dirname=path.dirname(fileURLToPath(import.meta.url));const ROOT=path.join(__dirname,'..');const DATA=process.env.DATA_DIR||ROOT;fs.mkdirSync(DATA,{recursive:true});
export const db=new DatabaseSync(path.join(DATA,'unsent.db'));db.exec('PRAGMA journal_mode = WAL');db.exec('PRAGMA foreign_keys = ON');
const tx=fn=>{db.exec('BEGIN');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
const migrations=[`
CREATE TABLE letters(id INTEGER PRIMARY KEY AUTOINCREMENT,archive_id TEXT NOT NULL UNIQUE,department TEXT NOT NULL,title TEXT,recipient TEXT,body TEXT NOT NULL,mood TEXT,publish_consent INTEGER NOT NULL DEFAULT 0,is_read INTEGER NOT NULL DEFAULT 0,shortlisted INTEGER NOT NULL DEFAULT 0,rejected INTEGER NOT NULL DEFAULT 0,published INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE public_letters(archive_id TEXT PRIMARY KEY REFERENCES letters(archive_id) ON DELETE CASCADE,department TEXT NOT NULL,title TEXT,body TEXT NOT NULL,published_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE admins(id INTEGER PRIMARY KEY,admin_id TEXT UNIQUE NOT NULL,hash TEXT NOT NULL,must_change INTEGER NOT NULL DEFAULT 1);
CREATE TABLE questions(id INTEGER PRIMARY KEY AUTOINCREMENT,text TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE sessions(sid TEXT PRIMARY KEY,sess TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX idx_letters_created ON letters(created_at);`,`ALTER TABLE letters ADD COLUMN is_private INTEGER NOT NULL DEFAULT 0;`,`DELETE FROM letters WHERE is_private=1;`,`CREATE TABLE suggestions(id INTEGER PRIMARY KEY AUTOINCREMENT,text TEXT NOT NULL,is_read INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL DEFAULT (datetime('now')));`];
const v=db.prepare('PRAGMA user_version').get().user_version;migrations.slice(v).forEach((m,i)=>{db.exec(m);db.exec(`PRAGMA user_version = ${v+i+1}`)});
if(!db.prepare('SELECT 1 FROM questions').get())db.prepare('INSERT INTO questions(text,active) VALUES(?,1)').run('What is something you wish you had said when you still had the chance?');
if(!db.prepare('SELECT 1 FROM admins').get()){const id='UD-'+crypto.randomBytes(3).toString('hex').toUpperCase(),pw=crypto.randomBytes(12).toString('base64url');
 db.prepare('INSERT INTO admins(admin_id,hash) VALUES(?,?)').run(id,bcrypt.hashSync(pw,12));
 console.log(`\n=========== FIRST-TIME ADMIN SETUP (shown once) ===========\n Admin ID : ${id}\n Password : ${pw}\n You must change this password after first login.\n ==========================================================\n`);}
const DEPTS=['almost-us','people-we-lost','dear-home','dear-myself','to-a-stranger','behind-closed-doors','the-good-things','the-last-goodbye'];
const MOODS=['Nostalgic','Grateful','Heartbroken','Hopeful','Confused','Relieved','Bittersweet','Uncertain'];
class Store extends session.Store{get(s,cb){const r=db.prepare('SELECT sess FROM sessions WHERE sid=? AND expires>?').get(s,Date.now());cb(null,r?JSON.parse(r.sess):null)}
 set(s,d,cb){db.prepare('INSERT OR REPLACE INTO sessions VALUES(?,?,?)').run(s,JSON.stringify(d),Date.now()+7*864e5);cb&&cb()}
 destroy(s,cb){db.prepare('DELETE FROM sessions WHERE sid=?').run(s);cb&&cb()}}
setInterval(()=>db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now()),36e5).unref();
const app=express();app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'","https://fonts.googleapis.com"],fontSrc:["'self'","data:","https://fonts.gstatic.com"],imgSrc:["'self'","data:","blob:"],scriptSrc:["'self'"],connectSrc:["'self'"],upgradeInsecureRequests:null}}}));
app.use(express.json({limit:'50kb'}));
app.use(session({name:'unsent.sid',secret:process.env.SESSION_SECRET||(()=>{const f=path.join(DATA,'.session-secret');if(!fs.existsSync(f))fs.writeFileSync(f,crypto.randomBytes(32).toString('hex'),{mode:0o600});return fs.readFileSync(f,'utf8')})(),resave:false,saveUninitialized:false,store:new Store(),
 cookie:{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true',maxAge:7*864e5}}));
const api=express.Router();app.use('/api',api);
const E=(res,c,m)=>res.status(c).json({error:m});
const submitLimit=rateLimit({windowMs:6e5,limit:10,standardHeaders:true,message:{error:'Too many letters in a short time. Please try again later.'}});
const loginLimit=rateLimit({windowMs:9e5,limit:8,message:{error:'Too many attempts. Try again later.'}});
const newId=()=>`UNS-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
api.get('/config',(q,r)=>r.json({instagram:process.env.INSTAGRAM_URL||null}));
api.get('/question',(q,r)=>{const x=db.prepare('SELECT id,text FROM questions WHERE active=1 ORDER BY id DESC LIMIT 1').get();r.json(x||{id:0,text:''})});
const Letter=z.object({department:z.enum(DEPTS),title:z.string().trim().max(120).optional(),recipient:z.string().trim().max(80).optional(),body:z.string().trim().min(20).max(3000),mood:z.enum(MOODS).optional().or(z.literal('')),publish:z.boolean(),agree:z.literal(true)});
api.post('/letters',submitLimit,(req,res)=>{if(req.body&&req.body.private===true){if(!z.object({private:z.literal(true),agree:z.literal(true)}).safeParse(req.body).success)return E(res,400,'Please confirm to continue.');
  for(let i=0;i<6;i++){try{const archiveId=newId();db.prepare("INSERT INTO letters(archive_id,department,body,is_private) VALUES(?,'','',1)").run(archiveId);return res.status(201).json({archiveId,publish:false,private:true,createdAt:new Date().toISOString()})}catch(e){if(!/constraint|unique/i.test(String(e.message)))break}}return E(res,500,'Could not save. Please try again.')}
 const p=Letter.safeParse(req.body);if(!p.success)return E(res,400,'Please check your letter: '+p.error.issues[0].message);const d=p.data;
 for(let i=0;i<6;i++){try{const archiveId=newId();db.prepare('INSERT INTO letters(archive_id,department,title,recipient,body,mood,publish_consent) VALUES(?,?,?,?,?,?,?)').run(archiveId,d.department,d.title||null,d.recipient||null,d.body,d.mood||null,d.publish?1:0);
  return res.status(201).json({archiveId,department:d.department,publish:d.publish,createdAt:new Date().toISOString()})}catch(e){if(!/constraint|unique/i.test(String(e.message)))break}}E(res,500,'Could not save your letter. Please try again.')});
api.get('/archive',(req,res)=>{const dept=DEPTS.includes(req.query.dept)?req.query.dept:null,q=String(req.query.q||'').slice(0,80),dir=req.query.sort==='asc'?'ASC':'DESC',lim=Math.min(+req.query.limit||9,12),off=Math.max(+req.query.offset||0,0);
 const w=['1=1'],a=[];if(dept){w.push('department=?');a.push(dept)}if(q){w.push('(title LIKE ? OR body LIKE ?)');a.push(`%${q}%`,`%${q}%`)}
 const total=db.prepare(`SELECT COUNT(*) c FROM public_letters WHERE ${w.join(' AND ')}`).get(...a).c;
 const items=db.prepare(`SELECT archive_id,department,title,substr(body,1,240) excerpt,length(body)>240 truncated,published_at FROM public_letters WHERE ${w.join(' AND ')} ORDER BY published_at ${dir} LIMIT ? OFFSET ?`).all(...a,lim,off);res.json({items,total})});
api.get('/archive/:id',(q,r)=>{const x=db.prepare('SELECT archive_id,department,title,body,published_at FROM public_letters WHERE archive_id=?').get(q.params.id);x?r.json(x):E(r,404,'Letter not found')});
const subLimit=rateLimit({windowMs:6e5,limit:5,standardHeaders:true,message:{error:'Too many suggestions. Please try again later.'}});
api.post('/suggestions',subLimit,(req,res)=>{const p=z.object({text:z.string().trim().min(10).max(1000)}).safeParse(req.body);if(!p.success)return E(res,400,'Suggestion must be 10 to 1000 characters.');db.prepare('INSERT INTO suggestions(text) VALUES(?)').run(p.data.text);res.status(201).json({ok:true})});
// ---- admin
const A=express.Router();api.use('/admin',A);
A.post('/login',loginLimit,(req,res)=>{const a=db.prepare('SELECT * FROM admins WHERE admin_id=?').get(String(req.body.adminId||'').trim());
 const ok=bcrypt.compareSync(String(req.body.password||''),a?a.hash:'$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi');if(!a||!ok)return E(res,401,'Invalid Admin ID or password.');
 req.session.regenerate(()=>{req.session.adminId=a.id;res.json({mustChange:!!a.must_change})})});
const guard=(req,res,next)=>{const a=req.session.adminId&&db.prepare('SELECT id,admin_id,must_change FROM admins WHERE id=?').get(req.session.adminId);if(!a)return E(res,401,'Unauthorized');req.admin=a;next()};
A.post('/logout',(q,r)=>q.session.destroy(()=>{r.clearCookie('unsent.sid');r.json({ok:true})}));
A.get('/me',guard,(q,r)=>r.json({adminId:q.admin.admin_id,mustChange:!!q.admin.must_change}));
A.post('/password',guard,(req,res)=>{const p=z.object({current:z.string(),next:z.string().min(10).max(100)}).safeParse(req.body);if(!p.success)return E(res,400,'New password must be at least 10 characters.');
 const a=db.prepare('SELECT hash FROM admins WHERE id=?').get(req.admin.id);if(!bcrypt.compareSync(p.data.current,a.hash))return E(res,400,'Current password is incorrect.');
 db.prepare('UPDATE admins SET hash=?,must_change=0 WHERE id=?').run(bcrypt.hashSync(p.data.next,12),req.admin.id);res.json({ok:true})});
const gate=(q,r,n)=>q.admin.must_change?E(r,403,'Change your password first.'):n();
A.use(guard,gate);
A.get('/stats',(q,r)=>{const c=s=>db.prepare(`SELECT COUNT(*) c FROM letters WHERE ${s}`).get().c;
 const byDept=db.prepare('SELECT department d,COUNT(*) n FROM letters WHERE is_private=0 GROUP BY department ORDER BY n DESC').all();
 const rows=db.prepare("SELECT date(created_at,'+330 minutes') d,COUNT(*) n FROM letters WHERE created_at>=datetime('now','+330 minutes','-6 days','start of day','-330 minutes') GROUP BY d").all();const m=Object.fromEntries(rows.map(x=>[x.d,x.n]));
 const trend=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()+19800000-(6-i)*864e5).toISOString().slice(0,10);return{day:d.slice(5),n:m[d]||0}});
 r.json({total:c('1=1'),today:c("date(created_at,'+330 minutes')=date('now','+330 minutes')"),unread:c('is_read=0'),shortlisted:c('shortlisted=1'),consent:c('publish_consent=1'),published:c('published=1'),top:byDept[0]?.d||null,byDept,trend})});
A.get('/letters',(req,res)=>{const w=['1=1'],a=[],f=req.query.filter;
 if(f==='unread')w.push('is_read=0');if(f==='shortlisted')w.push('shortlisted=1');if(f==='published')w.push('published=1');if(f==='rejected')w.push('rejected=1');
 if(DEPTS.includes(req.query.dept)){w.push('department=?');a.push(req.query.dept)}const q=String(req.query.q||'').slice(0,80);if(q){w.push('(archive_id LIKE ? OR title LIKE ? OR body LIKE ?)');a.push(`%${q}%`,`%${q}%`,`%${q}%`)}
 res.json(db.prepare(`SELECT * FROM letters WHERE ${w.join(' AND ')} ORDER BY created_at DESC LIMIT 300`).all(...a))});
A.patch('/letters/:id',(req,res)=>{const p=z.object({is_read:z.boolean().optional(),shortlisted:z.boolean().optional(),rejected:z.boolean().optional()}).safeParse(req.body);if(!p.success)return E(res,400,'Bad request');
 for(const [k,val] of Object.entries(p.data))db.prepare(`UPDATE letters SET ${k}=? WHERE id=?`).run(val?1:0,req.params.id);res.json({ok:true})});
A.post('/letters/:id/publish',(req,res)=>{const l=db.prepare('SELECT * FROM letters WHERE id=?').get(req.params.id);if(!l)return E(res,404,'Not found');if(!l.publish_consent)return E(res,400,'This author did not consent to publication.');
 const p=z.object({title:z.string().trim().max(120).optional(),body:z.string().trim().min(20).max(3000)}).safeParse(req.body);if(!p.success)return E(res,400,'Public text must be 20–3000 characters.');
 tx(()=>{db.prepare('INSERT INTO public_letters(archive_id,department,title,body) VALUES(?,?,?,?) ON CONFLICT(archive_id) DO UPDATE SET title=excluded.title,body=excluded.body').run(l.archive_id,l.department,p.data.title||null,p.data.body);db.prepare('UPDATE letters SET published=1,rejected=0 WHERE id=?').run(l.id)});res.json({ok:true})});
A.post('/letters/:id/unpublish',(req,res)=>{const l=db.prepare('SELECT archive_id FROM letters WHERE id=?').get(req.params.id);if(!l)return E(res,404,'Not found');tx(()=>{db.prepare('DELETE FROM public_letters WHERE archive_id=?').run(l.archive_id);db.prepare('UPDATE letters SET published=0 WHERE archive_id=?').run(l.archive_id)});res.json({ok:true})});
A.delete('/letters/:id',(req,res)=>{const l=db.prepare('SELECT archive_id FROM letters WHERE id=?').get(req.params.id);if(!l)return E(res,404,'Not found');tx(()=>{db.prepare('DELETE FROM public_letters WHERE archive_id=?').run(l.archive_id);db.prepare('DELETE FROM letters WHERE id=?').run(req.params.id)});res.json({ok:true})});
A.get('/suggestions',(q,r)=>r.json(db.prepare('SELECT * FROM suggestions ORDER BY id DESC LIMIT 300').all()));
A.patch('/suggestions/:id',(req,res)=>{const p=z.object({is_read:z.boolean()}).safeParse(req.body);if(!p.success)return E(res,400,'Bad request');db.prepare('UPDATE suggestions SET is_read=? WHERE id=?').run(p.data.is_read?1:0,req.params.id);res.json({ok:true})});
A.delete('/suggestions/:id',(req,res)=>{db.prepare('DELETE FROM suggestions WHERE id=?').run(req.params.id);res.json({ok:true})});
A.get('/questions',(q,r)=>r.json(db.prepare('SELECT * FROM questions ORDER BY id DESC').all()));
A.post('/questions',(req,res)=>{const p=z.object({text:z.string().trim().min(10).max(220)}).safeParse(req.body);if(!p.success)return E(res,400,'Question must be 10–220 characters.');
 tx(()=>{db.prepare('UPDATE questions SET active=0').run();db.prepare('INSERT INTO questions(text,active) VALUES(?,1)').run(p.data.text)});res.json({ok:true})});
A.post('/questions/:id/activate',(req,res)=>{tx(()=>{db.prepare('UPDATE questions SET active=0').run();db.prepare('UPDATE questions SET active=1 WHERE id=?').run(req.params.id)});res.json({ok:true})});
api.use((q,r)=>E(r,404,'Not found'));
const dist=path.join(ROOT,'dist');if(fs.existsSync(dist)){app.use(express.static(dist));app.get('*',(q,r)=>r.sendFile(path.join(dist,'index.html')))}
app.use((err,q,r,n)=>{console.error(err);E(r,500,'Something went wrong.')});
const PORT=process.env.PORT||3001;app.listen(PORT,()=>console.log(`unsent. API on http://localhost:${PORT}`+(fs.existsSync(dist)?' (serving built site)':' (dev: open http://localhost:5173)')));
