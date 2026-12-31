// Chef d'orchestre : relie les règles, la ville, la foule, les effets et l'interface.

import * as THREE from 'three';
import { Partie, hasard } from './jeu.js';
import { NIVEAUX, PROLOGUE, SLOGANS, MOTS, REFRAIN, ZONES } from './donnees.js';
import { nomOS } from './campagne.js';
import { construireMonde, fabriquerCollisions, LIEUX, CARREFOURS, DEPART, POSTES } from './monde.js';
import { Foule, Banderole } from './foule.js';
import { AMBIANCES, creerCiel, creerHalos, creerSolMouille, creerPluie, Fumee, Papiers, Rendu } from './effets.js';
import { Interface } from './interface.js';
import { enregistrer, lire, effacer } from './sauvegarde.js';
import { construireAtelier, ATELIER } from './atelier.js';
import { construireEntrepot, ENTREPOT } from './entrepot.js';
import { construireCour } from './cour.js';
import { Son } from './son.js';
import { reglages, memoriser, tactile, modeste } from './reglages.js';
import { creerManche } from './manche.js';
import { chercherChemin } from './chemin.js';
import { creerPlan, zoneSous, dansZone } from './plan.js';
import { creerHote } from './hote.js';
import { creerInvite } from './invite.js';
import { creerParole } from './parole.js';
import { seDecideADeux, assembleeAttendue, reporterAssemblee } from './duo.js';

const $ = (id) => document.getElementById(id);
const rouge = new THREE.Color(0.75, 0.04, 0.05);
const gris = new THREE.Color(0.35, 0.36, 0.4);
const braise = new THREE.Color(0.9, 0.35, 0.1);

function echec(message) {
    const c = $('chargement');
    c.dataset.erreur = '1';
    c.textContent = message;
}

if (tactile) document.body.classList.add('tactile');

