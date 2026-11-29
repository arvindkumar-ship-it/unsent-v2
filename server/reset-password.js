import {DatabaseSync} from 'node:sqlite';import bcrypt from 'bcryptjs';import crypto from 'crypto';import path from 'path';import {fileURLToPath} from 'url';
const db=new DatabaseSync(path.join(process.env.DATA_DIR||path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),'unsent.db'));
const a=db.prepare('SELECT id FROM admins LIMIT 1').get();if(!a){console.log('No admin yet. Start the server once first (npm start), it creates one.');process.exit(1)}
const id='UD-'+crypto.randomBytes(3).toString('hex').toUpperCase(),pw=crypto.randomBytes(12).toString('base64url');
db.prepare('UPDATE admins SET admin_id=?,hash=?,must_change=1 WHERE id=?').run(id,bcrypt.hashSync(pw,12),a.id);db.prepare('DELETE FROM sessions').run();
console.log(`\nNEW Admin ID : ${id}\nNEW Password : ${pw}\n(You must change the password after login.)\n`);
