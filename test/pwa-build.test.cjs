'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { execFileSync } = require('node:child_process');

test('la PWA mantiene las animaciones web, permite desactivarlas y versiona el service worker', () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'koluva-ledger-pwa-'));
  const tempResolved = path.resolve(tempRoot), tempBase = path.resolve(os.tmpdir()) + path.sep;
  assert.ok(tempResolved.startsWith(tempBase), 'La prueba solo puede borrar su carpeta temporal propia.');
  try {
    const publicDir = path.join(tempRoot, 'public'); fs.mkdirSync(publicDir);
    execFileSync(process.execPath, [path.resolve(__dirname, '../tools/build-pwa.cjs'), publicDir], { stdio: 'ignore' });
    const out = path.join(publicDir, 'ledger/app');
    const css = fs.readFileSync(path.join(out, 'css/app.css'), 'utf8');
    const app = fs.readFileSync(path.join(out, 'js/app.js'), 'utf8');
    const settings = fs.readFileSync(path.join(out, 'js/settings.js'), 'utf8');
    const sw = fs.readFileSync(path.join(out, 'sw.js'), 'utf8');
    const config = fs.readFileSync(path.join(out, 'js/config.js'), 'utf8');
    const version = config.match(/"version":"([^"]+)"/)[1];
    assert.match(css, /body button:not\(:disabled\):hover/);
    assert.match(css, /:root\[data-motion=off\] \*/);
    assert.doesNotMatch(css, /prefers-reduced-motion/);
    assert.match(app, /m === 'on' \|\| m === 'system'/);
    assert.doesNotMatch(settings, /L\.motionOn\(\) && !matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
    assert.match(sw, new RegExp('koluva-ledger-pwa-' + version + '-[a-f0-9]{12}'));
    assert.equal(JSON.parse(fs.readFileSync(path.join(out, 'manifest.webmanifest'), 'utf8')).scope, '/ledger/app/');
  } finally {
    fs.rmSync(tempResolved, { recursive: true, force: true });
  }
});
