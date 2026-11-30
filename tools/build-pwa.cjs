'use strict';
// Genera la versión iPhone (PWA) de Ledger para koluva.com/ledger/app/. Uso: node tools/build-pwa.cjs [carpeta-del-sitio]
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), www = path.join(root, 'www');
const site = process.argv[2] || 'D:/KoluvaWork/koluvacorp/public', out = path.join(site, 'ledger/app'), v = require('../package.json').version;
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const copy = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(www)) { const rel = path.relative(www, f).split(path.sep).join('/'); if (rel === 'index.html' || /update-public\.json$/.test(rel) && false) continue; copy(f, path.join(out, rel)); }
// En el sitio público las animaciones siguen visibles aunque iOS informe "reducir movimiento".
// La preferencia explícita de Ledger en "desactivado" sí se respeta.
const cssFile = path.join(out, 'css', 'app.css'); let css = fs.readFileSync(cssFile, 'utf8');
const reducedMotion = /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/gi;
if (!reducedMotion.test(css)) throw Error('No se encontraron las reglas de movimiento del PWA; no se generará una versión incompleta.');
reducedMotion.lastIndex = 0;
let cleanCss = '', cssCursor = 0, media;
while ((media = reducedMotion.exec(css))) {
  cleanCss += css.slice(cssCursor, media.index);
  let depth = 1, end = reducedMotion.lastIndex;
  while (end < css.length && depth) { if (css[end] === '{') depth++; else if (css[end] === '}') depth--; end++; }
  if (depth) throw Error('Bloque de movimiento reducido incompleto en CSS.');
  cssCursor = end; reducedMotion.lastIndex = end;
}
css = cleanCss + css.slice(cssCursor);
css += '\n\nbody button:not(:disabled){transform-style:preserve-3d;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .28s,border-color .25s}\nbody button:not(:disabled):active{transform:scale(.975);transition-duration:.12s}\n@media(hover:hover) and (pointer:fine){body button:not(:disabled):hover{transform:perspective(900px) rotateX(2deg) rotateY(-2deg) translateY(-2px);box-shadow:0 8px 20px -13px #c8102e99}}\n';
fs.writeFileSync(cssFile, css);
const appJsFile = path.join(out, 'js', 'app.js'); let appJs = fs.readFileSync(appJsFile, 'utf8');
const prefersReducedMotion = "L.motionOn = () => { const m = S.state.settings.motion; return m === 'on' || (m === 'system' && !matchMedia('(prefers-reduced-motion: reduce)').matches); };";
if (!appJs.includes(prefersReducedMotion)) throw Error('No se encontró la preferencia de movimiento esperada; no se generará la PWA.');
appJs = appJs.replace(prefersReducedMotion, "L.motionOn = () => { const m = S.state.settings.motion; return m === 'on' || m === 'system'; };");
fs.writeFileSync(appJsFile, appJs);
const settingsFile = path.join(out, 'js', 'settings.js'); let settings = fs.readFileSync(settingsFile, 'utf8');
const systemCheck = " && !matchMedia('(prefers-reduced-motion: reduce)').matches";
if (!settings.includes(systemCheck)) throw Error('No se encontraron las comprobaciones de movimiento del PIN; no se generará una PWA incompleta.');
settings = settings.replaceAll(systemCheck, ''); fs.writeFileSync(settingsFile, settings);
let html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
html = html.replace('<meta name="color-scheme"', '<meta name="theme-color" content="#141416"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Ledger"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="color-scheme"');
html = html.replace('</body>', '<script src="pwa.js"></script>\n</body>');
html = html.replace(/((?:href|src)=["'])(?!\/|[a-z][a-z0-9+.-]*:|#)([^"']+)(["'])/gi, (_m, before, target, after) => `${before}/ledger/app/${target}${after}`);
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'pwa.js'), "if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/ledger/app/sw.js', { scope: '/ledger/app/' }).catch(function () {});\n");
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({ id: '/ledger/app/', name: 'Koluva Ledger', short_name: 'Ledger', description: 'Autogestión financiera local. Funciona sin conexión.', lang: 'es', start_url: '/ledger/app/', scope: '/ledger/app/', display: 'standalone', background_color: '#141416', theme_color: '#141416', icons: [{ src: '/ledger/app/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/ledger/app/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }, null, 2));
const assets = walk(out).filter(f => !/sw\.js$/.test(f)).sort();
const hash = crypto.createHash('sha256'); for (const f of assets) hash.update(path.relative(out, f).split(path.sep).join('/')).update(fs.readFileSync(f));
const build = hash.digest('hex').slice(0, 12);
const files = assets.map(f => '/ledger/app/' + path.relative(out, f).split(path.sep).join('/')); files.unshift('/ledger/app/');
fs.writeFileSync(path.join(out, 'sw.js'), `// Koluva Ledger (iPhone): caché para abrir sin conexión. Los datos del usuario viven en localStorage.\nconst CACHE = 'koluva-ledger-pwa-${v}-${build}';\nconst SHELL = ${JSON.stringify(files)};\nself.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));\nself.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('koluva-ledger-pwa-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));\nself.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/ledger/app/')) return; e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(ch => ch.put(r, c)); } return res; }).catch(() => caches.match('/ledger/app/')))); });\n`);
console.log('PWA Ledger lista:', out, files.length, 'archivos');
