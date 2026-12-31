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
    // Le mode automatique : on règle deux Rémi, les parties se jouent seules
    await page.tap('#b-auto');
    await page.check('#auto-reglages input[data-stage="1-renforcer"]');
    await page.selectOption('#auto-reglages select[data-reglage="0-approche"]', { label: 'Il propose tout de suite' });
    await page.tap('#auto-lancer');
    await page.waitForSelector('#auto-recit ol li', { timeout: 240000 });
    const comparaison = await page.evaluate(() => [...document.querySelectorAll('#auto-resultats tr')].map((tr) => [...tr.children].map((c) => c.textContent)));
    if (comparaison[0].join() !== ',Rémi A,Rémi B' || !comparaison.some(([nom, a, b]) => nom === 'Syndiqué·es à la fin' && Number(b) > Number(a))) throw new Error(`le mode automatique ne compare pas : ${JSON.stringify(comparaison)}`);
    await page.tap('#auto-fermer');
    if (await page.isVisible('#auto') || !await page.isVisible('#accueil')) throw new Error('le mode automatique ne se referme pas sur l’accueil');
    console.log('✔ le mode automatique joue les parties et compare deux Rémi');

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

    // La démarche des élections : les étapes s'ouvrent au doigt, l'une après l'autre
    const capture = async (nom) => { if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `${nom}.png`) }); };
    const garde = await page.evaluate(() => {
        const { partie, ui } = window.__jeu;
        const intacte = JSON.stringify(partie.exporter());
        Object.assign(partie, { niveau: 2, adherents: 9 });
        partie.faits.section = true;
        partie.zones = { montage: 6, maintenance: 3 };
        ui.ouvrir(partie.action('elections'));
        return intacte;
    });
    await page.waitForTimeout(600);
    await capture('demarche');
    await toucher('forces');
    await toucher('montage');
    await toucher('logistique');
    await page.tap('#f-choix button.valider');
    await page.waitForTimeout(600);
    if (!await page.evaluate(() => window.__jeu.partie.etapeFaite('forces') && window.__jeu.partie.demarche.cibles.join() === 'montage,logistique')) throw new Error('la première étape de la démarche n’est pas notée');
    await passer();
    await page.evaluate(() => { const { partie, ui } = window.__jeu; ui.ouvrir(partie.action('elections')); });
    await page.waitForTimeout(600);
    await capture('demarche-suite');
    if (await page.isVisible('#f-choix button[data-id="forces"]')) throw new Error('une étape faite reste proposée');
    await toucher('non');
    // On remet la partie comme elle était
    await page.evaluate((garde) => {
        const { partie } = window.__jeu;
        const d = JSON.parse(garde);
        for (const k of ['niveau', 'adherents', 'zones', 'faits', 'demarche', 'jour']) partie[k] = d[k];
    }, garde);
    console.log('✔ la démarche des élections se suit étape par étape');

    // À la souris : un clic au sol, Rémi s'y rend ; un glissé ne le fait pas partir
    const clic = (dx, dy) => page.evaluate(([x, y]) => {
        const s = document.getElementById('scene'), o = { pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true, clientX: innerWidth / 2 + x, clientY: innerHeight / 2 + y };
        s.setPointerCapture = () => {};
        s.dispatchEvent(new PointerEvent('pointerdown', o));
        s.dispatchEvent(new PointerEvent('pointerup', o));
    }, [dx, dy]);
    const position = () => page.evaluate(() => { const j = window.__jeu.foule.joueur; return [j.x, j.z]; });
    const avantClic = await position();
    await clic(70, 90);
    await page.waitForFunction(([x, z]) => Math.hypot(window.__jeu.foule.joueur.x - x, window.__jeu.foule.joueur.z - z) > 1, avantClic, { timeout: 90000 });
    console.log('✔ un clic à la souris déplace Rémi');

    // Sur une machine lente comme celle-ci, le jeu peut déjà les avoir coupés : on les redemande pour le contrôle
    await page.waitForFunction(() => window.__jeu.foule.figures, null, { timeout: 120000 });
    await page.evaluate(() => window.__jeu.foule.detailler(true));
    await page.waitForFunction(() => window.__jeu.foule.joueur.figure, null, { timeout: 120000 });
    const tenues = await page.evaluate(() => {
        const f = window.__jeu.foule;
        return { detailles: [...f.detailles].filter((a) => a.figure).length, remi: f.joueur.chasuble, chefs: f.agents.filter((a) => a.type === 'chef' && a.chasuble).length };
    });
    if (tenues.detailles < 5) throw new Error('les personnages détaillés manquent');
    if (!tenues.remi || tenues.chefs) throw new Error('le chasuble CGT n’est pas sur les bonnes personnes');
    await page.evaluate(() => window.__jeu.foule.detailler(false));
    console.log('✔ les personnages détaillés arrivent, Rémi en chasuble CGT');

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

    // Beaucoup de cartes : cinq camarades suivent Rémi, les autres restent dans leurs services
    await page.evaluate(() => {
        const p = window.__jeu.partie;
        Object.assign(p, { niveau: 2, interne: 90, adherents: 30, prochainEvenement: 1e9, prochaineReunion: 1e9, prochainIncident: 1e9, prochaineSection: 1e9, prochaineAssemblee: 1e9, syndicatPropose: true });
        p.faits.section = true;
    });
    await page.waitForTimeout(1500);
    await passer();
    const suivent = (n) => page.waitForFunction((x) => window.__jeu.foule.suiveurs.length === x, n, { timeout: 120000 });
    await suivent(5);
    console.log('✔ au quotidien, cinq camarades suivent Rémi');

    await page.waitForFunction(() => !document.querySelector('#n-courrier').hidden, null, { timeout: 30000 });
    const nonLus = Number(await page.textContent('#n-courrier'));
    await page.tap('#b-courrier');
    await toucher('premier');
    if (!(await page.textContent('#f-titre')).startsWith('Bravo')) throw new Error('le premier message ne s’ouvre pas');
    await toucher('ok');
    if (Number(await page.textContent('#n-courrier') || 0) !== nonLus - 1) throw new Error('le message lu compte encore');
    console.log('✔ la messagerie : l’union locale écrit, et le message se lit');

    // Le menu en onglets, puis l'assemblée : tout le monde arrive
    await page.tap('#b-actions');
    await page.tap('#f-choix button[data-onglet="🤝 Syndicat"]');
    await toucher('ag');
    await suivent(29);
    await page.waitForFunction(() => { const f = window.__jeu.foule; return f.suiveurs.every((a) => Math.hypot(a.x - f.joueur.x, a.z - f.joueur.z) < 12); }, null, { timeout: 180000 });
    await passer();
    await suivent(5);
    console.log('✔ pour une assemblée, tous les syndiqués arrivent, puis retournent au travail');

    // Un chef s'en prend à quelqu'un : tout le monde accourt
    await page.evaluate(() => { const p = window.__jeu.partie; p.alerteChef(); p.a_bloc(); });
    await suivent(29);
    await page.evaluate(() => { window.__jeu.partie.incident = null; });
    await page.waitForTimeout(1500);
    await passer();
    await suivent(5);
    console.log('✔ quand un chef s’en prend à quelqu’un, les syndiqués font bloc');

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
            // Une demande voisine a pu être traitée au passage : la liste se relit à chaque tour
            if (!await page.evaluate((nom) => window.__jeu.union.enAttente().some((d) => d.qui === nom), qui)) continue;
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

    // ---------- L'union départementale ----------
    const enregistreUL = await page.evaluate(() => localStorage.getItem('rapport-de-force-ul'));
    await page.goto(`http://localhost:${serveur.address().port}/jeu-rapport-de-force/?vue=ud`);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    const premier = await page.evaluate(() => window.__jeu.union.demandes()[0].qui);
    await page.evaluate((nom) => {
        const j = window.__jeu, ag = j.gens.get(nom);
        ag.x = ag.aller[0]; ag.z = ag.aller[1];
        Object.assign(j.foule.joueur, { x: ag.x + 0.9, z: ag.z + 0.9, vx: 0, vz: 0 });
    }, premier);
    await page.waitForFunction(() => document.getElementById('b-agir').textContent.includes('Écouter'), null, { timeout: 60000 });
    await page.tap('#b-agir');
    await page.waitForTimeout(800);
    await toucher('accompagner');
    if (await page.evaluate(() => window.__jeu.union.libres) !== 1) throw new Error('union départementale : la demande n’est pas prise en compte');
    await page.tap('#b-actions');
    await page.waitForTimeout(800);
    await toucher('clore');
    await page.waitForTimeout(800);
    if (!(await page.textContent('#f-genre')).includes('Le mois')) throw new Error('union départementale : le bilan n’est pas celui du mois');
    await passer();
    if (await page.evaluate(() => window.__jeu.union.semaine) !== 2) throw new Error('union départementale : le mois ne passe pas');
    if (await page.evaluate(() => localStorage.getItem('rapport-de-force-ul')) !== enregistreUL) throw new Error('union départementale : la sauvegarde de l’union locale a été touchée');
    console.log('✔ l’union départementale se joue et garde sa propre partie');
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
