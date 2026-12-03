// Builds the "waking up" page for the Render Static Site.
// Usage: APP_URL=https://<your-web-service>.onrender.com node waking/build.mjs  -> waking/dist/index.html
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const app = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
if (!/^https?:\/\/[^\s'"<>\\]+$/.test(app)) {
  console.error('APP_URL must be set to the web service URL, e.g. https://unsent-v2.onrender.com');
  process.exit(1);
}
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace('__APP_URL__', app);
fs.mkdirSync(path.join(dir, 'dist'), {recursive: true});
fs.writeFileSync(path.join(dir, 'dist', 'index.html'), html);
console.log('waking page built for', app);