function demarrer() {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: false, powerPreference: 'high-performance' });
    } catch (e) {
        echec('Ton navigateur ne permet pas d’afficher la 3D (WebGL). Essaie avec un autre navigateur ou un autre appareil.');
        throw e;
    }
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x222233, 0.0065);
    scene.background = new THREE.Color(0x222233);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 600);
    camera.layers.enable(1);

    // ---------- Lumières ----------
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    const soleil = new THREE.DirectionalLight(0xffffff, 1.5);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(1536, 1536);
    Object.assign(soleil.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 });
    soleil.shadow.bias = -0.0006;
    soleil.shadow.normalBias = 0.04;
    scene.add(hemi, soleil, soleil.target);

    const temps = { value: 0 };
    const monde = construireMonde(scene);
    // Ce qui passe entre la caméra et Rémi s'efface : une seule profondeur pour tous les lieux
    const coupe = { value: 0 };
    const atelier = construireAtelier(scene, monde, hasard(11), coupe, { modeste });
    const entrepot = construireEntrepot(scene, monde, hasard(12), coupe);
    const cour = construireCour(scene, monde, hasard(13), coupe, { modeste });
    const repousser = fabriquerCollisions(monde.colliders);
    const ciel = creerCiel(scene);

    // Projecteurs de l'entreprise, qui balaient la cour
    const projecteurs = monde.mats.map(([x, z], i) => {
        const s = new THREE.SpotLight(0xfff0d0, 0, 90, 0.34, 0.6, 1.4);
        s.position.set(x, 14, z);
        s.target.position.set(x * 0.4, 0, 60);
        scene.add(s, s.target);
        return { s, x, i };
    });
    // Lampadaires et néons : un petit nombre de vraies lumières suit le joueur
    const reserve = Array.from({ length: modeste ? 4 : 7 }, () => {
        const l = new THREE.PointLight(0xffc978, 0, 20, 1.6);
        scene.add(l);
        return l;
    });
    const gyros = [0, 1].map((i) => {
        const l = new THREE.PointLight(i ? 0x2255ff : 0xff2222, 0, 26, 1.5);
        scene.add(l);
        return l;
    });
    const torches = [0, 1].map(() => {
        const l = new THREE.PointLight(0xff3322, 0, 18, 1.5);
        scene.add(l);
        return l;
    });

    // Véhicules à gyrophares, stationnés près du portail
    const gyrophares = new THREE.Group();
    const faireVehicule = (x, z, couleur) => {
        const g = new THREE.Group();
        const corps = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 4.2), new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.4 }));
        corps.position.y = 1.1;
        const vitre = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.5, 2.6), new THREE.MeshStandardMaterial({ color: 0x141c2c, roughness: 0.1 }));
        vitre.position.set(0, 1.5, 0.3);
        g.add(corps, vitre);
        for (const [dx, c] of [[-0.5, new THREE.Color(5, 0.2, 0.2)], [0.5, new THREE.Color(0.2, 0.5, 5)]]) {
            const f = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.4), new THREE.MeshBasicMaterial({ color: c }));
            f.position.set(dx, 1.98, 0);
            g.add(f);
        }
        for (const dx of [-1, 1]) for (const dz of [-1.4, 1.4]) {
            const r = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0x0c0d10 }));
            r.rotation.z = Math.PI / 2;
            r.position.set(dx, 0.4, dz);
            g.add(r);
        }
        g.position.set(x, 0, z);
        return g;
    };
    gyrophares.add(faireVehicule(13.5, 15, 0x1d2f63), faireVehicule(-13.5, 15, 0x23262e));
    gyrophares.visible = false;
    scene.add(gyrophares);

    const uHalos = creerHalos(scene, monde.halos);
    let refletsAlleges = false; // dernier palier de qualité, quand l'appareil peine
    const tailleReflet = () => {
        const echelle = refletsAlleges ? 0.25 : modeste ? 0.35 : 0.55;
        return new THREE.Vector2(
            Math.max(64, Math.round(window.innerWidth * echelle)),
            Math.max(64, Math.round(window.innerHeight * echelle)));
    };
    const solMouille = creerSolMouille(scene, tailleReflet(), [ATELIER, ENTREPOT]);
    solMouille.getReflectionCamera(camera).layers.set(0);
    const pluie = creerPluie(scene, modeste ? 1400 : 3800, [ATELIER, ENTREPOT]);
    const son = new Son(reglages.son);
    const fumee = new Fumee(scene, modeste ? 140 : 340);
    const tracts = new Papiers(scene, modeste ? 120 : 260, 0.24, 0.34);
    const confettis = new Papiers(scene, modeste ? 400 : 1000, 0.13, 0.2);
    const rendu = new Rendu(renderer, { echantillons: modeste ? 0 : 4 });

    // ---------- Piquet, blocage, banderoles ----------
    const piquet = new THREE.Group();
    const braseros = [[-6, 17], [6.5, 16.5]];
    for (const [x, z] of braseros) {
        const bidon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x5a3b2a, side: THREE.DoubleSide }));
        bidon.position.set(x, 0.48, z);
        const feu = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.4, 0.2) }));
        feu.position.set(x, 0.85, z);
        piquet.add(bidon, feu);
    }
    for (const [x, z, c] of [[-13, 24, 0xc4141f], [14, 27, 0xc4141f]]) {
        const toit = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.1, 4), new THREE.MeshStandardMaterial({ color: c }));
        toit.rotation.y = Math.PI / 4;
        toit.position.set(x, 3, z);
        piquet.add(toit);
        for (const dx of [-1.7, 1.7]) for (const dz of [-1.7, 1.7]) {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 5), new THREE.MeshStandardMaterial({ color: 0x888888 }));
            p.position.set(x + dx, 1.25, z + dz);
            piquet.add(p);
        }
    }
    const banPiquet = new Banderole('EN GRÈVE', temps, { largeur: 5 });
    banPiquet.placer(-10.5, 18, 0.5);
    piquet.add(banPiquet.groupe);
    const banGagner = new Banderole(REFRAIN.toUpperCase(), temps, { largeur: 7 });
    banGagner.placer(10.5, 18, -0.5);
    piquet.add(banGagner.groupe);
    piquet.visible = false;
    scene.add(piquet);

    const blocage = new THREE.Group();
    for (let i = 0; i < 6; i++) {
        const palette = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1.3), new THREE.MeshStandardMaterial({ color: 0x9a6f3f }));
        palette.position.set(60.5, 0.45 + (i % 2) * 0.9, 79 + i * 2.6);
        blocage.add(palette);
    }
    const banBlocage = new Banderole('ON NE LÂCHE RIEN', temps, { largeur: 7 });
    banBlocage.placer(59.5, 86, -Math.PI / 2);
    blocage.add(banBlocage.groupe);
    blocage.visible = false;
    scene.add(blocage);

    const banSection = new Banderole('SECTION CGT KORVANE', temps, { largeur: 6 });
    banSection.placer(-30.2, 26, Math.PI / 2);
    banSection.groupe.visible = false;
    scene.add(banSection.groupe);
    // Le refrain s’affiche aussi à côté du local, dès que la section existe
    const banRefrain = new Banderole(REFRAIN.toUpperCase(), temps, { largeur: 7 });
    banRefrain.placer(-30.2, 34, Math.PI / 2);
    banRefrain.groupe.visible = false;
    scene.add(banRefrain.groupe);

    const defile = [
        new Banderole('SALAIRES · EMPLOIS · RETRAITES', temps, { largeur: 6.4 }),
        new Banderole('PUBLIC, PRIVÉ : MÊME COMBAT', temps, { largeur: 6.4 }),
        new Banderole(REFRAIN.toUpperCase(), temps, { largeur: 6.4 })
    ];
    defile.forEach((b) => { b.groupe.visible = false; scene.add(b.groupe); });

    // Balise de l'objectif
    const balise = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.9, 16, 20, 1, true),
        new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
            uniforms: { uT: temps },
            vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: 'uniform float uT; varying vec2 v; void main(){ float a = (1.0 - v.y) * (0.22 + 0.12 * sin(v.y * 30.0 - uT * 5.0)); gl_FragColor = vec4(1.0, 0.75, 0.15, a); }'
        }));
    balise.position.y = 8;
    balise.visible = false;
    scene.add(balise);
    const anneau = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.15), transparent: true, depthWrite: false }));
    anneau.rotation.x = -Math.PI / 2;
    scene.add(anneau);

    // ---------- Partie et foule ----------
    const ui = new Interface();
    let graine = (Date.now() % 2147483647) || 1;
    const demande = new URLSearchParams(location.search).get('graine');
    if (demande) graine = parseInt(demande, 10) || graine;
    let partie = new Partie(graine);
    // À plusieurs : on héberge la partie, ou bien on la rejoint par un lien
    const code = new URLSearchParams(location.search).get('rejoindre');
    let hote = null, invite = null;
    const foule = new Foule(scene, { capacite: 1400, detail: modeste ? 'bas' : 'haut', temps, repousser });

    const etat = {
        lance: false, pause: false, yaw: 0, vitesse: 0, elan: 0, manif: null, repere: null, rassemble: false,
        finMontree: false, confettiJusqua: 0, ambiance: null, cible: null, lutteJusqua: 0
    };

    function peupler() {
        for (const p of partie.personnes) foule.ajouterNomme(p.id);
        atelier.postesAnonymes.slice(0, modeste ? 10 : 16).forEach(([x, z, yaw]) => foule.poster(x, z, yaw));
        foule.peupler(modeste ? 12 : 22, { x0: -46, x1: -12, z0: 70, z1: 100, rayon: 3 });
        cour.postesAnonymes.slice(0, modeste ? 6 : 10).forEach(([x, z, yaw]) => foule.poster(x, z, yaw));
        foule.peupler(modeste ? 14 : 24, { x0: -36, x1: 50, z0: 46, z1: 64, rayon: 6 });
        entrepot.postesAnonymes.slice(0, modeste ? 6 : 10).forEach(([x, z, yaw]) => foule.poster(x, z, yaw));
        foule.peupler(modeste ? 4 : 8, { x0: 14, x1: 50, z0: 68, z1: 96, rayon: 3 });
        foule.peupler(modeste ? 30 : 70, { x0: -11.5, x1: 11.5, z0: -190, z1: 10, rayon: 6 });
        foule.peupler(modeste ? 8 : 16, { x0: -36, x1: -14, z0: -119, z1: -105, rayon: 3 });
    }
    peupler();
    // Un drapeau sur le toit du local quand la section existe
    const drapeauLocal = { x: -32, y: 3.6, z: 26.5, yaw: 0.2, phase: 0.4, variante: 1 };

    // ---------- Taille de la fenêtre ----------
    let largeur = 1, hauteur = 1;
    function redimensionner() {
        largeur = window.innerWidth;
        hauteur = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, reglages.fine ? 1.6 : 1);
        renderer.setPixelRatio(dpr);
        renderer.setSize(largeur, hauteur, false);
        rendu.taille(Math.floor(largeur * dpr), Math.floor(hauteur * dpr));
        const t = tailleReflet();
        solMouille.getRenderTarget().setSize(t.x, t.y);
        camera.aspect = largeur / hauteur;
        camera.fov = largeur < hauteur ? 68 : 55;
        camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', redimensionner);

    function appliquerReglages() {
        son.activer(reglages.son);
        majBoutonSon();
        solMouille.visible = reglages.reflets;
        rendu.flou = reglages.flou;
        rendu.halo = reglages.halo;
        soleil.castShadow = reglages.ombres;
        foule.detailler(reglages.persos);
        pluie.objet.visible = reglages.pluie;
        fumee.m.visible = tracts.m.visible = confettis.m.visible = reglages.particules;
        redimensionner();
    }
    for (const c of document.querySelectorAll('[data-effet]')) {
        c.checked = reglages[c.dataset.effet];
        c.addEventListener('change', () => {
            reglages[c.dataset.effet] = c.checked;
            memoriser();
            appliquerReglages();
        });
    }
    appliquerReglages();

    // ---------- Ambiance : jour, nuit, pluie ----------
    const ambiance = { haut: new THREE.Color(), bas: new THREE.Color(), soleil: new THREE.Color(), ciel: new THREE.Color(), sol: new THREE.Color(), nombres: {} };
    const tmp = new THREE.Color();
    const CLES_NOMBRES = ['forceSoleil', 'forceCiel', 'fenetres', 'neons', 'nuit', 'pluie', 'mouille', 'hauteur', 'etoiles', 'exposition'];
    function majAmbiance(dt, immediat) {
        const A = AMBIANCES[partie.niveau];
        const k = immediat ? 1 : Math.min(1, dt * 0.6);
        for (const c of ['haut', 'bas', 'soleil', 'ciel', 'sol']) ambiance[c].lerp(tmp.set(A[c]), k);
        for (const c of CLES_NOMBRES) {
            const avant = ambiance.nombres[c] ?? A[c];
            ambiance.nombres[c] = avant + (A[c] - avant) * k;
        }
        const n = ambiance.nombres;
        ciel.u.uHaut.value.copy(ambiance.haut);
        ciel.u.uBas.value.copy(ambiance.bas);
        ciel.u.uEtoiles.value = n.etoiles;
        scene.fog.color.copy(ambiance.bas).multiplyScalar(0.75);
        scene.background.copy(scene.fog.color);
        soleil.color.copy(ambiance.soleil);
        soleil.intensity = n.forceSoleil;
        hemi.color.copy(ambiance.ciel);
        hemi.groundColor.copy(ambiance.sol);
        hemi.intensity = n.forceCiel;
        monde.regler(n.fenetres, n.neons, n.nuit);
        atelier.regler(ambiance.bas, n.nuit);
        entrepot.regler(ambiance.bas, n.nuit);
        uHalos.uForce.value = 0.06 + n.nuit * 0.55;
        solMouille.material.uniforms.uMouille.value = n.mouille;
        solMouille.material.uniforms.uPluie.value = reglages.pluie ? n.pluie : 0;
    }
    majAmbiance(0, true);

    // ---------- Entrées ----------
    const touches = new Set();
    const directions = { KeyW: 'haut', ArrowUp: 'haut', KeyS: 'bas', ArrowDown: 'bas', KeyA: 'gauche', ArrowLeft: 'gauche', KeyD: 'droite', ArrowRight: 'droite' };
    function basculerPause(forcer) {
        if (!etat.lance) return;
        etat.pause = forcer ?? !etat.pause;
        $('pause').hidden = !etat.pause;
        son.suspendre(etat.pause);
        touches.clear();
        manche.lacher();
        if (etat.pause) $('b-reprendre').focus();
    }
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const surBouton = e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement || e.target instanceof HTMLAnchorElement;
        if (ui.panneau) { if (e.code === 'Escape') ui.fermerPanneau(); return; }
        if (ui.fiche) { if (ui.touche(e)) e.preventDefault(); return; }
        if (!etat.lance) return;
        if (e.code === 'KeyT') { e.preventDefault(); parole?.ouvrir(); return; }
        // « M » sur un clavier français comme sur un clavier anglais
        if (e.key === 'm' || e.key === 'M') { basculerSon(); return; }
        if (e.code === 'KeyV') { changerVue(); return; }
        if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); basculerPause(); return; }
        if (etat.pause) return;
        if (directions[e.code]) { e.preventDefault(); touches.add(directions[e.code]); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { touches.add('course'); return; }
        if (e.code === 'KeyQ' && !reglages.plan) touches.add('tourneG');
        if (e.code === 'KeyE' && !reglages.plan) touches.add('tourneD');
        if ((e.code === 'Space' || e.code === 'Enter') && !(surBouton && e.code === 'Enter')) { e.preventDefault(); agir(); }
        if (e.code === 'KeyR') menuActions();
    });
    window.addEventListener('keyup', (e) => {
        if (directions[e.code]) touches.delete(directions[e.code]);
        if (e.code.startsWith('Shift')) touches.delete('course');
        if (e.code === 'KeyQ') touches.delete('tourneG');
        if (e.code === 'KeyE') touches.delete('tourneD');
        // La barre d'espace ne doit pas « cliquer » le bouton resté sélectionné
        if (e.code === 'Space' && !ui.fiche && !ui.panneau && etat.lance) e.preventDefault();
    });
    window.addEventListener('blur', () => { touches.clear(); manche.lacher(); });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) basculerPause(true);
        son.suspendre(document.hidden || etat.pause);
    });
    // Le navigateur n’autorise le son qu’après un geste
    for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { if (etat.lance) son.reveiller(); });
    function majBoutonSon() {
        const b = $('b-son');
        b.textContent = reglages.son ? '🔊' : '🔇';
        b.setAttribute('aria-label', reglages.son ? 'Couper le son (M)' : 'Remettre le son (M)');
        for (const t of document.querySelectorAll('.b-son-texte')) t.textContent = reglages.son ? '🔊 Couper le son' : '🔇 Remettre le son';
        const coin = $('b-son-accueil');
        coin.textContent = b.textContent;
        coin.setAttribute('aria-label', b.getAttribute('aria-label'));
    }
    function basculerSon() {
        reglages.son = !reglages.son;
        for (const c of document.querySelectorAll('[data-effet="son"]')) c.checked = reglages.son;
        son.activer(reglages.son);
        if (etat.lance) son.reveiller();
        memoriser();
        majBoutonSon();
    }
    majBoutonSon();
    for (const b of document.querySelectorAll('#b-son, #b-son-accueil, .b-son-texte')) b.addEventListener('click', () => { b.blur(); basculerSon(); });
    function sonnerPrise() {
        son.reveiller();
        // Le temps que le navigateur ouvre le son
        setTimeout(() => { atelier.sirene(); son.sirene(); }, 350);
    }

    const manche = creerManche($('manche'));
    let glisse = null;
    // Un clic à la souris, ou un double toucher au doigt : on s’y rend en marchant.
    // Glisser fait toujours tourner la vue
    let appui = null, toucher = null;
    $('scene').addEventListener('pointerdown', (e) => {
        glisse = { id: e.pointerId, x: e.clientX };
        appui = e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
        $('scene').setPointerCapture(e.pointerId);
    });
    $('scene').addEventListener('pointerup', (e) => {
        // Un doigt bouge toujours un peu plus qu’une souris
        const doigt = e.pointerType !== 'mouse';
        if (appui?.id === e.pointerId && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) < (doigt ? 16 : 6)) {
            if (!doigt) allerVers(e.clientX, e.clientY);
            else if (toucher && e.timeStamp - toucher.t < 450 && Math.hypot(e.clientX - toucher.x, e.clientY - toucher.y) < 60) {
                toucher = null;
                allerVers(e.clientX, e.clientY);
            } else toucher = { t: e.timeStamp, x: e.clientX, y: e.clientY };
        }
        appui = null;
    });
    $('scene').addEventListener('pointermove', (e) => {
        if (!glisse || glisse.id !== e.pointerId) return;
        etat.yaw -= (e.clientX - glisse.x) * 0.006;
        glisse.x = e.clientX;
    });
    for (const ev of ['pointerup', 'pointercancel']) $('scene').addEventListener(ev, () => { glisse = null; });

    $('b-pause').addEventListener('click', (e) => { e.currentTarget.blur(); basculerPause(true); });
    $('b-reprendre').addEventListener('click', () => basculerPause(false));
    $('b-recommencer').addEventListener('click', () => recommencer());
    $('b-courrier').addEventListener('click', (e) => {
        e.currentTarget.blur();
        // Chez l’invité, la partie est remplacée à chaque nouvelle de l’hôte : le message se lit dans la partie du moment
        if (etat.lance && !etat.pause && !ui.bloque) ui.ouvrir({ ...partie.ficheBoite(), suite: ([id]) => lireCourrier(id) });
    });
    // Le parcours « Renforcer la CGT » est mené par Rémi : un·e invité·e le suit sans y toucher
    const enLecture = (f) => (invite && f?.suite ? { ...f, sousTexte: 'C’est Rémi qui mène le parcours. Ce que tu fais compte pour les missions.', choix: [{ id: 'ok', label: 'Fermer' }], suite: null } : f);
    function lireCourrier(id) {
        const f = partie.ficheCourrier(id);
        return id === 'renforcer' || id === 'animer' ? enLecture(f) : f;
    }
    $('b-renforcer').hidden = false;
    $('b-renforcer').addEventListener('click', (e) => {
        e.currentTarget.blur();
        if (etat.lance && !etat.pause && !ui.bloque) ui.ouvrir(enLecture(partie.ficheRenfort()));
    });
    // « Animer le syndicat », à côté, sur la même règle
    $('b-animer').hidden = false;
    $('b-animer').addEventListener('click', (e) => {
        e.currentTarget.blur();
        if (etat.lance && !etat.pause && !ui.bloque) ui.ouvrir(enLecture(partie.ficheAnimation()));
    });
    function majRenfort() {
        for (const [id, { texte, etat: ou }] of [['b-renforcer', partie.boutonRenfort()], ['b-animer', partie.boutonAnimation()]]) {
            const b = $(id);
            if (b.textContent !== texte) b.textContent = texte;
            if (b.dataset.etat !== ou) b.dataset.etat = ou;
        }
    }
    $('b-syndicat').addEventListener('click', (e) => {
        e.currentTarget.blur();
        if (invite) { invite.syndicat(); return; }
        if (etat.lance && !etat.pause && !ui.bloque) ui.ouvrir(partie.ficheSyndicat());
    });
    $('b-plan').addEventListener('click', (e) => {
        e.currentTarget.blur();
        if (invite) { invite.plan(); return; }
        if (etat.lance && !etat.pause && !ui.bloque) ui.ouvrir(planADeux(partie.fichePlan()), finReunion);
    });
    $('b-actions').addEventListener('click', (e) => { e.currentTarget.blur(); menuActions(); });
    $('b-agir').addEventListener('click', (e) => { e.currentTarget.blur(); agir(); });
    function entrer() {
        $('accueil').hidden = true;
        $('hud').hidden = false;
        etat.lance = true;
    }
    $('b-commencer').addEventListener('click', () => {
        // Une partie enregistrée ne s’efface pas sur un seul toucher
        const b = $('b-commencer');
        if (!$('b-continuer').hidden && !b.dataset.sur) {
            b.dataset.sur = '1';
            b.textContent = 'Effacer la partie enregistrée et recommencer ?';
            return;
        }
        entrer();
        $('b-commencer').blur();
        raconter(0);
    });

    // Revenu de l’histoire à l’accueil : les boutons reprennent leur état
    const boutonNeuf = { texte: '' };
    function revenirAccueil() {
        const b = $('b-commencer');
        delete b.dataset.sur;
        b.textContent = boutonNeuf.texte;
        etat.lance = false;
        $('accueil').hidden = false;
        $('hud').hidden = true;
    }
    $('b-accueil').addEventListener('click', () => {
        sauvegarder();
        etat.oublier = true;
        const url = new URL(location.href);
        url.searchParams.delete('graine');
        url.searchParams.delete('rejoindre');
        location.replace(url);
    });

    // ---------- Sauvegarde : on reprend là où on s’était arrêté ----------
    // « rejouer » ne vaut qu’une fois : gardé dans l’adresse, il effacerait la partie à chaque rechargement
    const rejouer = new URLSearchParams(location.search).has('rejouer');
    const enchainer = new URLSearchParams(location.search).has('suite');
    if (rejouer || enchainer) {
        const url = new URL(location.href);
        url.searchParams.delete('rejouer');
        url.searchParams.delete('suite');
        history.replaceState(null, '', url);
    }
    const sauve = rejouer ? null : lire();
    if (sauve) {
        const b = $('b-continuer');
        b.textContent = `Reprendre (${sauve.partie.annee > 1 ? `année ${sauve.partie.annee}, ` : ''}niveau ${sauve.partie.niveau}, jour ${sauve.partie.jour})`;
        b.hidden = false;
        $('b-commencer').textContent = 'Nouvelle partie';
        $('b-commencer').classList.remove('principal');
    }
    boutonNeuf.texte = $('b-commencer').textContent;

    // Seulement aux moments sûrs : ni au milieu d’un choix, ni pendant la manif
    function sauvegarder() {
        if (invite || !etat.lance || etat.oublier || etat.manif || ui.fiche || partie.fin || partie.effets.length) return;
        const { x, z, yaw } = foule.joueur;
        enregistrer({ partie: partie.exporter(), joueur: { x, z, yaw }, yaw: etat.yaw });
    }
    setInterval(sauvegarder, 3000);
    // Et aussitôt qu’une conversation ou un choix se referme
    let ficheOuverte = false;
    // Un nouveau message s’annonce comme un texto
    const signales = new Set();
    function majCourrier() {
        if (!etat.lance || ui.bloque) return;
        for (const c of partie.courriers) {
            if (signales.has(c.id)) continue;
            signales.add(c.id);
            if (!c.lu) ui.notifier(c.de, c.objet, () => { if (!ui.bloque) ui.ouvrir(lireCourrier(c.id)); });
        }
    }

    function sauverApresChoix() {
        if (ficheOuverte && !ui.fiche) sauvegarder();
        ficheOuverte = !!ui.fiche;
    }
    window.addEventListener('pagehide', sauvegarder);
    document.addEventListener('visibilitychange', () => { if (document.hidden) sauvegarder(); });

    $('b-continuer').addEventListener('click', () => {
        try {
            partie = Partie.restaurer(sauve.partie);
        } catch {
            effacer();
            $('b-continuer').hidden = true;
            $('chargement').textContent = 'La sauvegarde est illisible : commencez une nouvelle partie.';
            return;
        }
        entrer();
        $('b-continuer').blur();
        Object.assign(foule.joueur, sauve.joueur, { vx: 0, vz: 0 });
        etat.yaw = sauve.yaw;
        const c = composition();
        foule.escorter(c.ids, c.cartes);
        foule.accorder(c.total);
        foule.devant(partie.externe);
        mettreEnRang(foule.joueur.x, foule.joueur.z);
        // Le décor retrouve ce qui a été gagné
        if (partie.faits.section) partie.effets.push({ type: 'section' });
        if (partie.faits.piquet) partie.effets.push({ type: 'piquet', decor: true });
        if (partie.faits.blocage) partie.effets.push({ type: 'blocage' });
        majAmbiance(0, true);
        premiereImage = true;
        ui.message(partie.annee > 1 && partie.jour === 1 ? `Année ${partie.annee} : on repart avec ${partie.adherents} syndiqué·es.` : 'Partie reprise.', 'bien');
        sonnerPrise();
    });

    // Le cortège se range derrière Rémi
    function mettreEnRang(x, z) {
        foule.trace.length = 0;
        for (let k = 80; k >= 0; k--) foule.trace.push({ x, z: z + k * 0.62 });
        const colonnes = foule.colonnes();
        foule.suiveurs.forEach((a, k) => {
            a.x = x + (k % colonnes - (colonnes - 1) / 2) * 0.98;
            a.z = z + 2.3 + Math.floor(k / colonnes) * 1.12;
            a.vx = a.vz = 0;
            repousser(a, 0.4);
        });
    }

    // L’histoire de Rémi, page par page, avant le premier niveau
    function raconter(i) {
        const fiche = (k) => {
            const page = PROLOGUE[k];
            return {
                genre: 'histoire', titre: page.titre, texte: page.texte, lignes: page.lignes, sousTexte: page.sousTexte,
                choix: [{ id: 'suite', label: page.suivant }, { id: 'retour', label: k ? '← Page précédente' : '← Retour à l’accueil' }]
                    .concat(k === 0 ? { id: 'passer', label: 'Passer l’histoire' } : []),
                suite: ([c]) => {
                    if (c === 'retour') {
                        if (k) return fiche(k - 1);
                        revenirAccueil();
                        return null;
                    }
                    if (c === 'suite' && k + 1 < PROLOGUE.length) return fiche(k + 1);
                    // L’ancienne partie n’est effacée qu’ici, une fois l’histoire quittée pour de bon
                    effacer();
                    setTimeout(ouvrirNiveau1, 0);
                    return null;
                }
            };
        };
        ui.ouvrir(fiche(i));
    }

    function ouvrirNiveau1() {
        const N = NIVEAUX[1];
        sonnerPrise();
        ui.ouvrir({ genre: 'niveau', titre: `Niveau 1 — ${N.titre}`, texte: N.texte, sousTexte: N.repere, choix: [{ id: 'ok', label: 'Aller voir les collègues' }] });
    }

    // ---------- Actions du joueur ----------
    const distance = (p) => Math.hypot(foule.joueur.x - p.x, foule.joueur.z - p.z);

    function voisin() {
        let meilleur = null, d = 3.4;
        for (const p of partie.joignables()) {
            const ag = foule.nommes.get(p.id);
            const dd = distance(ag);
            if (dd < d) { d = dd; meilleur = p; }
        }
        return meilleur;
    }

    // Les chefs font leur ronde ; leur cercle rouge montre jusqu’où ils entendent
    const PORTEE = 7.5;
    const rondes = [
        { nom: '👔 Chef d’atelier', ag: foule.ajouterRonde([[-38, 78], [-24, 78], [-24, 90], [-38, 90]]) },
        { nom: '👔 Chef de service', ag: foule.ajouterRonde([[-30, 52], [-10, 52], [-10, 38], [-26, 38]]) }
    ].filter((r) => r.ag);
    const cercle = new THREE.RingGeometry(PORTEE - 0.35, PORTEE, 48).rotateX(-Math.PI / 2);
    for (const r of rondes) {
        r.cercle = new THREE.Mesh(cercle, new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0.5, depthWrite: false }));
        r.cercle.renderOrder = 2;
        scene.add(r.cercle);
    }
    const chefPres = (ag) => partie.sousSurveillance && rondes.some((r) => Math.hypot(r.ag.x - ag.x, r.ag.z - ag.z) < PORTEE);
    // Les coins tranquilles, près des pauses
    const ECARTS = { atelier: [-13, 94], cour: [-27, 61], logistique: [46, 72], bureaux: [51, 44] };
    function aborder(p) {
        const ag = foule.nommes.get(p.id);
        if (chefPres(ag)) { ui.ouvrir(partie.chefTropPres(p)); return; }
        ui.ouvrir(partie.dialogue(p.id), () => { if (partie.rendezVous === p.id) partie.rendezVous = null; });
    }
    function majChefs() {
        const veille = partie.sousSurveillance;
        for (const r of rondes) {
            r.cercle.visible = veille && etat.lance;
            r.cercle.position.set(r.ag.x, 0.06, r.ag.z);
        }
        for (const p of partie.personnes) {
            const ag = foule.nommes.get(p.id);
            const attendu = partie.rendezVous === p.id || !!(hote || invite)?.attend(p.id);
            if (ag.type === 'nomme') ag.aller = attendu ? ECARTS[p.zone] || null : null;
        }
    }

    // Le service visé sur le plan
    function lieuVise() {
        const z = ZONES.find((x) => x.id === partie.zoneVisee);
        return z ? { x: z.x, z: z.z, nom: z.nom, court: z.court, id: z.id } : null;
    }

    function contexte() {
        if (invite) {
            const v = voisin(), c = invite.contexte(v, distance);
            if (c && v && c.texte.startsWith('💬')) c.pres = foule.nommes.get(v.id);
            return c;
        }
        const vise = lieuVise();
        if (vise && distance(vise) < 7) return { texte: `🤝 Aller à la rencontre : ${vise.court}`, faire: () => ui.ouvrir(partie.rencontre(vise.id)) };
        if (partie.incident && !partie.incident.bloc && distance(lieuIncident()) < 7) return { texte: '✊ Faire bloc', faire: () => ui.ouvrir(partie.a_bloc()) };
        const danger = partie.dangersRestants().find((d) => distance(d) < 3.6);
        if (danger) return { texte: `🦺 Inspecter : ${danger.nom}`, faire: () => ui.ouvrir(partie.inspecter(danger.id)) };
        const p = voisin();
        if (p) return { texte: `💬 Parler à ${p.nom}`, faire: () => aborder(p), pres: foule.nommes.get(p.id) };
        for (const id of ['ul', 'ud', 'direction']) {
            const lieu = LIEUX[id];
            if (distance(lieu) > 7) continue;
            const a = partie.listeActions().find((x) => x.lieu === id && !x.bloque && !x.fini);
            if (!a) continue;
            const texte = id === 'direction' ? '🤝 Ouvrir la NAO' : `🚪 ${a.nom}`;
            return { texte, faire: () => lancer(a.id) };
        }
        return null;
    }

    function agir() {
        if (ui.bloque || etat.pause) return;
        contexte()?.faire();
    }

    const VOLETS = [['convaincre', '📣 Collègues'], ['vie', '🤝 Syndicat'], ['droits', '⚖️ Élu·es'], ['lutte', '✊ Lutte'], ['ville', '🏙️ Ville']];

    function menuActions() {
        if (ui.bloque || etat.pause || !etat.lance) return;
        if (invite) { invite.menu(); return; }
        const liste = partie.listeActions();
        // D’abord ce qui presse, puis le possible, rangé par volet. Le reste attend à part
        const possibles = liste.filter((a) => a.niveau <= partie.niveau && !a.fini && !a.bloque);
        const fermees = liste.filter((a) => a.niveau <= partie.niveau + 1 && !a.fini && (a.bloque || a.niveau > partie.niveau));
        const volets = [...possibles.filter((a) => a.urgent).map((a) => ({ ...a, volet: '🔴 En priorité' })),
            ...VOLETS.flatMap(([cle, nom]) => possibles.filter((a) => !a.urgent && a.groupe === cle).map((a) => ({ ...a, volet: nom })))];
        const competences = partie.competencesEtat();
        const acquises = competences.filter((c) => c.acquise).length;
        const prochaine = competences.find((c) => !c.acquise);
        const notes = [];
        if (partie.retards()) notes.push({ texte: 'Des demandes sont en retard : y répondre avant toute campagne.', ton: 'mal' });
        if (partie.campagne) notes.push({ texte: `📣 Campagne de syndicalisation : ${partie.campagne.rang} services vus sur 7.` });
        if (partie.campagneCse) notes.push({ texte: `🗳️ Campagne des élections : ${partie.campagneCse.rang} services vus sur 7.` });
        if (partie.demarche.tournee) notes.push({ texte: `🗒️ Tournées des besoins : ${partie.demarche.tournee.rang} services vus sur 7.` });
        if (partie.rival) notes.push({ texte: `⚠️ ${nomOS(partie.rival.org)} : ${partie.rival.audience} % d’audience.`, ton: 'mal' });
        ui.ouvrir({
            genre: 'action',
            menu: true,
            titre: 'Que fait-on ?',
            tableau: partie.faits.section ? { vie: partie.vieSyndicale(), services: ZONES.map((z) => ({ court: z.court, n: partie.nombreZone(z.id) })), notes } : null,
            choix: volets.map((a) => ({
                id: a.id, label: a.nom, groupe: a.volet, urgent: a.urgent,
                detail: a.lieu && distance(LIEUX[a.lieu]) > 8 ? `${a.detail} → Je t’y guide.` : a.detail
            })).concat(
                fermees.length ? { id: 'bientot', label: `🔒 Pas encore (${fermees.length})`, groupe: 'Aussi' } : [],
                { id: 'competences', label: `🔓 Compétences ${acquises}/${competences.length}`, groupe: 'Aussi' },
                { id: 'non', label: '✕ Fermer', groupe: 'Aussi' }),
            suite: ([id]) => {
                if (id === 'non') return null;
                if (id === 'bientot') {
                    return {
                        genre: 'action',
                        titre: 'Pas encore possible',
                        texte: 'Chaque chose a son moment.',
                        lignes: fermees.map((a) => ({ nom: a.nom, texte: a.bloque || `Débloqué au niveau ${a.niveau}` })),
                        choix: [{ id: 'ok', label: 'Fermer' }]
                    };
                }
                if (id === 'competences') {
                    return {
                        genre: 'action',
                        titre: 'Plus on est, plus on sait faire',
                        texte: `Syndiqué·es : ${partie.adherents}${prochaine ? `. Prochaine : ${prochaine.nom.toLowerCase()}, à ${prochaine.seuil}.` : ''}`,
                        lignes: competences.map((c) => ({ nom: `${c.acquise ? '✓' : '🔒'} ${c.seuil} syndiqué·es`, texte: `${c.nom}. ${c.effet}` })),
                        choix: [{ id: 'ok', label: 'Fermer' }]
                    };
                }
                setTimeout(() => lancer(id), 0);
                return null;
            }
        });
    }

    function lancer(id) {
        const a = partie.listeActions().find((x) => x.id === id);
        if (!a || a.bloque) return;
        if (a.lieu && distance(LIEUX[a.lieu]) > 8) {
            etat.repere = a.lieu;
            ui.message(`Rends-toi ici : ${LIEUX[a.lieu].nom}. Suis la flèche.`);
            return;
        }
        etat.repere = null;
        const enReunion = ['syndicat', 'avs', 'assemblee', 'ag', 'syndiquer', 'cahier', 'debrayage', 'piquet', 'reconductible', 'blocage', 'section'].includes(id);
        const tenir = () => {
            if (enReunion) reunir();
            return partie.action(id);
        };
        // À plusieurs, une assemblée attend le vote
        let fiche = hote?.actif && seDecideADeux(partie, id) ? hote.convoquer(id, tenir) : tenir();
        if (id === 'nego') fiche = negoADeux(fiche);
        ui.ouvrir(fiche, finReunion);
    }

    // Une assemblée réunit les syndiqué·es : on les voit arriver de leurs services
    function reunir() { foule.rassembler(foule.joueur.x, foule.joueur.z); etat.rassemble = true; }
    function finReunion() { if (etat.rassemble) { foule.defiler(); etat.rassemble = false; } }

    // Créer la section d’un service depuis le plan : la même règle
    function planADeux(fiche) {
        const suite = fiche.suite;
        fiche.suite = ([id]) => {
            if (!id.startsWith('s-')) return suite([id]);
            reunir();
            if (!hote?.actif) return suite([id]);
            return hote.convoquer(`s:${id.slice(2)}`, () => partie.a_section_service(id.slice(2)));
        };
        return fiche;
    }

    // À la table, seule la signature passe par l’assemblée : la même règle encore
    function negoADeux(fiche) {
        if (!fiche?.suite) return fiche;
        const suite = fiche.suite;
        fiche.suite = (ids) => (ids[0] === 'signer' && hote?.actif
            ? hote.convoquer('signature', () => suite(ids))
            : negoADeux(suite(ids)));
        return fiche;
    }

    // Les syndiqué·es réclament une assemblée : à plusieurs, on vote d’abord
    function evenement() {
        const id = hote?.actif && assembleeAttendue(partie);
        if (!id) return partie.evenement();
        if (hote.occupe) return null;
        const p = partie;
        const tenir = () => (id === 'syndicat' ? p.a_syndicat() : id === 'avs' ? p.a_avs() : id === 'assemblee' ? p.a_assemblee() : p.a_section_service(id.slice(2)));
        return hote.convoquer(id, tenir, () => reporterAssemblee(p, id));
    }

    // Effets visuels demandés par les règles
    function jouerEffets() {
        const j = foule.joueur;
        for (const e of partie.effets.splice(0)) {
            hote?.relayer({ t: 'effet', effet: e });
            // La manifestation se suit derrière Rémi : l’invité ne la rejoue pas
            if (invite && e.type === 'manif') continue;
            switch (e.type) {
                case 'rejoint': {
                    const ag = foule.nommes.get(e.id);
                    ag.poingJusqua = temps.value + 2.5;
                    tracts.lancer(ag.x, 1.6, ag.z, ['#e3121f', '#ffffff'], 14, { elan: 2, vie: 3 });
                    break;
                }
                case 'tracts':
                    tracts.lancer(j.x, 2.2, j.z, ['#ffffff', '#fff3c4', '#ff5a64'], 130, { elan: 6, rayon: 5, vie: 9 });
                    foule.slogan(2.5);
                    break;
                case 'section':
                    foule.drapeauxFixes.push(drapeauLocal);
                    banSection.groupe.visible = banRefrain.groupe.visible = true;
                    foule.slogan(3.5);
                    break;
                case 'debrayage': foule.slogan(7); etat.lutteJusqua = temps.value + 45; break;
                case 'adhesion': tracts.lancer(j.x, 2.2, j.z, ['#e3121f', '#ff5a64', '#ffcc33'], 70, { elan: 4, rayon: 6, vie: 5 }); foule.slogan(3); break;
                case 'collecte': tracts.lancer(j.x, 2, j.z, ['#ffcc33', '#f7e08a'], 45, { elan: 2.5, vie: 4 }); break;
                case 'piquet':
                    piquet.visible = true;
                    if (!e.decor) etat.lutteJusqua = temps.value + 45;
                    foule.drapeauxFixes.push({ x: -7.5, y: 0, z: 20, yaw: 0.1, phase: 0.1, variante: 1 }, { x: 8, y: 0, z: 19.5, yaw: 0.2, phase: 0.6, variante: 1 });
                    foule.slogan(6);
                    break;
                case 'manif-nego': etat.lutteJusqua = temps.value + 45; foule.slogan(6); break;
                case 'ul': foule.slogan(6); break;
                case 'blocage': blocage.visible = true; foule.slogan(5); break;
                case 'manif':
                    etat.manif = {
                        index: 0,
                        etapes: [{ x: 0, z: 14 }, ...CARREFOURS.map((z) => ({ x: 0, z })), LIEUX.mairie]
                    };
                    foule.slogan(5);
                    break;
                case 'victoire':
                    etat.confettiJusqua = temps.value + 14;
                    foule.slogan(14);
                    break;
                case 'refrain': direRefrain(); break;
                default: break;
            }
        }
    }

    // Au quotidien, cinq camarades au plus accompagnent Rémi. Tout le monde arrive des services
    // pour une assemblée ou quand un chef s’en prend à quelqu’un ; les mobilisé·es, quand on
    // débraie ou qu’on manifeste. Les soutiens extérieurs, eux, attendent devant l’usine
    const ESCORTE = 5;
    function composition() {
        const tous = [...new Set(partie.cartesNommees.concat(partie.personnes.filter((p) => p.adherent).map((p) => p.id)))]
            .filter((id) => partie.personne(id)?.adherent);
        const cartes = new Set(tous);
        if (etat.manif || partie.faits.reconductible || partie.faits.blocage || temps.value < etat.lutteJusqua) {
            const ids = new Set(partie.personnes.filter((p) => p.rejoint).map((p) => p.id));
            return { ids, cartes, total: Math.max(ids.size, etat.manif ? partie.mobilises : partie.interne) };
        }
        const appel = foule.mode === 'rassemblement' || !!partie.incident?.bloc;
        const ids = new Set(appel ? tous : tous.slice(0, ESCORTE));
        // Rémi, et les invité·es s’il y en a, sont déjà là
        const autres = Math.max(0, partie.adherents - 1 - partie.invites.length);
        return { ids, cartes, total: Math.max(ids.size, appel ? autres : Math.min(ESCORTE, autres)) };
    }

    // Là où ça se passe : au poste de la personne visée
    function lieuIncident() {
        const id = partie.incident.id;
        return { x: POSTES[id][0], z: POSTES[id][1], nom: `Le chef s’en prend à ${partie.personne(id).nom}` };
    }

    // Le chef qui s’en prend à quelqu’un, et le bloc qui se forme autour
    function majIncident(dt) {
        const inc = partie.incident;
        const lieu = inc && lieuIncident();
        if (!inc) {
            if (etat.incident) { foule.finBloc(); etat.incident = null; }
            return;
        }
        if (!etat.incident) { etat.incident = { bloc: false, depuis: 0 }; foule.montrerChef(lieu.x, lieu.z); }
        if (!inc.bloc) return;
        if (!etat.incident.bloc) {
            etat.incident.bloc = true;
            const c = composition();
            foule.escorter(c.ids, c.cartes);
            foule.venir(c.total, ZONES);
            foule.faireBloc(lieu.x, lieu.z, partie.adherents, inc.id);
            foule.slogan(6);
        }
        etat.incident.depuis += dt;
        // Rémi arrive : les autres ont eu le temps de le rejoindre
        if (!invite && !ui.bloque && etat.incident.depuis > 4 && distance(lieu) < 8) ui.ouvrir(partie.faceAuChef());
    }

    function majManif() {
        const m = etat.manif;
        if (!m) return;
        const cible = m.etapes[m.index];
        if (distance(cible) > 12) return;
        const derniere = m.index === m.etapes.length - 1;
        if (m.index > 0) {
            const venus = partie.etapeManif(derniere);
            const cote = m.index % 2 ? 1 : -1;
            foule.accorder(partie.mobilises, { x: derniere ? 0 : cote * 24, z: cible.z + (derniere ? 18 : 0), rayon: derniere ? 20 : 8 });
            ui.message(derniere ? `La place est à vous : +${venus}` : `Au carrefour, +${venus} personnes rejoignent le cortège`, 'bien');
            foule.slogan(5);
            tracts.lancer(cible.x, 5, cible.z, ['#ffffff', '#e3121f'], 60, { elan: 5, rayon: 12, vie: 7 });
        }
        m.index++;
        if (derniere) {
            etat.manif = null;
            etat.confettiJusqua = temps.value + 4;
        }
    }

    // ---------- Niveaux, événements, fin ----------
    function progression(dt) {
        // Chez l’invité rien n’avance ici : tout arrive de l’hôte
        if (invite) {
            partie.effets.push(...invite.effets());
            jouerEffets();
            return;
        }
        if (!ui.bloque) {
            partie.avancer(dt);
            const niveau = partie.monterDeNiveau();
            if (niveau) {
                etat.repere = null;
                ui.ouvrir(niveau, partie.niveau === 5 ? revenirDevantLaDirection : null);
            } else if (partie.evenementPret() && !etat.manif) {
                const assemblee = assembleeAttendue(partie);
                const fiche = evenement();
                if (fiche && assemblee) reunir();
                ui.ouvrir(fiche, finReunion);
            }
        }
        for (const a of partie.annonces.splice(0)) {
            ui.message(a.texte, a.ton);
            hote?.relayer({ t: 'annonce', texte: a.texte, ton: a.ton });
        }
        jouerEffets();
        majManif();
        if (partie.fin && !ui.bloque && !etat.finMontree) {
            etat.finMontree = true;
            const suivante = Partie.restaurer(partie.exporter());
            suivante.nouveauCycle();
            enregistrer({ partie: suivante.exporter(), joueur: { x: DEPART.x, z: DEPART.z, yaw: Math.PI }, yaw: 0 });
            etat.manif = null;
            const f = partie.fin;
            setTimeout(() => ui.ouvrir({
                genre: 'fin',
                titre: f.titre,
                texte: f.texte,
                lignes: [...f.lignes, ...(f.lecons || [])],
                sousTexte: f.bilan.join(' · '),
                choix: ((suite, rejouer) => [...(f.type === 'victoire' ? [suite, rejouer] : [rejouer, suite]), { id: 'rester', label: 'Regarder la place' }])(
                    { id: 'suite', label: 'L’année suivante : la lutte continue', detail: 'On garde les syndiqué·es, les formé·es et les élu·es. Nouvelle négociation, direction plus dure.' },
                    { id: 'rejouer', label: 'Recommencer et essayer d’autres choix', detail: 'Écouter davantage, former, consulter : la partie se déroulera différemment.' }),
                suite: ([c]) => {
                    if (c === 'rejouer') setTimeout(recommencer, 0);
                    if (c === 'suite') setTimeout(continuer, 0);
                    return null;
                }
            }), f.type === 'essoufflement' ? 900 : 4200);
        }
    }

    // Après la manifestation, on évite un long retour à pied : le cortège se
    // retrouve dans la cour, face au bâtiment de la direction
    function revenirDevantLaDirection() {
        const j = foule.joueur, x = LIEUX.direction.x, z = LIEUX.direction.z + 14;
        if (distance(LIEUX.direction) < 60) return;
        Object.assign(j, { x, z, vx: 0, vz: 0, yaw: Math.PI });
        mettreEnRang(x, z);
        etat.yaw = 0;
        premiereImage = true;
        ui.message('La nuit tombée, le cortège est revenu devant la direction.', 'bien');
    }

    function recommencer() {
        // Recharger la page remet la ville et la foule à neuf, avec de nouveaux collègues
        // Sans ce drapeau, la page qui se ferme réécrirait l’ancienne partie
        etat.oublier = true;
        effacer();
        const url = new URL(location.href);
        url.searchParams.delete('graine');
        url.searchParams.set('rejouer', '1');
        location.replace(url);
    }

    // Recharger remet la ville à neuf ; la partie de l’année suivante reprend aussitôt
    function continuer() {
        etat.oublier = true;
        const url = new URL(location.href);
        url.searchParams.delete('graine');
        url.searchParams.set('suite', '1');
        location.replace(url);
    }

    // ---------- Guidage ----------
    function cibleGuidage() {
        if (invite) return invite.cible(distance);
        if (etat.manif) { const c = etat.manif.etapes[etat.manif.index]; return { x: c.x, z: c.z, nom: etat.manif.index === 0 ? 'Départ de la manif' : 'Cortège' }; }
        if (partie.incident) return lieuIncident();
        if (partie.rendezVous) {
            const p = partie.personne(partie.rendezVous), ag = foule.nommes.get(p.id);
            return { x: ag.x, z: ag.z, nom: `Rendez-vous avec ${p.nom}` };
        }
        if (partie.zoneVisee) return lieuVise();
        if (etat.repere) return LIEUX[etat.repere];
        if (partie.fin) return null;
        const dangers = partie.dangersRestants();
        if (dangers.length) return dangers.reduce((m, d) => (distance(d) < distance(m) ? d : m));
        const restants = partie.objectifs().filter((o) => !o.fait);
        const faits = partie.faits;
        const besoinGens = partie.niveau < 4 ? restants.some((o) => o.texte.startsWith('Mobiliser')) : restants.some((o) => o.texte.startsWith('Mobiliser'));
        if (partie.niveau === 5) return LIEUX.direction;
        if (partie.niveau === 4) {
            if (!faits.ul) return LIEUX.ul;
            if (!faits.ud) return LIEUX.ud;
        }
        if (besoinGens) {
            let meilleur = null, d = Infinity;
            for (const p of partie.accessibles()) {
                if (p.attente > 0) continue;
                const ag = foule.nommes.get(p.id);
                const dd = distance(ag);
                if (dd < d) { d = dd; meilleur = { x: ag.x, z: ag.z, nom: p.nom }; }
            }
            return meilleur;
        }
        return null;
    }

    function majGuidage() {
        const c = cibleGuidage();
        etat.cible = c;
        balise.visible = !!c && distance(c) > 5 && etat.lance;
        if (!c || distance(c) < 5) { ui.fleche(null); return; }
        balise.position.set(c.x, 8, c.z);
        const dx = c.x - foule.joueur.x, dz = c.z - foule.joueur.z;
        // Angle à l'écran : 0 = vers la droite, -90° = tout droit
        const s = Math.sin(etat.yaw), co = Math.cos(etat.yaw);
        const droite = dx * co - dz * s, avant = -dx * s - dz * co;
        ui.fleche({ angle: Math.atan2(-avant, droite), distance: Math.hypot(dx, dz), nom: c.nom });
    }

    // Le bouton se tient à côté de la personne concernée, sans sortir de l’écran ni couvrir les jauges
    function aCote(bouton, ag) {
        const p = ag && ecranDe(ag.x, 1.25, ag.z);
        const visible = !!p && !bouton.hidden && p.visible;
        bouton.classList.toggle('a-cote', visible);
        if (!visible) { bouton.style.left = bouton.style.top = ''; return; }
        const l = bouton.offsetWidth, h = bouton.offsetHeight;
        // Du côté où n’est pas Rémi, pour ne pas le cacher ; de l’autre si la place manque
        const aDroite = p.x + 34, aGauche = p.x - 34 - l;
        let gauche = ecranDe(foule.joueur.x, 1.25, foule.joueur.z).x > p.x ? aGauche : aDroite;
        if (gauche < 8 || gauche + l > largeur - 8) gauche = gauche === aGauche ? aDroite : aGauche;
        gauche = Math.max(8, Math.min(largeur - l - 8, gauche));
        let haut = Math.max(96, Math.min(hauteur - h - 96, p.y - h / 2));
        // À plusieurs, deux boutons se tiennent parfois au même endroit : l’un passe sous l’autre
        for (const autre of document.querySelectorAll('.commandes button.a-cote')) {
            if (autre === bouton || autre.hidden) continue;
            const r = autre.getBoundingClientRect();
            if (gauche + l < r.left - 4 || gauche > r.right + 4 || haut + h < r.top - 4 || haut > r.bottom + 4) continue;
            haut = r.bottom + 8 + h <= hauteur - 96 ? r.bottom + 8 : r.top - 8 - h;
        }
        bouton.style.left = `${gauche}px`;
        bouton.style.top = `${haut}px`;
    }

    // ---------- Bulles de parole ----------
    const bulles = [];
    const projection = new THREE.Vector3();
    let prochaineBulle = 2;
    function bulle(classe) {
        const d = document.createElement('div');
        d.className = `bulle ${classe}`;
        $('bulles').append(d);
        return d;
    }
    const marques = new Map();
    const marquesJoueurs = new Map();
    // Où tombe à l’écran un point de la ville, en 3D comme sur le plan
    function ecranDe(x, y, z) {
        if (reglages.plan) {
            const p = plan.projeter(x, y, z);
            return { ...p, visible: p.x > -20 && p.x < largeur + 20 && p.y > -20 && p.y < hauteur + 20 };
        }
        projection.set(x, y, z).project(camera);
        return {
            x: (projection.x * 0.5 + 0.5) * largeur,
            y: (-projection.y * 0.5 + 0.5) * hauteur,
            visible: projection.z < 1 && Math.abs(projection.x) < 1.05 && Math.abs(projection.y) < 1.05
        };
    }
    function placer(element, x, y, z) {
        const p = ecranDe(x, y, z);
        element.style.display = p.visible ? '' : 'none';
        if (p.visible) {
            element.style.left = `${p.x}px`;
            element.style.top = `${p.y}px`;
        }
    }
    // « On fait tout ça pour gagner », au-dessus de la tête de Rémi : aux moments qui comptent
    // (les règles le demandent) et de temps en temps. Sous une fenêtre, la bulle attend qu’on la ferme
    let refrainRemi = null, prochainRefrain = 8, chant = 0;
    function direRefrain() {
        prochainRefrain = 35;
        if (!refrainRemi) {
            const e = bulle('slogan refrain');
            e.textContent = `${REFRAIN} !`;
            refrainRemi = { e };
        }
        refrainRemi.vie = 4.5;
    }
    function majRefrain(dt) {
        if ((prochainRefrain -= dt) <= 0) direRefrain();
        if (!refrainRemi) return;
        if ((refrainRemi.vie -= dt) <= 0) { refrainRemi.e.remove(); refrainRemi = null; return; }
        // Chez l’invité·e, Rémi est un autre personnage que soi
        const remi = invite ? invite.etiquettes.find((a) => a.nom === 'Rémi')?.ag : foule.joueur;
        if (!remi) { refrainRemi.e.style.display = 'none'; return; }
        const e = refrainRemi.e;
        placer(e, remi.x, invite ? 3.1 : 2.6, remi.z);
        // Sur téléphone, les messages passent devant : le refrain se tient juste au-dessus d’eux
        const messages = $('messages').getBoundingClientRect();
        const bas = parseFloat(e.style.top);
        if (messages.height && bas > messages.top && bas - e.offsetHeight < messages.bottom) e.style.top = `${messages.top - 4}px`;
    }

    // Se parler entre joueurs, quand on est côte à côte
    const parole = creerParole({
        ui, foule, etat, bulle, placer, placerBouton: aCote,
        autres: () => (hote || invite)?.etiquettes || [],
        envoyer: (texte) => (hote || invite)?.parler(texte)
    });

    function majBulles(dt) {
        $('bulles').hidden = !etat.lance || ui.bloque || etat.pause;
        if ($('bulles').hidden) return;
        majRefrain(dt);
        const ouverts = new Set(partie.joignables().map((p) => p.id));
        for (const p of partie.personnes) {
            let m = marques.get(p.id);
            const ag = foule.nommes.get(p.id);
            const proche = distance(ag) < 9;
            if (!ouverts.has(p.id) || distance(ag) > 55) { if (m) { m.remove(); marques.delete(p.id); } continue; }
            // Qui est prêt à reparler d’adhésion clignote autrement
            const classe = `${proche ? 'nom' : 'marque'}${p.mur ? ' mur' : (p.rejoint && !proche ? ' sympa' : '')}`;
            const texte = proche ? `${p.mur ? '★ ' : ''}${p.nom} · ${p.role}` : (p.mur ? '★' : (p.rejoint ? '🤝' : '!'));
            if (!m) { m = bulle(classe); marques.set(p.id, m); }
            if (m.dataset.t !== classe + texte) { m.dataset.t = classe + texte; m.className = `bulle ${classe}`; m.textContent = texte; }
            placer(m, ag.x, 2.35, ag.z);
        }
        const joueurs = (hote || invite)?.etiquettes || [];
        for (const a of joueurs) {
            let m = marquesJoueurs.get(a.nom);
            if (!m) { m = bulle('nom camarade'); m.textContent = a.nom; marquesJoueurs.set(a.nom, m); }
            placer(m, a.ag.x, 2.55, a.ag.z);
        }
        for (const [nom, m] of marquesJoueurs) if (!joueurs.some((a) => a.nom === nom)) { m.remove(); marquesJoueurs.delete(nom); }
        // Les chefs se repèrent de loin
        for (const r of rondes) {
            if (distance(r.ag) > 40) { r.marque?.remove(); r.marque = null; continue; }
            if (!r.marque) { r.marque = bulle('nom chef'); r.marque.textContent = r.nom; }
            placer(r.marque, r.ag.x, 2.6, r.ag.z);
        }
        prochaineBulle -= dt;
        if (prochaineBulle <= 0 && foule.suiveurs.length >= 4) {
            prochaineBulle = 2.6 + Math.random() * 2.4;
            const proches = foule.suiveurs.slice(0, 40).filter((a) => distance(a) < 20);
            if (proches.length && bulles.length < 3) {
                const a = proches[Math.floor(Math.random() * proches.length)];
                const slogan = foule.suiveurs.length >= 12 && Math.random() < 0.55;
                const l = slogan ? SLOGANS : MOTS;
                const e = bulle(slogan ? 'slogan' : '');
                // Le refrain revient plus souvent que le reste : une bulle sur trois, une sur deux en manif
                e.textContent = ++chant % (etat.manif ? 2 : 3) === 0 ? `${REFRAIN} !` : l[Math.floor(Math.random() * l.length)];
                bulles.push({ e, a, vie: 3 });
                if (slogan) foule.slogan(3);
            }
        }
        for (let i = bulles.length - 1; i >= 0; i--) {
            const b = bulles[i];
            b.vie -= dt;
            if (b.vie <= 0) { b.e.remove(); bulles.splice(i, 1); continue; }
            placer(b.e, b.a.x, 2.5, b.a.z);
        }
    }

    // ---------- Cliquer pour se déplacer ----------
    let trajet = null; // { points, meilleur, bloque }
    let aVoir = null; // la personne vers qui l’on va
    const viseur = new THREE.Raycaster(), sol = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), touche = new THREE.Vector3(), ecran = new THREE.Vector2();
    const repereClic = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 28).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, depthWrite: false }));
    repereClic.visible = false;
    repereClic.renderOrder = 3;
    scene.add(repereClic);
    const libre = (x, z) => !repousser({ x, z }, 0.45);
    // La personne sous le curseur, si l’on a cliqué sur quelqu’un
    function personneSous(x, y) {
        let meilleure = null, d = 46;
        for (const p of partie.joignables()) {
            const ag = foule.nommes.get(p.id);
            const e = ecranDe(ag.x, 1.1, ag.z);
            if (!e.visible) continue;
            const ecart = Math.hypot(e.x - x, e.y - y);
            if (ecart < d) { d = ecart; meilleure = { id: p.id, x: ag.x, z: ag.z }; }
        }
        return meilleure;
    }
    // Sur le plan, on touche un service : s’il s’y passe quelque chose, on y va tout droit.
    // Une fois dans le service, on va à l’endroit touché
    function attenduSous(x, y) {
        const point = plan.inverse(x, y), zone = zoneSous(point);
        if (!zone || dansZone(zone.id, foule.joueur)) return null;
        const ici = (l) => !!l && dansZone(zone.id, l);
        if (partie.incident && ici(lieuIncident())) return lieuIncident();
        if (ici(lieuVise())) return lieuVise();
        const danger = partie.dangersRestants().find(ici);
        if (danger) return danger;
        const ecart = (g) => Math.hypot(g.x - point.x, g.z - point.z);
        return partie.joignables().map((p) => ({ id: p.id, x: foule.nommes.get(p.id).x, z: foule.nommes.get(p.id).z }))
            .filter(ici).sort((a, b) => ecart(a) - ecart(b))[0] || null;
    }
    function allerVers(x, y) {
        if (!etat.lance || etat.pause || ui.bloque) return;
        const j = foule.joueur;
        let but = personneSous(x, y) || (reglages.plan ? attenduSous(x, y) : null);
        // Sur le plan, aller voir quelqu’un ouvre la conversation à l’arrivée
        aVoir = reglages.plan && but ? but.id : null;
        if (but) {
            // On s’arrête à côté de la personne, pas dessus
            const l = Math.hypot(j.x - but.x, j.z - but.z) || 1;
            but = { x: but.x + (j.x - but.x) / l * 1.5, z: but.z + (j.z - but.z) / l * 1.5 };
        } else if (reglages.plan) {
            but = plan.inverse(x, y);
        } else {
            viseur.setFromCamera(ecran.set(x / largeur * 2 - 1, 1 - y / hauteur * 2), camera);
            if (!viseur.ray.intersectPlane(sol, touche)) return;
            but = { x: touche.x, z: touche.z };
        }
        const points = chercherChemin({ x: j.x, z: j.z }, but, libre);
        if (!points.length) aVoir = null;
        trajet = points.length ? { points, meilleur: Infinity, bloque: 0 } : null;
        const fin = points[points.length - 1];
        if (fin) repereClic.position.set(fin.x, 0.09, fin.z);
    }
    // La direction à prendre pour le point suivant, ou rien une fois arrivé
    function suivreTrajet(dt) {
        const j = foule.joueur;
        while (trajet) {
            const c = trajet.points[0], d = Math.hypot(c.x - j.x, c.z - j.z);
            if (d < 0.45) {
                trajet.points.shift();
                trajet.meilleur = Infinity;
                if (!trajet.points.length) trajet = null;
                continue;
            }
            // Coincé contre quelque chose : on s’arrête là
            if (d < trajet.meilleur - 0.15) { trajet.meilleur = d; trajet.bloque = 0; }
            else if ((trajet.bloque += dt) > 1) { trajet = null; break; }
            const fin = trajet.points.length === 1;
            return { x: (c.x - j.x) / d, z: (c.z - j.z) / d, allure: fin ? Math.max(0.35, Math.min(1, d / 1.5)) : 1 };
        }
        return null;
    }

    // ---------- La vue plan : la même partie, vue de dessus ----------
    const plan = creerPlan({
        canvas: $('vue-plan'), fiche: $('plan-info'), monde, foule, rondes, portee: PORTEE, lieux: LIEUX, etat,
        partie: () => partie, clic: (x, y) => allerVers(x, y)
    });
    let yaw3d = 0;
    function majVue() {
        const plat = reglages.plan;
        document.body.classList.toggle('vue-plan', plat);
        $('vue-plan').hidden = $('plan-zoom').hidden = !plat;
        for (const b of document.querySelectorAll('.b-vue')) {
            b.textContent = b.id === 'b-vue' ? (plat ? '3D' : '2D') : (plat ? '🏙️ Jouer en vue 3D' : '🗺 Jouer en vue plan');
        }
        trajet = null;
        ui.majRepli();
        // Sur le plan, « haut » est toujours le haut de l’écran
        if (plat) { yaw3d = etat.yaw; etat.yaw = 0; plan.cadrer(); } else { etat.yaw = yaw3d; plan.cacher(); premiereImage = true; }
    }
    function changerVue() {
        reglages.plan = !reglages.plan;
        memoriser();
        majVue();
    }
    for (const b of document.querySelectorAll('.b-vue')) b.addEventListener('click', () => { b.blur(); changerVue(); });
    $('b-zoom-plus').addEventListener('click', () => plan.zoomer(1.4));
    $('b-zoom-moins').addEventListener('click', () => plan.zoomer(1 / 1.4));

    // ---------- Déplacement et caméra ----------
    function deplacer(dt) {
        const j = foule.joueur;
        if (touches.has('tourneG')) etat.yaw += dt * 1.8;
        if (touches.has('tourneD')) etat.yaw -= dt * 1.8;
        let dx = (touches.has('droite') ? 1 : 0) - (touches.has('gauche') ? 1 : 0);
        let dz = (touches.has('bas') ? 1 : 0) - (touches.has('haut') ? 1 : 0);
        // Au manche, la force du geste règle l’allure
        let allure = 1;
        const pousse = Math.hypot(manche.x, manche.y);
        if (!dx && !dz && pousse > 0.15) { dx = manche.x; dz = manche.y; allure = Math.min(1, pousse / 0.85); }
        // Les touches et le manche reprennent la main sur le clic
        if (ui.bloque || dx || dz) { trajet = null; aVoir = null; }
        if (ui.bloque) dx = dz = 0;
        const guide = dx || dz ? null : suivreTrajet(dt);
        repereClic.visible = !!trajet;
        const bouge = dx || dz || guide;
        // Le pas s'accélère quand on avance sans s'arrêter : le cortège prend de l'élan
        etat.elan = bouge ? Math.min(1, etat.elan + dt * 0.4) : Math.max(0, etat.elan - dt * 3);
        // Sur le plan, le petit personnage file
        const vmax = (touches.has('course') ? 10.5 : 5.6 + etat.elan * 3.4) * (reglages.plan ? 1.9 : 1);
        let vx = 0, vz = 0;
        if (guide) {
            vx = guide.x * vmax * guide.allure;
            vz = guide.z * vmax * guide.allure;
        } else if (bouge) {
            const l = Math.hypot(dx, dz);
            const s = Math.sin(etat.yaw), c = Math.cos(etat.yaw);
            vx = (dx * c + dz * s) / l * vmax * allure;
            vz = (-dx * s + dz * c) / l * vmax * allure;
        }
        j.vx += (vx - j.vx) * Math.min(1, dt * 10);
        j.vz += (vz - j.vz) * Math.min(1, dt * 10);
        const x0 = j.x, z0 = j.z;
        j.x += j.vx * dt;
        j.z += j.vz * dt;
        repousser(j, 0.45);
        const v = dt > 0 ? Math.hypot(j.x - x0, j.z - z0) / dt : 0;
        etat.vitesse = v;
        if (v > 0.4) {
            const yaw = Math.atan2(j.vx, j.vz);
            j.yaw += Math.atan2(Math.sin(yaw - j.yaw), Math.cos(yaw - j.yaw)) * Math.min(1, dt * 12);
        }
        j.marche += (Math.min(1, v / 3) - j.marche) * Math.min(1, dt * 10);
        if (v > 0.1) j.phase += dt * (2.5 + v * 1.5);
    }

    const camCible = new THREE.Vector3(), camPos = new THREE.Vector3(), viseeLisse = new THREE.Vector3(DEPART.x, 1.5, DEPART.z), posLisse = new THREE.Vector3();
    let premiereImage = true;
    function genee(x, y, z) {
        for (const c of monde.colliders) if (c.h > 3 && x > c.x0 - 0.6 && x < c.x1 + 0.6 && z > c.z0 - 0.6 && z < c.z1 + 0.6 && y < c.h + 0.8) return true;
        return false;
    }
    let recul = 1;
    let vueHaute = 0;
    function majCamera(dt) {
        const j = foule.joueur;
        // La caméra recule quand le mouvement grandit
        const ampleur = Math.sqrt(Math.min(1, foule.suiveurs.length / 550));
        const format = largeur < hauteur ? 1.12 : 1;
        const d = (8.5 + 19 * ampleur) * format;
        const h = (5.2 + 17 * ampleur) * format;
        const s = Math.sin(etat.yaw), c = Math.cos(etat.yaw);
        camCible.set(j.x - s * 2.5, 1.4, j.z - c * 2.5);
        // Si un immeuble masque la vue, on se rapproche en montant
        let voulu = 1;
        while (voulu > 0.3) {
            let ok = true;
            for (let k = 1; k <= 6 && ok; k++) {
                const t = k / 6;
                if (genee(camCible.x + s * d * voulu * t, 1.4 + (h / Math.sqrt(voulu)) * t, camCible.z + c * d * voulu * t)) ok = false;
            }
            if (ok) break;
            voulu *= 0.8;
        }
        recul += (voulu - recul) * Math.min(1, dt * 3);
        camPos.set(camCible.x + s * d * recul, 1.4 + h / Math.sqrt(recul), camCible.z + c * d * recul);
        const k = premiereImage ? 1 : Math.min(1, dt * 4.5);
        posLisse.lerp(camPos, k);
        viseeLisse.lerp(camCible, premiereImage ? 1 : Math.min(1, dt * 7));
        premiereImage = false;
        camera.position.copy(posLisse);
        camera.lookAt(viseeLisse);
        // Pendant une assemblée, la fenêtre occupe le bas : l’image remonte pour qu’on voie arriver
        const enAssemblee = foule.mode === 'rassemblement' && !!ui.bloque;
        document.body.classList.toggle('en-assemblee', enAssemblee);
        vueHaute += ((enAssemblee ? 0.24 : 0) - vueHaute) * Math.min(1, dt * 3);
        if (vueHaute > 0.004) camera.setViewOffset(largeur, hauteur, 0, hauteur * vueHaute, largeur, hauteur);
        else if (camera.view?.enabled) camera.clearViewOffset();
        camera.updateMatrixWorld();
    }

    // ---------- Lumières et particules animées ----------
    let prochainTri = 0, accFumee = 0, accBanc = 0;
    function majLumieres(t, dt) {
        const n = ambiance.nombres;
        const j = foule.joueur;
        prochainTri -= dt;
        if (prochainTri <= 0) {
            prochainTri = 0.4;
            const proches = monde.sources
                .map((s) => [s, (s.x - j.x) ** 2 + (s.z - (j.z - 6)) ** 2])
                .sort((a, b) => a[1] - b[1]);
            reserve.forEach((l, i) => {
                const s = proches[i][0];
                l.position.set(s.x, s.y, s.z);
                l.color.copy(s.couleur);
                l.userData.force = s.force;
            });
        }
        for (const l of reserve) l.intensity = (l.userData.force || 0) * (4 + n.nuit * 42);
        for (const p of projecteurs) {
            p.s.intensity = 40 + n.nuit * 900;
            p.s.target.position.set(p.x * 0.35 + Math.sin(t * 0.45 + p.i * 2.1) * 20, 0, 55 + Math.cos(t * 0.31 + p.i * 1.7) * 22);
        }
        const police = partie.niveau >= 3 && (partie.pression >= 4 || !!etat.manif);
        gyrophares.visible = police;
        const a = t * 6;
        gyros[0].position.set(13.5 + Math.cos(a), 2.4, 15 + Math.sin(a));
        gyros[1].position.set(-13.5 + Math.cos(-a), 2.4, 15 + Math.sin(-a));
        gyros.forEach((g, i) => { g.intensity = police ? Math.max(0, Math.sin(t * 9 + i * Math.PI)) * (20 + n.nuit * 70) : 0; });

        const nb = foule.suiveurs.length;
        const fumigenes = nb >= 25 && (n.nuit > 0.5 || !!etat.manif || t < foule.sloganJusqua);
        torches.forEach((l, i) => {
            const porteur = foule.suiveurs[Math.min(nb - 1, i ? 30 : 6)];
            if (fumigenes && porteur) {
                l.position.set(porteur.x, 2.8, porteur.z);
                l.intensity = (14 + n.nuit * 34) * (0.8 + 0.2 * Math.sin(t * 23 + i * 4));
            } else l.intensity = 0;
        });

        accFumee += dt;
        if (accFumee > 0.07) {
            accFumee = 0;
            if (fumigenes) {
                for (const k of [6, 30, 90, 200]) {
                    const a2 = foule.suiveurs[k];
                    if (a2) fumee.emettre(a2.x, 2.2, a2.z, rouge, { taille: 0.55, vie: 3.2, opacite: 0.6 });
                }
            }
            if (piquet.visible) for (const [x, z] of braseros) if (Math.random() < 0.5) fumee.emettre(x, 1.1, z, Math.random() < 0.4 ? braise : gris, { taille: 0.35, vie: 2.6, opacite: 0.5 });
            const f = monde.fumees[Math.floor(Math.random() * monde.fumees.length)];
            const debraye = partie.faits.reconductible || partie.faits.blocage;
            if (!debraye && Math.random() < 0.3) fumee.emettre(f.x, f.y, f.z, gris, { taille: 2.4, vie: 7, montee: 1.6, opacite: 0.45 });
        }
        if (t < etat.confettiJusqua && reglages.particules) {
            confettis.lancer(j.x, 9 + Math.random() * 3, j.z - 6, ['#e3121f', '#ffcc33', '#ffffff', '#31d6ff', '#62e39b'], modeste ? 5 : 12, { elan: 4, rayon: 26, vie: 8 });
        }

        // Banderoles portées dans le cortège
        accBanc += dt;
        const paliers = [[40, 8], [150, 26], [20, 17]];
        defile.forEach((b, i) => {
            const [seuil, dist] = paliers[i];
            b.groupe.visible = nb >= seuil && foule.mode === 'cortege';
            if (!b.groupe.visible) return;
            const p = foule.pointTrace(dist);
            b.placer(p.x, p.z, Math.atan2(p.dx, p.dz));
        });
    }

    // ---------- Les lieux de travail : ce qu’on y voit et ce qu’on y entend ----------
    const proximite = (x, z, portee) => Math.max(0, 1 - Math.hypot(foule.joueur.x - x, foule.joueur.z - z) / portee);
    const presenceDans = (zone, arret) => {
        const j = foule.joueur;
        const loin = Math.hypot(Math.max(zone.x0 - j.x, 0, j.x - zone.x1), Math.max(zone.z0 - j.z, 0, j.z - zone.z1));
        return etat.lance && !arret ? Math.max(0, 1 - loin / 24) ** 1.5 : 0;
    };
    const vuDe = new THREE.Vector3();
    function majLieux(t, dt) {
        const j = foule.joueur;
        const arret = !!(partie.faits.reconductible || partie.faits.blocage);
        foule.arret = arret;
        // Profondeur de Rémi : tout ce qui est devant, en hauteur, s'efface
        vuDe.set(j.x, 1.4, j.z).applyMatrix4(camera.matrixWorldInverse);
        coupe.value = Math.max(2, -vuDe.z + 0.6);
        const gens = [j, ...foule.suiveurs];
        atelier.afficher(!!partie.faits.section, partie.adherents);
        const a = atelier.maj(t, dt, { arret, fumee, particules: reglages.particules });
        const e = entrepot.maj(t, dt, { arret, gens });
        const envol = cour.maj(t, dt, { joueur: j, gens });
        const dedans = presenceDans(ATELIER, false) === 1 || presenceDans(ENTREPOT, false) === 1;
        if (etat.lance && !ui.bloque) {
            if (a.coup) son.presse(proximite(-40, 72.4, 34));
            if (e.bip) son.bip(proximite(31, 89, 26), 1760);
            if (e.recul) son.bip(proximite(e.x, 83.7, 30), 1050);
            if (envol) son.envol(proximite(j.x, j.z, 1));
        }
        son.maj({
            presence: presenceDans(ATELIER, arret),
            entrepot: presenceDans(ENTREPOT, arret),
            pluie: etat.lance && reglages.pluie ? ambiance.nombres.pluie * (dedans ? 0.2 : 1) : 0,
            soudure: a.soudure && etat.lance ? proximite(-13.2, 73.6, 22) : 0,
            discret: ui.bloque
        });
    }

    // ---------- À plusieurs ----------
    if (code !== null) {
        invite = creerInvite({
            code, ui, foule, etat, rondes,
            entendre: (texte, de) => parole.entendre(texte, de),
            partie: () => partie,
            remplacer: (p) => { partie = p; },
            entrer: () => { entrer(); premiereImage = true; sonnerPrise(); }
        });
    } else {
        hote = creerHote({
            ui, foule, etat, rondes,
            entendre: (texte, de) => parole.entendre(texte, de),
            partie: () => partie,
            // L’histoire finie, la partie est là pour de bon
            pret: () => etat.lance && ui.fiche?.genre !== 'histoire',
            chefPres
        });
        $('b-inviter').addEventListener('click', (e) => { e.currentTarget.blur(); hote.inviter(); });
        $('b-inviter-pause').addEventListener('click', () => { basculerPause(false); hote.inviter(); });
    }

    majVue();

    // ---------- Boucle principale ----------
    const invVP = new THREE.Matrix4(), vp = new THREE.Matrix4(), precVP = new THREE.Matrix4();
    let dernier = performance.now();
    let premierRendu = true;
    let mesure = { n: 0, somme: 0, lent: 0 };

    function image(maintenant) {
        const brut = (maintenant - dernier) / 1000;
        dernier = maintenant;
        // Derrière la fenêtre du mode automatique, inutile de dessiner la ville : le calcul va plus vite
        if (etat.pause || !$('auto').hidden) return;
        const dt = Math.min(0.05, Math.max(0.001, brut));
        temps.value += dt;
        const t = temps.value;

        if (etat.lance) progression(dt);
        deplacer(dt);
        // La foule rejoint ou quitte peu à peu, au rythme de la jauge
        if (etat.manif) foule.rejoindre();
        else foule.devant(partie.externe);
        if (etat.lance) majIncident(dt);
        majChefs();
        const { ids, cartes, total } = composition();
        foule.escorter(ids, cartes);
        const ecart = total - foule.suiveurs.length;
        if (ecart !== 0) {
            // Pour une assemblée, on arrive vite
            const rythme = foule.mode === 'rassemblement' ? 5 : 1.5;
            const voulu = foule.suiveurs.length + Math.sign(ecart) * Math.min(Math.abs(ecart), Math.max(1, Math.ceil(Math.abs(ecart) * dt * rythme)));
            if (etat.manif) foule.accorder(voulu);
            else foule.venir(voulu, ZONES);
        }
        foule.chasubler(cartes, Math.max(0, partie.adherents - 1 - partie.invites.length - cartes.size));
        foule.avancer(dt, etat.vitesse);
        majAmbiance(dt, false);
        majCamera(dt);
        majLumieres(t, dt);
        majLieux(t, dt);
        majCourrier();
        sauverApresChoix();
        fumee.maj(dt);
        tracts.maj(dt, t);
        confettis.maj(dt, t);
        ciel.maillage.position.copy(camera.position);
        solMouille.material.uniforms.uT.value = t;
        pluie.maj(t, camera.position.clone().lerp(viseeLisse, 0.6), reglages.pluie ? ambiance.nombres.pluie : 0);
        soleil.position.set(foule.joueur.x - 28, 14 + ambiance.nombres.hauteur * 55, foule.joueur.z + 22);
        soleil.target.position.set(foule.joueur.x, 0, foule.joueur.z - 6);
        anneau.position.set(foule.joueur.x, 0.085, foule.joueur.z);
        anneau.scale.setScalar(1 + Math.sin(t * 4) * 0.06);

        vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        if (premierRendu) precVP.copy(vp);
        invVP.copy(vp).invert();
        // Flou seulement quand ça accélère vraiment, d'autant plus que le cortège est grand
        const allure = THREE.MathUtils.clamp((etat.vitesse - 6) / 3, 0, 1);
        const flou = allure * (0.45 + 0.55 * Math.min(1, foule.suiveurs.length / 80)) * Math.min(1.6, (1 / 60) / dt);
        if (reglages.plan) plan.dessiner({ t, dt, destination: trajet?.points[trajet.points.length - 1], cible: balise.visible ? etat.cible : null, lieuIncident: partie.incident ? lieuIncident() : null });
        else rendu.dessiner(scene, camera, { net: new THREE.Vector3(foule.joueur.x, 0, foule.joueur.z), flou, expo: ambiance.nombres.exposition, inv: invVP, prec: precVP });
        precVP.copy(vp);

        if (etat.lance) {
            ui.jauges(partie);
            ui.objectifs(partie, NIVEAUX[partie.niveau], AMBIANCES[partie.niveau].heure);
            const action = ui.bloque ? null : contexte();
            if (action && aVoir && !trajet && voisin()?.id === aVoir) { aVoir = null; agir(); }
            ui.agir(action?.texte);
            aCote($('b-agir'), action?.pres);
            majRenfort();
            majGuidage();
            majBulles(dt);
            parole.maj(dt);
        }

        if (premierRendu) {
            premierRendu = false;
            window.jeuPret = true;
            $('chargement').textContent = 'Tout est prêt.';
            $('b-commencer').disabled = false;
            $('b-continuer').disabled = false;
            $('b-inviter').disabled = false;
            $('b-rejoindre').disabled = false;
            if (rejouer) $('b-commencer').click();
            if (enchainer && sauve) $('b-continuer').click();
        }

        // Si l'appareil peine, on baisse la qualité plutôt que de supprimer des effets
        if (etat.lance && brut < 3) {
            mesure.n++; mesure.somme += brut;
            if (mesure.somme > 4) {
                const ips = mesure.n / mesure.somme;
                mesure.lent = ips < 28 ? mesure.lent + 1 : 0;
                mesure.n = 0; mesure.somme = 0;
                if (mesure.lent >= 2) {
                    mesure.lent = 0;
                    if (reglages.fine) { reglages.fine = false; ui.message('Image allégée pour rester fluide (voir Réglages).'); }
                    else if (reglages.ombres) { reglages.ombres = false; ui.message('Ombres coupées pour rester fluide (voir Réglages).'); }
                    else if (!refletsAlleges) refletsAlleges = true;
                    // Une seule fois : si on les recoche, ils restent
                    else if (reglages.persos && !mesure.persosCoupes) { mesure.persosCoupes = true; reglages.persos = false; ui.message('Personnages simplifiés pour rester fluide (voir Réglages).'); }
                    for (const c of document.querySelectorAll('[data-effet]')) c.checked = reglages[c.dataset.effet];
                    appliquerReglages();
                }
            }
        }
    }
    renderer.setAnimationLoop(image);

    // Accès pour les essais automatiques
    window.__jeu = { get partie() { return partie; }, plan, foule, etat, ui, renderer, scene, camera, lancer, menuActions, LIEUX, monde, son };
}

