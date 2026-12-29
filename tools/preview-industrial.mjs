import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const baseline = 'cc8fd7e';
const ports = {compare: 8130, original: 8131, industrial: 8132};
const documents = new Set(['index.html','privacy.html','style.css','script.js','robots.txt','sitemap.xml']);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
const git = args => execFileSync('git', args, {cwd:root, maxBuffer:32*1024*1024, windowsHide:true});
const cached = new Map();
for (const file of git(['ls-tree','-r','--name-only',baseline]).toString('utf8').trim().split('\n')) {
    if (documents.has(file) || file.startsWith('assets/')) cached.set(file, git(['show',`${baseline}:${file}`]));
}
const csp = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' http://127.0.0.1:8130; form-action 'none'";
function serve(original) {
    return http.createServer((req,res) => {
        try {
            const uri = new URL(req.url,'http://127.0.0.1');
            const file = decodeURIComponent(uri.pathname).replace(/^\/+/, '') || 'index.html';
            const absolute = path.resolve(root, file);
            if ((!documents.has(file) && !file.startsWith('assets/')) || !absolute.startsWith(root+path.sep) || file.split('/').some(part => part.startsWith('.') || part.includes('\\'))) {
                res.writeHead(404).end('Not found'); return;
            }
            const content = original ? cached.get(file) : (fs.existsSync(absolute) && fs.statSync(absolute).isFile() ? fs.readFileSync(absolute) : undefined);
            if (!content) {res.writeHead(404).end('Not found'); return;}
            res.writeHead(200, {'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':content.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':csp});
            res.end(req.method === 'HEAD' ? undefined : content);
        } catch {res.writeHead(400).end('Bad request');}
    });
}
const comparison = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ART SYSTEM GROUP - porównanie projektów</title><style>
*{box-sizing:border-box}body{margin:0;background:#111312;color:#f0efe9;font:14px system-ui}header{display:flex;align-items:center;gap:22px;padding:16px 24px;border-bottom:1px solid #4b5048;flex-wrap:wrap}strong{margin-right:auto}nav{display:flex;gap:12px;flex-wrap:wrap}a,button{color:inherit;font:inherit;padding:10px 14px;border:1px solid #737b6b;background:transparent;text-decoration:none;cursor:pointer}button[aria-pressed=true]{background:#f0efe9;color:#111312}a:focus-visible,button:focus-visible{outline:3px solid #6bbdff;outline-offset:3px}p{margin:0;color:#c7c9c1;font-size:12px}iframe{display:block;border:0;width:100%;height:calc(100vh - 130px);min-height:500px}.legend{padding:12px 24px;border-bottom:1px solid #4b5048;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}.legend a{border:0;padding:0;text-decoration:underline}@media(max-width:650px){header{padding:14px;gap:14px}strong{width:100%}button{font-size:12px}iframe{height:calc(100vh - 190px)}.legend{padding-inline:14px}}
</style></head><body><header><strong>ART SYSTEM GROUP / Porównanie</strong><nav aria-label="Wariant strony"><button type="button" data-version="industrial" aria-pressed="true">Industrial Premium</button><button type="button" data-version="original" aria-pressed="false">Obecna wersja</button></nav></header><div class="legend"><p id="status">Industrial Premium · lokalny projekt alternatywny</p><a id="separate" href="http://127.0.0.1:8132/" target="_blank" rel="noopener">Otwórz w osobnej karcie ↗</a></div><iframe title="Podgląd wybranej wersji strony ART SYSTEM GROUP" src="http://127.0.0.1:8132/"></iframe><script>
const variants={industrial:{port:8132,label:'Industrial Premium · lokalny projekt alternatywny'},original:{port:8131,label:'Obecna wersja · zachowany commit cc8fd7e'}};document.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const variant=variants[button.dataset.version];const url='http://127.0.0.1:'+variant.port+'/';document.querySelector('iframe').src=url;document.querySelector('#separate').href=url;document.querySelector('#status').textContent=variant.label;}));
</script></body></html>`;
const servers = [serve(true),serve(false),http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex,nofollow'});res.end(comparison);})];
for (const [i,key] of ['original','industrial','compare'].entries()) {
    await new Promise((resolve,reject)=>servers[i].once('error',reject).listen(ports[key],'127.0.0.1',resolve));
    console.log(`${key}: http://127.0.0.1:${ports[key]}/`);
}
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{servers.forEach(server=>server.close());});
