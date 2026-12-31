// Jouer à plusieurs : un hôte et un·e invité·e dans deux navigateurs, puis deux camarades de plus sans écran,
// avec un service de mise en relation local.
// Variables facultatives : THREE_DIR (dossier « three »), PEERJS (fichier peerjs.min.js), à la place du CDN.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const exiger = createRequire(import.meta.url);
const { chromium, devices } = exiger('playwright');
const { PeerServer } = exiger('peer');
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
let service;
const relais = await new Promise((ok) => { service = PeerServer({ port: 0, path: '/', host: '127.0.0.1' }, ok); });
const abonnes = [];
service.on('connection', (c) => abonnes.push(c));
const PORT = relais.address().port;
const adresse = `http://localhost:${serveur.address().port}/jeu-rapport-de-force/`;

const navigateur = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
        // Sans cela, deux fenêtres d'une même machine sans réseau ne se trouvent pas
        '--disable-features=WebRtcHideLocalIpsWithMdns',
        // Un faux micro (il bipe), autorisé sans demander
        '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
});
const erreurs = [];
const appels = [];

// Pour la voix : garder la main sur les liaisons et sur les pistes du micro
function suivreLeSon() {
    const R = window.RTCPeerConnection, demander = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    window.__liaisons = [];
    window.__micros = [];
    window.RTCPeerConnection = class extends R { constructor(c) { super(c); window.__liaisons.push(this); } };
    navigator.mediaDevices.getUserMedia = async (c) => {
        if (window.__refus) throw new DOMException('essai', window.__refus);
        const flux = await demander(c);
        window.__micros.push(...flux.getTracks());
        return flux;
    };
}