// Le point de vue est choisi sur l’accueil et gardé dans l’adresse
const demandee = new URLSearchParams(location.search).get('vue');
const vue = demandee === 'ul' || demandee === 'ud' ? demandee : null;
if (vue) {
    document.body.classList.add(`vue-${vue}`);
    for (const bloc of document.querySelectorAll('[data-vue]')) bloc.hidden = bloc.dataset.vue !== vue;
    $('vue-korvane').removeAttribute('aria-current');
    $(`vue-${vue}`).setAttribute('aria-current', 'page');
    $('barre-ul').hidden = false;
    $('barre-korvane').hidden = true;
    // La vue plan ne montre que l’entreprise, pour le moment
    for (const id of ['b-syndicat', 'b-plan', 'b-vue', 'b-vue-accueil']) $(id).hidden = true;
    $('b-actions').innerHTML = `📋 ${vue === 'ud' ? 'Le mois' : 'La semaine'} <kbd>R</kbd>`;
    $('chargement').textContent = 'Ouverture du local…';
}

// Les jauges du haut portent les mots du point de vue
function nommerJauges({ hud, periode }) {
    $('u-libres').parentElement.title = `Camarades libres ${periode.cette}`;
    for (const [id, [long, court, titre]] of [['u-debout', hud.debout], ['u-bases', hud.bases]]) {
        const jauge = $(id).parentElement;
        jauge.title = titre;
        const etiq = jauge.querySelector('.etiq'), debut = document.createElement('span');
        debut.className = 'long';
        debut.textContent = long;
        etiq.replaceChildren(debut, court);
    }
    $('u-rap').parentElement.title = hud.rapport;
}

// Un court délai laisse s'afficher l'écran d'accueil avant la construction
requestAnimationFrame(() => setTimeout(async () => {
    try {
        if (vue) {
            const scenario = vue === 'ud' ? (await import('./ud-donnees.js')).SCENARIO_UD : (await import('./ul-donnees.js')).SCENARIO_UL;
            nommerJauges(scenario);
            (await import('./ul-vue.js')).demarrerUL(scenario);
        }
        else demarrer();
    } catch (e) {
        console.error(e);
        if (!$('chargement').dataset.erreur) echec('Le jeu n’a pas pu démarrer : ' + e.message);
    }
}, 30));
