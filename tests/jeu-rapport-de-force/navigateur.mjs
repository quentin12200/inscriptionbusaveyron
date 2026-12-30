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
    // Dans l'histoire de départ, on peut revenir en arrière sans rien perdre
    const toucher = async (id) => { await page.tap(`#f-choix button[data-id="${id}"]`); await page.waitForTimeout(600); };
    await page.evaluate(() => localStorage.setItem('rapport-de-force-partie', 'ancienne partie'));
    await page.tap('#b-commencer');
    await page.waitForTimeout(1000);
    const premiere = await page.textContent('#f-titre');
    await toucher('suite');
    await toucher('retour');
    if (await page.textContent('#f-titre') !== premiere) throw new Error('« Page précédente » ne revient pas');
    await toucher('retour');
    if (!await page.isVisible('#accueil')) throw new Error('on ne revient pas à l’accueil');
    if (await page.evaluate(() => localStorage.getItem('rapport-de-force-partie')) !== 'ancienne partie') throw new Error('revenir en arrière a effacé la partie enregistrée');
    console.log('✔ l’histoire permet de revenir en arrière, sans rien effacer');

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

    // ---------- L'union locale ----------
    await page.tap('#b-pause');
    await page.tap('#b-accueil');
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    await page.tap('#vue-ul');
    await page.waitForURL(/vue=ul/);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    const korvane = await page.evaluate(() => localStorage.getItem('rapport-de-force-partie'));
    if (!korvane || korvane === 'ancienne partie') throw new Error('la partie de Korvane n’est pas enregistrée');
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await toucher('retour');
    if (!await page.isVisible('#accueil')) throw new Error('union locale : on ne revient pas à l’accueil');
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    console.log('✔ l’union locale démarre');

    // Le rond sous le pouce fait avancer Rémi
    const depart = await page.evaluate(() => window.__jeu.foule.joueur.z);
    const rond = await page.locator('#manche').boundingBox();
    await page.mouse.move(rond.x + rond.width / 2, rond.y + rond.height / 2);
    await page.mouse.down();
    await page.mouse.move(rond.x + rond.width / 2, rond.y + 4);
    await page.waitForTimeout(3000);
    await page.mouse.up();
    if (depart - await page.evaluate(() => window.__jeu.foule.joueur.z) < 0.5) throw new Error('union locale : le rond ne fait pas avancer');

    // Toute une année : on écoute chaque demande, puis on clôt la semaine
    for (let semaine = 1; semaine <= 4; semaine++) {
        const attente = await page.evaluate(() => window.__jeu.union.enAttente().map((d) => d.qui));
        for (const qui of attente) {
            await page.evaluate((nom) => { const j = window.__jeu, ag = j.gens.get(nom); ag.x = ag.aller[0]; ag.z = ag.aller[1]; Object.assign(j.foule.joueur, { x: ag.x + 0.9, z: ag.z + 0.9, vx: 0, vz: 0 }); }, qui);
            // Deux images d'abord : sur une machine lente, le bouton montre encore l'instant d'avant
            await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
            try {
                await page.waitForFunction(() => !window.__jeu.ui.fiche && !document.querySelector('#b-agir').hidden, null, { timeout: 30000 });
                await page.tap('#b-agir');
            } catch (e) {
                console.log('union locale, semaine', semaine, qui, await page.evaluate(() => JSON.stringify({ fenetre: window.__jeu.ui.fiche?.titre, attente: window.__jeu.union.enAttente().map((d) => d.qui), place: [window.__jeu.foule.joueur.x, window.__jeu.foule.joueur.z] })));
                throw e;
            }
            await page.waitForSelector('#f-choix button', { timeout: 30000 });
            await passer();
        }
        await page.tap('#b-actions');
        await toucher('clore');
        await toucher('ok');
        if (semaine < 4) await passer();
    }
    if (!(await page.textContent('#f-titre')).startsWith('Le congrès')) throw new Error('union locale : pas de congrès au bout de quatre semaines');
    await toucher('ok');
    console.log('✔ une année entière à l’union locale, jusqu’au congrès');

    await page.reload();
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    await page.tap('#b-continuer');
    await page.waitForTimeout(800);
    if (!await page.evaluate(() => window.__jeu.union.fini)) throw new Error('union locale : la reprise ne retrouve pas l’année');
    if (await page.evaluate(() => localStorage.getItem('rapport-de-force-partie')) !== korvane) throw new Error('l’union locale a touché la partie de Korvane');
    console.log('✔ l’union locale se reprend, sans toucher à la partie de Korvane');
} catch (e) {
    echec = e.message;
}
await navigateur.close();
serveur.close();
if (erreurs.length) console.log('✘ erreurs dans la page :\n' + [...new Set(erreurs)].join('\n'));
if (echec) console.log('✘ ' + echec);
if (!erreurs.length && !echec) console.log('✔ aucune erreur dans la console');
process.exit(erreurs.length || echec ? 1 : 0);
