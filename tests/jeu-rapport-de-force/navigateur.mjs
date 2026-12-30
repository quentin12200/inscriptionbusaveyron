// Ouvre le jeu dans un vrai navigateur, sur un écran de téléphone, et échoue à la moindre erreur.
// Variable facultative : THREE_DIR, un dossier « three » local, à la place du CDN.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const serveur = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(racine, path.normalize(p));
    if (!f.startsWith(path.join(racine, 'jeu-rapport-de-force')) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((ok) => serveur.once('listening', ok));

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await navigateur.newContext({ ...devices['iPhone 13'] })).newPage();
const erreurs = [];
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
page.on('response', (q) => { if (q.status() >= 400 && !q.url().endsWith('favicon.ico')) erreurs.push(`HTTP ${q.status()} ${q.url()}`); });
if (process.env.THREE_DIR) {
    await page.route('https://cdn.jsdelivr.net/npm/three@**', (route) => {
        const rel = new URL(route.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//, '');
        route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(process.env.THREE_DIR, rel)) });
    });
}

let echec = null;
try {
    await page.goto(`http://localhost:${serveur.address().port}/jeu-rapport-de-force/?graine=7`);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    const passer = async () => {
        for (let i = 0; i < 12 && await page.evaluate(() => !!window.__jeu.ui.fiche); i++) {
            await page.evaluate(() => { const u = window.__jeu.ui; u.choisir([u.fiche.choix.filter((c) => !c.bloque)[0].id]); });
            await page.waitForTimeout(500);
        }
    };
    await page.tap('#b-commencer');
    await page.waitForTimeout(1000);
    await passer();
    console.log('✔ la partie démarre');

    const avant = await page.evaluate(() => window.__jeu.foule.joueur.z);
    await page.keyboard.down('ArrowUp'); await page.waitForTimeout(4000); await page.keyboard.up('ArrowUp');
    if (Math.abs(await page.evaluate(() => window.__jeu.foule.joueur.z) - avant) < 0.5) throw new Error('le personnage n’avance pas');
    console.log('✔ le personnage se déplace');

    await page.evaluate(() => { const j = window.__jeu, p = j.partie.accessibles()[0]; j.ui.ouvrir(j.partie.dialogue(p.id)); });
    await page.waitForSelector('#f-choix button', { timeout: 30000 });
    await passer();
    console.log('✔ une conversation s’ouvre et se referme');

    for (const bouton of ['#b-syndicat', '#b-plan', '#b-reperes']) {
        await page.tap(bouton);
        await page.waitForTimeout(1500);
        await page.keyboard.press('Escape');
        await passer();
    }
    console.log('✔ le syndicat, le plan et les repères s’ouvrent');
} catch (e) {
    echec = e.message;
}
await navigateur.close();
serveur.close();
if (erreurs.length) console.log('✘ erreurs dans la page :\n' + [...new Set(erreurs)].join('\n'));
if (echec) console.log('✘ ' + echec);
if (!erreurs.length && !echec) console.log('✔ aucune erreur dans la console');
process.exit(erreurs.length || echec ? 1 : 0);