async function ouvrir(nom) {
    const contexte = await navigateur.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
    await contexte.addInitScript((port) => { window.__relais = { host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } }; }, PORT);
    await contexte.addInitScript(suivreLeSon);
    const page = await contexte.newPage();
    page.on('console', (m) => { if (m.type() === 'error') erreurs.push(`${nom} : ${m.text()}`); });
    page.on('pageerror', (e) => erreurs.push(`${nom} : ${e.stack || e.message}`));
    page.on('request', (q) => { if (/peerjs/.test(q.url())) appels.push(nom); });
    const servir = (motif, fichier) => page.route(motif, (route) => route.fulfill({
        status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(fichier(route))
    }));
    if (process.env.THREE_DIR) await servir('https://cdn.jsdelivr.net/npm/three@**', (route) => path.join(process.env.THREE_DIR, new URL(route.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//, '')));
    if (process.env.PEERJS) await servir('https://cdn.jsdelivr.net/npm/peerjs@**', () => process.env.PEERJS);
    return page;
}

// Sur GitHub, sans carte graphique, charger un troisième jeu à côté des deux autres dépasse 110 s
const LENT = { timeout: 240000 };
const attendre = (page, fonction, arg) => page.waitForFunction(fonction, arg, LENT);
const titre = (page) => page.evaluate(() => window.__jeu.ui.fiche?.titre || '');
async function fermerTout(page) {
    for (let i = 0; i < 15 && await page.evaluate(() => !!window.__jeu.ui.fiche); i++) {
        await page.evaluate(() => { const u = window.__jeu.ui; u.choisir([u.fiche.choix.filter((c) => !c.bloque).at(-1).id]); });
        await page.waitForTimeout(700);
    }
}
// Toucher un bouton. Sur une machine lente, une fenêtre peut s'ouvrir juste avant : on dit laquelle,
// et on la ferme comme le ferait un joueur
async function toucher(page, bouton) {
    for (let i = 0; i < 5; i++) {
        try { return await page.tap(bouton, { timeout: 8000 }); } catch (e) {
            const titre = await page.evaluate(() => window.__jeu.ui.fiche?.titre || null);
            if (!titre) throw e;
            console.log(`  (une fenêtre s'était ouverte avant de toucher ${bouton} : « ${titre} »)`);
            await fermerTout(page);
        }
    }
    throw new Error(`impossible de toucher ${bouton} : des fenêtres se rouvrent sans cesse`);
}
// Se placer près de quelqu'un et appuyer sur le bouton d'action
async function parler(page, id) {
    await page.evaluate((qui) => { const j = window.__jeu, a = j.foule.nommes.get(qui); Object.assign(j.foule.joueur, { x: a.x + 1.2, z: a.z + 0.6, vx: 0, vz: 0 }); }, id);
    await attendre(page, () => document.querySelector('#b-agir').textContent.startsWith('💬') && !document.querySelector('#b-agir').hidden);
    // Le bouton suit la personne pendant que la caméra se pose : sans carte graphique, cela prend du temps
    await page.tap('#b-agir', LENT);
    // Un chef peut passer à ce moment-là : la conversation devient « pas ici ». On le laisse s’éloigner et on recommence
    await attendre(page, () => !!window.__jeu.ui.fiche);
    if (await titre(page) === 'Le chef est à deux pas') {
        await choisirDans(page, 'attendre');
        await attendre(page, () => !window.__jeu.ui.fiche);
        await page.waitForTimeout(3000);
        await parler(page, id);
    }
}
async function choisirDans(page, id) {
    await attendre(page, (i) => !!window.__jeu.ui.fiche?.choix.some((c) => c.id === i), id);
    await page.evaluate((i) => window.__jeu.ui.choisir([i]), id);
}

// Un·e camarade sans écran : la même liaison, les mêmes messages
let legers = null;
async function leger(nom) {
    if (!legers) {
        legers = await (await navigateur.newContext()).newPage();
        await legers.goto(`${adresse}style.css`);
        await legers.addScriptTag(process.env.PEERJS ? { path: process.env.PEERJS } : { url: 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js' });
        await legers.evaluate(() => { window.camarades = {}; });
    }
    await legers.evaluate(({ nom, port, code }) => {
        const pair = new window.Peer({ host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } });
        const moi = window.camarades[nom] = { pair, recus: [], place: null };
        pair.on('open', () => {
            const conn = moi.conn = pair.connect(code, { reliable: true });
            conn.on('data', (d) => { const m = JSON.parse(d); if (m.t !== 'pos' && m.t !== 'etat') moi.recus.push(m); });
            conn.on('open', () => conn.send(JSON.stringify({ t: 'bonjour', nom, zone: 'bureaux', cle: `essai-${nom}` })));
            // Donner des nouvelles, sinon la liaison est tenue pour perdue
            moi.veille = setInterval(() => conn.send(JSON.stringify(moi.place ? { t: 'pos', ...moi.place, yaw: 0 } : { t: 'veille' })), 1000);
        });
    }, { nom, port: PORT, code: new URL(await hote.inputValue('#i-lien')).searchParams.get('rejoindre') });
    const camarade = {
        recus: [],
        async attendre(t, combien = 1) {
            await legers.waitForFunction(([n, type, c]) => window.camarades[n].recus.filter((m) => m.t === type).length >= c, [nom, t, combien], LENT);
            camarade.recus = await legers.evaluate((n) => window.camarades[n].recus, nom);
            return camarade.recus.filter((m) => m.t === t)[combien - 1];
        },
        dire: (message) => legers.evaluate(([n, m]) => window.camarades[n].conn.send(JSON.stringify(m)), [nom, message]),
        aller: (x, z) => legers.evaluate(([n, p]) => { window.camarades[n].place = p; }, [nom, { x, z }]),
        async partir() {
            camarade.recus = await legers.evaluate((n) => window.camarades[n].recus, nom);
            await legers.evaluate((n) => { const c = window.camarades[n]; clearInterval(c.veille); c.conn?.close(); setTimeout(() => c.pair.destroy(), 500); }, nom);
        }
    };
    return camarade;
}

// Octets de voix reçus en une seconde et demie, pour chaque liaison audio ouverte
const voixRecue = (page) => page.evaluate(async () => {
    const liaisons = window.__liaisons.filter((l) => l.connectionState !== 'closed' && l.getTransceivers().length);
    const lire = () => Promise.all(liaisons.map(async (l) => {
        let octets = 0;
        (await l.getStats()).forEach((s) => { if (s.type === 'inbound-rtp' && s.kind === 'audio') octets += s.bytesReceived; });
        return octets;
    }));
    const avant = await lire();
    await new Promise((ok) => setTimeout(ok, 1500));
    return (await lire()).map((n, i) => n - avant[i]);
});
// Attendre d'entendre exactement « combien » voix, chacune sur une piste vivante
async function entendre(page, combien, quoi) {
    let recu = [];
    for (let i = 0; i < 60; i++) {
        recu = await voixRecue(page);
        const pistes = await page.evaluate(() => [...document.querySelectorAll('audio.v-audio')].filter((a) => a.srcObject?.getAudioTracks()[0]?.readyState === 'live' && !a.paused).length);
        if (recu.filter((n) => n > 0).length === combien && pistes >= combien) return;
        await page.waitForTimeout(500);
    }
    throw new Error(`${quoi} : ${combien} voix attendues, octets reçus ${JSON.stringify(recu)}`);
}

// Un·e camarade sans écran de jeu, avec la vraie voix (js/voix.js) : de quoi essayer à trois
async function legerParlant(nom) {
    const page = await (await navigateur.newContext()).newPage();
    await page.context().addInitScript(suivreLeSon);
    page.on('console', (m) => { if (m.type() === 'error') erreurs.push(`${nom} : ${m.text()}`); });
    page.on('pageerror', (e) => erreurs.push(`${nom} : ${e.stack || e.message}`));
    await page.goto(`${adresse}style.css`);
    await page.addScriptTag(process.env.PEERJS ? { path: process.env.PEERJS } : { url: 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js' });
    await page.evaluate(async ({ nom, port, code }) => {
        const { creerVoix } = await import('./js/voix.js');
        const reseau = { host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } };
        const pair = new window.Peer(reseau);
        pair.on('open', () => {
            const conn = window.conn = pair.connect(code, { reliable: true });
            const envoyer = (m) => conn.send(JSON.stringify(m));
            const voix = creerVoix({ glace: () => reseau.config, signaler: (a, s) => envoyer({ t: 'voix', a, s }), annoncer: (micro) => envoyer({ t: 'voix', micro }) });
            conn.on('data', (d) => {
                const m = JSON.parse(d);
                if (m.t !== 'voix') return;
                if (m.qui) voix.participants(m.moi, m.qui);
                else voix.signal(m.de, m.s);
            });
            conn.on('open', () => {
                envoyer({ t: 'bonjour', nom, zone: 'bureaux', cle: `essai-${nom}` });
                setInterval(() => envoyer({ t: 'veille' }), 1000);
            });
        });
    }, { nom, port: PORT, code: new URL(await hote.inputValue('#i-lien')).searchParams.get('rejoindre') });
    return page;
}

// Pour regarder à l'œil : CAPTURES=dossier
const photo = async (page, nom) => { if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `${nom}.png`) }); };

let echec = null;
let hote, invite;
try {
    hote = await ouvrir('hôte');
    await hote.goto(`${adresse}?graine=7`);
    await attendre(hote, () => window.jeuPret);
    if (appels.length) throw new Error('seul, le jeu contacte déjà le service de mise en relation');
    await hote.tap('#b-inviter');
    await attendre(hote, () => document.querySelector('#i-etat').textContent.startsWith('Le lien est prêt'));
    const lien = await hote.inputValue('#i-lien');
    if (!/\?rejoindre=rdf-[a-z0-9]{12}$/.test(lien)) throw new Error(`lien inattendu : ${lien}`);
    console.log('✔ le lien d’invitation est prêt, et rien n’était contacté avant de le demander');
    await photo(hote, '1-inviter');

    // Le fil avec le service coupe (sur téléphone : le temps d'envoyer le lien) : il se rattache
    const avantCoupure = abonnes.length;
    abonnes.at(-1).getSocket().close();
    for (let i = 0; i < 40 && abonnes.length === avantCoupure; i++) await hote.waitForTimeout(500);
    if (abonnes.length === avantCoupure) throw new Error('après une coupure, l’hôte ne se rattache pas au service');
    console.log('✔ après une coupure du service, l’hôte se rattache : le lien reste bon');

    invite = await ouvrir('invité');
    await invite.goto(lien);
    await attendre(invite, () => window.jeuPret);
    if (await invite.isVisible('#b-commencer') || await invite.isVisible('#b-inviter')) throw new Error('l’invité ne doit voir que « Rejoindre »');
    await invite.fill('#j-nom', 'Alice');
    await invite.selectOption('#j-zone', 'montage');
    await invite.tap('#b-rejoindre');
    await attendre(invite, () => document.querySelector('#j-etat').textContent.includes('pas encore lancé'));
    console.log('✔ l’invité attend tant que la partie n’est pas lancée');
    await photo(invite, '2-rejoindre');

    await hote.tap('#invitation button[data-fermer]');
    await hote.tap('#b-commencer');
    for (let i = 0; i < 10 && await hote.evaluate(() => window.__jeu.ui.fiche?.genre === 'histoire' || !window.__jeu.ui.fiche); i++) {
        await hote.evaluate(() => { const u = window.__jeu.ui; if (u.fiche) u.choisir([u.fiche.choix[0].id]); });
        await hote.waitForTimeout(700);
    }
    await attendre(invite, () => window.__jeu.etat.lance && window.__jeu.ui.fiche?.titre === 'Alice, syndiqué·e CGT');
    const depart = await hote.evaluate(() => ({ adherents: window.__jeu.partie.adherents, invites: window.__jeu.partie.invites }));
    if (depart.adherents !== 2 || depart.invites[0]?.nom !== 'Alice') throw new Error(`l’invité n’est pas compté : ${JSON.stringify(depart)}`);
    console.log('✔ la partie lancée, l’invité entre et compte comme syndiqué');
    await photo(invite, '3-bienvenue');
    await fermerTout(hote);
    await fermerTout(invite);

    const qui = await invite.evaluate(() => window.__jeu.partie.accessibles()[0].id);
    await parler(invite, qui);
    // La réponse attachée à un mot n’apparaît qu’une fois le mot relevé, chez l’invité aussi
    if (await invite.isVisible('#f-choix button[data-id="ecouter"]')) throw new Error('la réponse se lit avant qu’on ait relevé le mot');
    await invite.click('button.mot[data-mot="ecouter"]');
    await invite.click('#f-choix button[data-id="ecouter"]');
    await attendre(invite, () => window.__jeu.ui.fiche?.choix.some((c) => c.id === 'proposer') && !window.__jeu.ui.fiche.choix.some((c) => c.id === 'ecouter'));
    const texte = await invite.evaluate(() => `${window.__jeu.ui.fiche.texte} ${window.__jeu.ui.fiche.sousTexte}`);
    if (texte.includes('Rémi') || !texte.includes('Alice')) throw new Error(`la conversation ne parle pas de l’invité : ${texte}`);
    if (!await hote.evaluate((id) => window.__jeu.partie.personne(id).ecoute, qui)) throw new Error('l’hôte n’a pas enregistré l’écoute');
    await fermerTout(invite);
    console.log('✔ l’invité parle à un collègue, et la partie de l’hôte en tient compte');

    // Chacun voit l'autre là où il est
    const place = await invite.evaluate(() => ({ x: window.__jeu.foule.joueur.x, z: window.__jeu.foule.joueur.z }));
    await attendre(hote, (p) => window.__jeu.foule.agents.some((a) => a.type === 'camarade' && Math.hypot(a.x - p.x, a.z - p.z) < 1.5), place);
    const remi = await hote.evaluate(() => ({ x: window.__jeu.foule.joueur.x, z: window.__jeu.foule.joueur.z }));
    await attendre(invite, (p) => window.__jeu.foule.meneur && Math.hypot(window.__jeu.foule.meneur.x - p.x, window.__jeu.foule.meneur.z - p.z) < 1.5, remi);
    console.log('✔ chacun voit l’autre se déplacer');
    // Les deux côte à côte, pour les images
    await hote.evaluate(() => { const j = window.__jeu, c = j.foule.agents.find((a) => a.type === 'camarade'); Object.assign(j.foule.joueur, { x: c.x + 2, z: c.z + 1, vx: 0, vz: 0 }); });
    await hote.waitForTimeout(5000);
    await photo(hote, '4-hote-voit');
    await photo(invite, '5-invite-voit');

    // Côte à côte, on se parle : une phrase toute faite, puis un message écrit
    const bulleDit = (page, texte) => attendre(page, (t) => [...document.querySelectorAll('.bulle.parole')].some((b) => b.textContent === t), texte);
    await attendre(invite, () => !document.querySelector('#b-parler').hidden);
    await invite.tap('#b-parler');
    await invite.tap('#p-rapides button >> text=Salut camarade !');
    await bulleDit(hote, 'Salut camarade !');
    await bulleDit(invite, 'Salut camarade !');
    await attendre(hote, () => document.querySelector('#messages').textContent.includes('Alice : Salut camarade !'));
    await hote.tap('#b-parler');
    const avantSaisie = await hote.evaluate(() => ({ ...window.__jeu.foule.joueur }));
    await hote.locator('#p-texte').pressSequentially('zzz qqq <b>ok</b>');
    await photo(hote, '11-hote-ecrit');
    await hote.press('#p-texte', 'Enter');
    await bulleDit(invite, 'zzz qqq <b>ok</b>'); // du texte, jamais de balisage
    await photo(invite, '12-invite-lit');
    const apresSaisie = await hote.evaluate(() => ({ ...window.__jeu.foule.joueur }));
    if (Math.hypot(apresSaisie.x - avantSaisie.x, apresSaisie.z - avantSaisie.z) > 0.3) throw new Error('écrire a fait marcher Rémi');
    const loin = await hote.evaluate(() => { const j = window.__jeu.foule.joueur, ici = { x: j.x, z: j.z }; Object.assign(j, { x: j.x + 14, vx: 0, vz: 0 }); return ici; });
    await attendre(hote, () => document.querySelector('#b-parler').hidden);
    await attendre(invite, () => document.querySelector('#b-parler').hidden);
    await hote.evaluate((p) => Object.assign(window.__jeu.foule.joueur, p), loin);
    console.log('✔ côte à côte, les deux joueurs se parlent ; à distance, le bouton disparaît');

    await hote.evaluate(() => window.__jeu.partie.demandesSyndiques.push({ id: 'planning', qui: 'Marie', age: 0 }));
    await attendre(invite, () => window.__jeu.partie.demandesSyndiques.length > 0);
    await invite.tap('#b-actions');
    await attendre(invite, () => !!window.__jeu.ui.fiche);
    await photo(invite, '6-invite-actions');
    await choisirDans(invite, 'd:planning');
    await choisirDans(invite, 'oui');
    await invite.waitForTimeout(1500);
    if (await invite.evaluate(() => !!window.__jeu.ui.fiche?.choix.some((c) => c.id === 'oui'))) await choisirDans(invite, 'oui');
    await attendre(hote, () => !window.__jeu.partie.demandesSyndiques.some((x) => x.id === 'planning'));
    await fermerTout(invite);
    console.log('✔ l’invité répond à une demande de syndiqué');

    for (const bouton of ['#b-syndicat', '#b-plan']) {
        await invite.tap(bouton);
        await attendre(invite, () => !!window.__jeu.ui.fiche);
        await invite.keyboard.press('Escape');
        await fermerTout(invite);
    }
    console.log('✔ l’invité consulte le syndicat et le plan');

    // La vue plan chez l’invité : la fiche d’un service, un toucher pour aller, et retour en 3D
    await invite.tap('#b-vue');
    await attendre(invite, () => !document.getElementById('vue-plan').hidden);
    await invite.waitForTimeout(1500);
    const ou = () => invite.evaluate(() => { const j = window.__jeu.foule.joueur; return [j.x, j.z]; });
    const avantPlan = await ou();
    const but = await invite.evaluate(() => {
        const { plan, foule } = window.__jeu, j = foule.joueur;
        for (const [dx, dz] of [[0, -7], [0, 7], [-7, 0], [7, 0], [5, -5], [-5, -5]]) {
            const q = plan.projeter(j.x + dx, 0, j.z + dz);
            if (document.elementFromPoint(q.x, q.y)?.id === 'vue-plan') return q;
        }
        return null;
    });
    if (!but) throw new Error('vue plan : rien à toucher autour de l’invité');
    await invite.touchscreen.tap(but.x, but.y);
    await attendre(invite, ([x, z]) => !!window.__jeu.ui.fiche || Math.hypot(window.__jeu.foule.joueur.x - x, window.__jeu.foule.joueur.z - z) > 1, avantPlan);
    await photo(invite, '06-invite-plan');
    await fermerTout(invite);
    await invite.tap('#b-vue');
    await attendre(invite, () => document.getElementById('vue-plan').hidden && !document.body.classList.contains('vue-plan'));
    console.log('✔ l’invité passe en vue plan, y va d’un toucher, et revient en 3D');

    // La messagerie : ce que l'invité a lu reste lu chez lui, sans toucher à celle de l'hôte
    await attendre(invite, () => window.__jeu.partie.courriers.some((c) => c.id === 'premier' && !c.lu));
    await invite.tap('#b-courrier');
    await invite.waitForTimeout(3000); // le temps qu’une nouvelle de l’hôte arrive, messagerie ouverte
    await choisirDans(invite, 'premier');
    await choisirDans(invite, 'ok');
    await invite.waitForTimeout(3000);
    if (!await invite.evaluate(() => window.__jeu.partie.courriers[0].lu)) throw new Error('le message lu redevient non lu chez l’invité');
    if (await hote.evaluate(() => window.__jeu.partie.courriers[0].lu)) throw new Error('la messagerie de l’hôte a été touchée');
    console.log('✔ chacun a sa messagerie');

    // La démocratie : une assemblée ne se tient que si les deux sont d'accord
    await fermerTout(hote);
    await fermerTout(invite);
    await hote.evaluate(() => Object.assign(window.__jeu.partie, { niveau: 2, prochainEvenement: 1e9, prochaineReunion: 1e9, prochainIncident: 1e9, prochaineSection: 1e9, prochaineAssemblee: 1e9, syndicatPropose: true }));
    await attendre(invite, () => window.__jeu.partie.niveau === 2);
    const fiche = (page, t) => attendre(page, (x) => window.__jeu.ui.fiche?.titre === x, t);
    const menu = async (page, id) => { await toucher(page, '#b-actions'); await choisirDans(page, id); };

    await menu(hote, 'section');
    await fiche(hote, 'En attente d’Alice');
    await fiche(invite, 'Rémi convoque une assemblée');
    await photo(invite, '7-invite-convocation');
    await choisirDans(invite, 'non');
    await fiche(hote, 'Alice préfère attendre');
    if (await hote.evaluate(() => window.__jeu.partie.faits.section)) throw new Error('la section est créée malgré le refus');
    await fermerTout(hote);
    await menu(hote, 'section');
    await fiche(invite, 'Rémi convoque une assemblée');
    await choisirDans(invite, 'oui');
    await attendre(hote, () => window.__jeu.partie.faits.section);
    await invite.waitForTimeout(2000);
    await fermerTout(hote);
    await fermerTout(invite);
    console.log('✔ une assemblée de l’hôte attend l’accord de l’invité');

    await attendre(invite, () => window.__jeu.partie.faits.section);
    await menu(invite, 'ag:ag');
    await fiche(hote, 'Alice propose une assemblée');
    await photo(hote, '8-hote-proposition');
    await choisirDans(hote, 'non');
    await attendre(invite, () => window.__jeu.ui.fiche?.texte.includes('préfère attendre'));
    await fermerTout(invite);
    await menu(invite, 'ag:ag');
    await fiche(hote, 'Alice propose une assemblée');
    await choisirDans(hote, 'oui');
    await fiche(hote, 'Alice anime l’assemblée');
    await choisirDans(invite, 'bilan');
    await fiche(hote, 'La parole circule');
    await fermerTout(hote);
    await fermerTout(invite);
    console.log('✔ l’invité propose une assemblée : l’hôte accepte ou non, et l’invité l’anime');

    // Le bureau du syndicat : les deux doivent être d'accord sur chaque nom
    await hote.evaluate(() => Object.assign(window.__jeu.partie, { interne: 120, adherents: 60, syndicatPropose: true }));
    const nommer = async (page, label) => {
        await attendre(page, (l) => !!window.__jeu.ui.fiche?.choix.some((c) => c.label === l), label);
        await page.evaluate((l) => { const u = window.__jeu.ui; u.choisir([u.fiche.choix.find((c) => c.label === l).id]); }, label);
    };
    await menu(hote, 'syndicat');
    await choisirDans(invite, 'oui');
    await choisirDans(hote, 'consulter');
    await choisirDans(hote, 'ag');
    await choisirDans(hote, 'candidats');
    await nommer(hote, 'Alice');
    await fiche(invite, 'Rémi propose un nom');
    await choisirDans(invite, 'non');
    await attendre(hote, () => window.__jeu.ui.fiche?.sousTexte.includes('Pas d’accord'));
    if (await hote.evaluate(() => !!window.__jeu.partie.bureau)) throw new Error('un bureau existe sans accord');
    await nommer(hote, 'Alice');
    await fiche(invite, 'Rémi propose un nom');
    await choisirDans(invite, 'oui');
    await nommer(hote, 'Rémi');
    await attendre(invite, () => window.__jeu.ui.fiche?.texte.startsWith('Rémi prend'));
    await photo(invite, '10-invite-bureau');
    await choisirDans(invite, 'oui');
    await attendre(hote, () => window.__jeu.partie.bureau?.sg === 'Alice' && window.__jeu.partie.bureau.tresorier === 'Rémi');
    await invite.waitForTimeout(2000);
    await fermerTout(hote);
    await fermerTout(invite);
    console.log('✔ le bureau du syndicat se choisit à deux');

    // Qui prend la tête d'une section : les deux doivent être d'accord
    await hote.evaluate(() => { const p = window.__jeu.partie; Object.assign(p, { interne: 120, adherents: 60, prochaineSection: 1e9, prochaineAssemblee: 1e9 }); Object.assign(p.zones, { montage: 20, maintenance: 20 }); });
    await toucher(hote, '#b-plan');
    await choisirDans(hote, 's-montage');
    await choisirDans(invite, 'oui');
    await choisirDans(hote, 'ag');
    const alice = await hote.evaluate(async () => { for (;;) { const c = window.__jeu.ui.fiche?.choix.find((x) => x.label === 'Alice'); if (c) return c.id; await new Promise((ok) => setTimeout(ok, 200)); } });
    await choisirDans(hote, alice);
    await fiche(invite, 'Rémi propose un nom');
    await photo(invite, '9-invite-nom');
    await choisirDans(invite, 'non');
    await attendre(hote, () => window.__jeu.ui.fiche?.sousTexte.includes('Pas d’accord'));
    if (await hote.evaluate(() => window.__jeu.partie.sections.montage)) throw new Error('la section a un nom sans accord');
    await choisirDans(hote, alice);
    await fiche(invite, 'Rémi propose un nom');
    await choisirDans(invite, 'oui');
    await attendre(hote, () => window.__jeu.partie.sections.montage === 'Alice');
    await invite.waitForTimeout(2000);
    await fermerTout(hote);
    await fermerTout(invite);

    await attendre(invite, () => window.__jeu.partie.sections.montage === 'Alice');
    await menu(invite, 'ag:s:maintenance');
    await choisirDans(hote, 'oui');
    await choisirDans(invite, 'ag');
    await attendre(invite, () => window.__jeu.ui.fiche?.titre.includes('qui prend la tête'));
    const nom = await invite.evaluate(() => window.__jeu.ui.fiche.choix[0]);
    await choisirDans(invite, nom.id);
    await fiche(hote, 'Alice propose un nom');
    await choisirDans(hote, 'oui');
    await attendre(hote, (n) => window.__jeu.partie.sections.maintenance === n, nom.label);
    await invite.waitForTimeout(2000);
    await fermerTout(hote);
    await fermerTout(invite);
    console.log('✔ qui prend la tête d’une section : rien sans l’accord des deux, dans les deux sens');

    // ---------- Jusqu'à quatre : deux camarades de plus, sans écran pour ne pas charger deux jeux de plus ----------
    const chloe = await leger('Chloé'), david = await leger('David');
    await attendre(hote, () => window.__jeu.partie.invites.length === 3);
    for (const camarade of [chloe, david]) await camarade.attendre('bienvenue');
    const cinquieme = await leger('Emma');
    await cinquieme.attendre('refus');
    if (await hote.evaluate(() => window.__jeu.partie.invites.length) !== 3) throw new Error('une cinquième personne est entrée');
    await cinquieme.partir();
    console.log('✔ on joue à quatre, pas à cinq : chaque carte compte une fois');

    await attendre(invite, () => window.__jeu.foule.agents.filter((a) => a.type === 'camarade' && a.but && Math.abs(a.but.z) < 300).length === 3);
    console.log('✔ l’invité voit Rémi et les deux autres camarades');

    // La majorité : un « non » sur quatre ne bloque pas, deux « non » si
    await hote.evaluate(() => Object.assign(window.__jeu.partie.delais, { ag: 0 }));
    await menu(hote, 'ag');
    await fiche(hote, 'En attente des camarades');
    await fiche(invite, 'Rémi convoque une assemblée');
    let convocation = await chloe.attendre('convocation');
    await david.attendre('convocation');
    await choisirDans(invite, 'non');
    await chloe.dire({ t: 'avis', n: convocation.n, oui: false });
    await fiche(hote, 'La majorité préfère attendre');
    await david.attendre('annulation');
    await fermerTout(hote);
    await menu(hote, 'ag');
    await fiche(invite, 'Rémi convoque une assemblée');
    convocation = await chloe.attendre('convocation', 2);
    await choisirDans(invite, 'non');
    await chloe.dire({ t: 'avis', n: convocation.n, oui: true });
    await david.dire({ t: 'avis', n: convocation.n, oui: true });
    await fiche(hote, 'Assemblée générale');
    await chloe.attendre('seance');
    await fiche(invite, 'Rémi anime l’assemblée');
    await photo(hote, '13-hote-quatre');
    await choisirDans(hote, 'bilan');
    await chloe.attendre('issue');
    await invite.waitForTimeout(1500);
    await fermerTout(hote);
    await fermerTout(invite);
    console.log('✔ à quatre, la majorité décide : trois voix sur quatre');

    // Un·e invité·e propose : la majorité l'emporte, Rémi compris
    await hote.evaluate(() => Object.assign(window.__jeu.partie.delais, { ag: 0 }));
    await attendre(invite, () => !window.__jeu.partie.delais.ag);
    await menu(invite, 'ag:ag');
    await fiche(hote, 'Alice propose une assemblée');
    convocation = await chloe.attendre('convocation', 3);
    await chloe.dire({ t: 'avis', n: convocation.n, oui: true });
    await choisirDans(hote, 'oui');
    await fiche(hote, 'Alice anime l’assemblée');
    await david.attendre('annulation', 2);
    await david.attendre('seance', 2);
    await choisirDans(invite, 'bilan');
    await david.attendre('issue', 2);
    await invite.waitForTimeout(1500);
    await fermerTout(hote);
    await fermerTout(invite);
    console.log('✔ une assemblée proposée par un·e invité·e passe à la majorité');

    // Se parler à plusieurs : ce que dit l'un·e, les voisin·es l'entendent
    const place2 = await invite.evaluate(() => ({ x: window.__jeu.foule.joueur.x, z: window.__jeu.foule.joueur.z }));
    await chloe.aller(place2.x + 1, place2.z + 1);
    await david.aller(place2.x + 60, place2.z);
    await hote.evaluate((p) => Object.assign(window.__jeu.foule.joueur, { x: p.x - 1.5, z: p.z + 1, vx: 0, vz: 0 }), place2);
    await hote.waitForTimeout(6000);
    await chloe.dire({ t: 'parole', texte: 'Présente !' });
    await bulleDit(invite, 'Présente !');
    await attendre(hote, () => document.querySelector('#messages').textContent.includes('Chloé : Présente !'));
    if (david.recus.some((m) => m.t === 'parole')) throw new Error('un camarade à l’autre bout entend aussi');
    console.log('✔ à plusieurs, on s’entend entre voisins');

    await chloe.partir();
    await david.partir();
    await attendre(invite, () => window.__jeu.foule.agents.filter((a) => a.type === 'camarade' && a.but && Math.abs(a.but.z) < 300).length === 1);
    console.log('✔ quand des camarades partent, les autres continuent');

    // L'invité recharge sa page : il revient, sans être compté deux fois
    const avant = await hote.evaluate(() => window.__jeu.partie.adherents);
    await invite.reload();
    await attendre(invite, () => window.jeuPret);
    if (await invite.inputValue('#j-nom') !== 'Alice') throw new Error('le prénom n’est pas retenu');
    await invite.tap('#b-rejoindre');
    await attendre(invite, () => window.__jeu.etat.lance);
    const apres = await hote.evaluate(() => window.__jeu.partie.adherents);
    if (apres !== avant) throw new Error(`l’invité a été compté deux fois : ${avant} → ${apres}`);
    await fermerTout(invite);
    console.log('✔ l’invité revient après avoir rechargé sa page');

    // L'hôte recharge la sienne et reprend : le même lien sert toujours
    await fermerTout(hote);
    await hote.waitForTimeout(4000);
    await hote.reload();
    await attendre(hote, () => window.jeuPret);
    await hote.tap('#b-continuer');
    await attendre(hote, () => window.__jeu.etat.lance);
    await attendre(hote, () => window.__jeu.foule.agents.some((a) => a.type === 'camarade' && Math.abs(a.z) < 300));
    if (await hote.evaluate(() => window.__jeu.partie.adherents) !== avant) throw new Error('après reprise, le compte des syndiqués a changé');
    console.log('✔ l’hôte reprend sa partie, et l’invité le retrouve');

    // L'hôte recommence à zéro : l'écran de l'invité repart à neuf et rejoint sans rien demander
    await invite.evaluate(() => { window.avantRecommencer = true; });
    await fermerTout(hote);
    await hote.tap('#b-pause');
    await hote.tap('#b-recommencer');
    await attendre(hote, () => window.jeuPret && window.__jeu.ui.fiche?.genre === 'histoire');
    for (let i = 0; i < 10 && await hote.evaluate(() => window.__jeu.ui.fiche?.genre === 'histoire'); i++) {
        await hote.evaluate(() => { const u = window.__jeu.ui; u.choisir([u.fiche.choix[0].id]); });
        await hote.waitForTimeout(700);
    }
    await attendre(invite, () => !window.avantRecommencer && window.__jeu?.etat.lance && window.__jeu.partie.adherents === 2 && window.__jeu.foule.suiveurs.length <= 1);
    console.log('✔ une nouvelle partie chez l’hôte : l’invité la suit tout seul');

    for (const [nom, page] of [['hôte', hote], ['invité', invite]]) {
        if (await page.evaluate((n) => n === 'invité' && localStorage.getItem('rapport-de-force-partie') !== null, nom)) throw new Error('l’invité a écrit dans sa sauvegarde');
    }
    console.log('✔ la sauvegarde de l’invité n’est pas touchée');

    // ---------- À voix haute ----------
    await fermerTout(hote);
    await fermerTout(invite);
    // Le lien n'est plus affiché depuis le rechargement : on rouvre la fenêtre d'invitation pour le relire
    await hote.tap('#b-pause');
    await hote.tap('#b-inviter-pause');
    await hote.tap('#invitation button[data-fermer]');
    for (const page of [hote, invite]) {
        await attendre(page, () => document.querySelector('#voix .v-micro')?.checkVisibility());
        if (await page.evaluate(() => window.__micros.length || window.__liaisons.some((l) => l.getTransceivers().length))) throw new Error('le micro est demandé sans qu’on ait touché le bouton');
    }
    for (const [refus, debut] of [['NotAllowedError', 'Micro refusé'], ['NotFoundError', 'Aucun micro']]) {
        await invite.evaluate((r) => { window.__refus = r; }, refus);
        await invite.tap('#voix .v-micro');
        await attendre(invite, (d) => document.querySelector('#voix .v-info').textContent.startsWith(d), debut);
    }
    await invite.evaluate(() => { window.__refus = null; });
    console.log('✔ rien avant de toucher le bouton ; micro refusé ou absent : une explication');

    await invite.tap('#voix .v-micro');
    await entendre(hote, 1, 'l’hôte, micro fermé');
    await entendre(invite, 0, 'pas d’écho chez qui parle');
    if (await hote.evaluate(() => window.__micros.length)) throw new Error('écouter a ouvert le micro de l’hôte');
    await hote.tap('#voix .v-micro');
    await entendre(invite, 1, 'l’invité');
    await photo(invite, '14-invite-voix');
    console.log('✔ à voix haute : la piste arrive chez l’hôte et chez l’invité');

    const farid = await legerParlant('Farid');
    await entendre(farid, 2, 'le troisième, sans micro');
    await farid.click('#voix .v-micro');
    await entendre(hote, 2, 'l’hôte à trois');
    await entendre(invite, 2, 'l’invité à trois');
    console.log('✔ à trois, chacun·e entend les deux autres');

    await invite.tap('#voix .v-micro');
    if (!await invite.evaluate(() => window.__micros.every((p) => p.readyState === 'ended'))) throw new Error('le micro reste ouvert');
    await entendre(hote, 1, 'l’hôte, micro de l’invité coupé');
    await entendre(farid, 1, 'le troisième, micro de l’invité coupé');
    console.log('✔ micro coupé : sa voix n’arrive plus');

    await farid.context().close();
    await invite.context().close();
    await attendre(hote, () => window.__micros.every((p) => p.readyState === 'ended') && !document.querySelector('#voix .v-micro').checkVisibility());
    console.log('✔ plus personne : le micro se coupe et le bouton disparaît');
} catch (e) {
    echec = e.stack || e.message; // la pile dit quelle étape attendait
    for (const [nom, page] of [['hote', hote], ['invite', invite]]) {
        if (process.env.CAPTURES && page) await page.screenshot({ path: path.join(process.env.CAPTURES, `echec-${nom}.png`) }).catch(() => {});
    }
}
await navigateur.close();
serveur.close();
relais.close?.();

for (const e of erreurs) console.log('✘ erreur console —', e);
if (echec) console.log('✘', echec);
process.exit(echec || erreurs.length ? 1 : 0);
