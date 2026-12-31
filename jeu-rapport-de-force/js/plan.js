// La vue plan : l’usine vue de dessus, avec de petits personnages. C’est la même partie et les
// mêmes gens que dans la vue 3D, dessinés autrement. Rien n’est touché à l’écran à l’import :
// les tests peuvent lire les fonctions de calcul.

import { ZONES } from './donnees.js';
import { AUTRES_OS } from './campagne.js';

// Le sol de chaque service, dans les mêmes coordonnées que la ville
export const EMPRISES = {
    nuit: { x0: -50, x1: -36, z0: 66, z1: 104, sol: '#b9b3e6' },
    montage: { x0: -36, x1: -8, z0: 66, z1: 104, sol: '#f4d9a0' },
    logistique: { x0: 12, x1: 54, z0: 66, z1: 104, sol: '#bfe0d8' },
    maintenance: { x0: -50, x1: -23, z0: 37, z1: 64, sol: '#f2c4a8' },
    nettoyage: { x0: -23, x1: -4, z0: 37, z1: 64, sol: '#cde8ae' },
    bureaux: { x0: 22, x1: 54, z0: 37, z1: 64, sol: '#c4d8f5' },
    gardiennage: { x0: 2, x1: 20, z0: 17, z1: 37, sol: '#eccadd' }
};
const USINE = { x0: -56, x1: 60, z0: 14, z1: 110 };

export const dansZone = (id, p) => {
    const e = EMPRISES[id];
    return !!e && p.x >= e.x0 && p.x < e.x1 && p.z >= e.z0 && p.z < e.z1;
};
export const zoneSous = (p) => ZONES.find((z) => dansZone(z.id, p)) || null;

// Les cartes des autres organisations sont rangées dans des services, toujours les mêmes
export function osParZone(graine, autres) {
    const par = Object.fromEntries(ZONES.map((z) => [z.id, Object.fromEntries(Object.keys(AUTRES_OS).map((o) => [o, 0]))]));
    Object.keys(AUTRES_OS).forEach((org, k) => {
        for (let i = 0; i < (autres[org] || 0); i++) {
            par[ZONES[(graine * 7 + k * 3 + i * 5) % ZONES.length].id][org]++;
        }
    });
    return par;
}

// Ce que dit la fiche d’un service
export function ficheZone(partie, id, chefs = [], attendent = []) {
    const z = ZONES.find((x) => x.id === id);
    const n = partie.nombreZone(id);
    const os = osParZone(partie.graine, partie.autres)[id];
    const lignes = [
        `${z.effectif} salarié·es`,
        `CGT : ${n} syndiqué·e${n > 1 ? 's' : ''} (${Math.round(100 * n / z.effectif)} %)`,
        Object.entries(AUTRES_OS).map(([o, nom]) => `${nom} ${os[o]}`).join(' · '),
        chefs.some((c) => dansZone(id, c)) ? '👔 Un chef est là' : 'Aucun chef en vue'
    ];
    if (attendent.length) lignes.push(`❗ À voir : ${attendent.slice(0, 3).join(', ')}${attendent.length > 3 ? '…' : ''}`);
    if (partie.gardes[id]) lignes.push(`⛔ Un chef barre la route : revenir à ${partie.gardes[id]}`);
    if (partie.sections[id]) lignes.push('🚩 Section créée');
    else if (partie.sectionPossible(z)) lignes.push('🚩 Une section est possible');
    return { titre: z.nom, lignes };
}

// Les services qui clignotent : une section à créer, un service visé, un chef qui s’en prend à quelqu’un
export function zonesAppel(partie, lieuIncident = null) {
    const appel = new Set();
    for (const z of ZONES) {
        const premiere = !partie.faits.section && partie.adherents >= 2 && partie.nombreZone(z.id) > 0;
        if (premiere || partie.sectionPossible(z) || partie.zoneVisee === z.id) appel.add(z.id);
    }
    if (lieuIncident) { const z = zoneSous(lieuIncident); if (z) appel.add(z.id); }
    return appel;
}

const DECOR = [...Array(70)].map((_, i) => {
    // Des arbres tout autour, toujours aux mêmes endroits
    const a = (i * 97) % 70 / 70, cote = i % 4;
    return cote === 0 ? [USINE.x0 - 3 - (i % 3) * 3, 12 + a * 100] : cote === 1 ? [USINE.x1 + 3 + (i % 3) * 3, 12 + a * 100]
        : cote === 2 ? [USINE.x0 + a * 116, USINE.z1 + 4 + (i % 2) * 3] : [(a < 0.5 ? -56 + a * 90 : 20 + (a - 0.5) * 80), 12 - (i % 3) * 3];
});

export function creerPlan({ canvas, fiche, monde, foule, rondes, portee, lieux, partie, etat, clic }) {
    const g = canvas.getContext('2d');
    let l = 1, h = 1, dpr = 1, zoom = 0, cx = 0, cz = 70, decalage = { x: 0, z: 0 };
    const zoomMin = () => Math.min(l / (USINE.x1 - USINE.x0), h / (USINE.z1 - USINE.z0 + 16));
    const borner = (z) => Math.max(zoomMin(), Math.min(34, z));

    function taille() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        l = window.innerWidth; h = window.innerHeight;
        canvas.width = l * dpr; canvas.height = h * dpr;
        if (!zoom) zoom = l < 700 ? 9 : 14;
        zoom = borner(zoom);
    }
    taille();
    window.addEventListener('resize', taille);

    const projeter = (x, y, z) => ({ x: (x - cx) * zoom + l / 2, y: (z - cz) * zoom + h / 2 - y * zoom * 0.75 });
    const inverse = (px, py) => ({ x: (px - l / 2) / zoom + cx, z: (py - h / 2) / zoom + cz });

    // La vue suit Rémi de près ; dézoomée, elle montre toute l’usine
    function cadrer(dt, immediat = false) {
        const j = foule.joueur;
        const pres = Math.max(0, Math.min(1, (zoom / zoomMin() - 1) / 0.8));
        const centre = { x: (USINE.x0 + USINE.x1) / 2, z: (USINE.z0 + USINE.z1) / 2 };
        const hors = j.z < USINE.z0;
        const vx = hors ? j.x : centre.x + (j.x - centre.x) * pres, vz = hors ? j.z : centre.z + (j.z - centre.z) * pres;
        const k = immediat ? 1 : Math.min(1, dt * 6);
        cx += (vx + decalage.x - cx) * k;
        cz += (vz + decalage.z - cz) * k;
    }
    function zoomer(facteur) { zoom = borner(zoom * facteur); }

    // ---------- La fiche d’un service ----------
    let montree = null, effacerFiche = 0;
    function montrer(zone, px, py, durable) {
        clearTimeout(effacerFiche);
        if (!zone) { fiche.hidden = true; montree = null; return; }
        montree = { id: zone.id, px, py };
        remplir();
        fiche.hidden = false;
        if (!durable) effacerFiche = setTimeout(() => montrer(null), 4500);
    }
    function remplir() {
        if (!montree) return;
        const attendent = partie().joignables().filter((q) => dansZone(montree.id, foule.nommes.get(q.id))).map((q) => (q.mur ? `★ ${q.nom}` : q.nom));
        const f = ficheZone(partie(), montree.id, rondes.map((r) => r.ag), attendent);
        const texte = [f.titre, ...f.lignes].join('\n');
        if (fiche.dataset.t !== texte) {
            fiche.dataset.t = texte;
            fiche.replaceChildren(Object.assign(document.createElement('strong'), { textContent: f.titre }),
                ...f.lignes.map((t) => Object.assign(document.createElement('span'), { textContent: t })));
        }
        fiche.style.left = `${Math.max(8, Math.min(l - fiche.offsetWidth - 8, montree.px + 14))}px`;
        fiche.style.top = `${Math.max(96, Math.min(h - fiche.offsetHeight - 90, montree.py + 14))}px`;
    }

    // ---------- Les gestes : toucher pour aller, glisser pour regarder, pincer pour zoomer ----------
    const doigts = new Map();
    let geste = null;
    canvas.addEventListener('pointerdown', (e) => {
        doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        canvas.setPointerCapture(e.pointerId);
        geste = doigts.size === 1 ? { x: e.clientX, y: e.clientY, glisse: false } : { pince: true };
    });
    canvas.addEventListener('pointermove', (e) => {
        const d = doigts.get(e.pointerId);
        if (!d) {
            // La souris qui passe sur un service en montre la fiche
            if (e.pointerType === 'mouse') montrer(zoneSous(inverse(e.clientX, e.clientY)), e.clientX, e.clientY, true);
            return;
        }
        if (doigts.size === 2) {
            const [a, b] = [...doigts.values()];
            const avant = Math.hypot(a.x - b.x, a.y - b.y);
            d.x = e.clientX; d.y = e.clientY;
            const apres = Math.hypot(a.x - b.x, a.y - b.y);
            if (avant > 10) zoomer(apres / avant);
            return;
        }
        if (geste && !geste.pince && Math.hypot(e.clientX - geste.x, e.clientY - geste.y) > 8) geste.glisse = true;
        if (geste?.glisse) {
            decalage.x -= (e.clientX - d.x) / zoom;
            decalage.z -= (e.clientY - d.y) / zoom;
            montrer(null);
        }
        d.x = e.clientX; d.y = e.clientY;
    });
    const lever = (e) => {
        if (!doigts.delete(e.pointerId)) return;
        if (e.type === 'pointerup' && geste && !geste.pince && !geste.glisse) {
            decalage = { x: 0, z: 0 };
            if (e.pointerType !== 'mouse') montrer(zoneSous(inverse(e.clientX, e.clientY)), e.clientX, e.clientY, false);
            clic(e.clientX, e.clientY);
        }
        if (!doigts.size) geste = null;
    };
    canvas.addEventListener('pointerup', lever);
    canvas.addEventListener('pointercancel', lever);
    canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !doigts.size) montrer(null); });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomer(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // ---------- Le dessin ----------
    const rect = (x0, z0, x1, z1, couleur, rond = 0) => {
        g.fillStyle = couleur;
        g.beginPath();
        g.roundRect((x0 - cx) * zoom + l / 2, (z0 - cz) * zoom + h / 2, (x1 - x0) * zoom, (z1 - z0) * zoom, rond * zoom);
        g.fill();
    };
    const ecrire = (texte, x, z, taillePx, couleur = '#2b2533', fond = 'rgba(255,255,255,0.82)') => {
        const p = projeter(x, 0, z);
        g.font = `700 ${taillePx}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const large = g.measureText(texte).width + taillePx;
        g.fillStyle = fond;
        g.beginPath();
        g.roundRect(p.x - large / 2, p.y - taillePx * 0.8, large, taillePx * 1.6, taillePx * 0.5);
        g.fill();
        g.fillStyle = couleur;
        g.fillText(texte, p.x, p.y);
    };
    function arbre(x, z) {
        const p = projeter(x, 0, z), r = 1.7 * zoom;
        if (p.x < -r * 2 || p.x > l + r * 2 || p.y < -r * 2 || p.y > h + r * 2) return;
        g.fillStyle = 'rgba(0,0,0,0.18)';
        g.beginPath(); g.ellipse(p.x, p.y + r * 0.35, r, r * 0.45, 0, 0, 7); g.fill();
        g.fillStyle = '#3e8a46';
        g.beginPath(); g.arc(p.x, p.y - r * 0.4, r, 0, 7); g.fill();
        g.fillStyle = '#58ab55';
        g.beginPath(); g.arc(p.x - r * 0.25, p.y - r * 0.65, r * 0.62, 0, 7); g.fill();
    }

    const couleur = (c) => `#${c.getHexString()}`;
    const PEAUX = ['#f2c9a0', '#d9a066', '#a86f46', '#f7d7b5'];
    const CHEVEUX = ['#2a1c14', '#5a3b22', '#c99a4a', '#1a1a1a', '#8a8a8a'];
    // Un petit personnage : grosse tête, deux jambes qui trottent
    function bonhomme(a) {
        const p = projeter(a.x, 0, a.z);
        const u = Math.max(9, zoom * 1.55) * (a.type === 'joueur' || a.type === 'camarade' ? 1.2 : 1);
        if (p.x < -u || p.x > l + u || p.y < -u || p.y > h + u * 2) return;
        const pas = a.marche > 0.15 ? Math.sin(a.phase) * u * 0.11 : 0;
        g.fillStyle = 'rgba(0,0,0,0.22)';
        g.beginPath(); g.ellipse(p.x, p.y, u * 0.36, u * 0.13, 0, 0, 7); g.fill();
        if (a.type === 'joueur' || a.type === 'camarade') {
            g.strokeStyle = a.type === 'joueur' ? '#ffd23f' : '#ff9a3c';
            g.lineWidth = Math.max(2, u * 0.09);
            g.beginPath(); g.ellipse(p.x, p.y, u * 0.55, u * 0.24, 0, 0, 7); g.stroke();
        }
        g.fillStyle = '#35384a';
        g.fillRect(p.x - u * 0.2, p.y - u * 0.3 + Math.max(0, pas), u * 0.15, u * 0.3 - Math.abs(pas));
        g.fillRect(p.x + u * 0.05, p.y - u * 0.3 + Math.max(0, -pas), u * 0.15, u * 0.3 - Math.abs(pas));
        g.fillStyle = a.veste ? couleur(a.veste) : '#8a8f9a';
        g.beginPath(); g.roundRect(p.x - u * 0.28, p.y - u * 0.72, u * 0.56, u * 0.46, u * 0.14); g.fill();
        if (a.chasuble) {
            g.fillStyle = '#e3121f';
            g.fillRect(p.x - u * 0.2, p.y - u * 0.7, u * 0.4, u * 0.38);
            if (u > 24) {
                g.fillStyle = '#fff';
                g.font = `800 ${u * 0.17}px system-ui, sans-serif`;
                g.textAlign = 'center'; g.textBaseline = 'middle';
                g.fillText('CGT', p.x, p.y - u * 0.5);
            }
        }
        g.fillStyle = PEAUX[a.i % PEAUX.length];
        g.beginPath(); g.arc(p.x, p.y - u * 0.98, u * 0.3, 0, 7); g.fill();
        g.fillStyle = CHEVEUX[(a.i * 3) % CHEVEUX.length];
        g.beginPath(); g.arc(p.x, p.y - u * 1.05, u * 0.31, Math.PI, 0); g.fill();
        g.fillStyle = '#1a1420';
        g.fillRect(p.x - u * 0.13, p.y - u * 0.97, u * 0.07, u * 0.08);
        g.fillRect(p.x + u * 0.06, p.y - u * 0.97, u * 0.07, u * 0.08);
        if (a.type === 'chef') {
            g.fillStyle = '#d31b2b';
            g.fillRect(p.x - u * 0.04, p.y - u * 0.7, u * 0.08, u * 0.3);
        }
    }

    const cligne = (t) => 0.5 + 0.5 * Math.sin(t * 5);

    function dessiner({ t, dt, destination, cible, lieuIncident }) {
        const p = partie();
        cadrer(dt);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        // L’herbe, la route vers la ville, la cour de l’usine
        g.fillStyle = '#8fd17a';
        g.fillRect(0, 0, l, h);
        rect(-78, -255, 78, 14, '#a9d98f');
        rect(-7, -255, 7, 16, '#8d909c');
        for (let z = -250; z < 14; z += 8) rect(-0.3, z, 0.3, z + 3.5, '#f4f1e4');
        rect(USINE.x0, USINE.z0, USINE.x1, USINE.z1, '#d9d4c6', 3);
        rect(-3.5, USINE.z0, 3.5, USINE.z1, '#c9c3b2');

        const appel = zonesAppel(p, lieuIncident);
        for (const z of ZONES) {
            const e = EMPRISES[z.id];
            rect(e.x0 + 0.3, e.z0 + 0.3, e.x1 - 0.3, e.z1 - 0.3, e.sol, 1.2);
            // Un carrelage discret
            g.strokeStyle = 'rgba(255,255,255,0.35)';
            g.lineWidth = 1;
            for (let x = e.x0 + 4; x < e.x1; x += 4) {
                const a = projeter(x, 0, e.z0 + 0.6), b = projeter(x, 0, e.z1 - 0.6);
                g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
            }
            if (appel.has(z.id)) rect(e.x0 + 0.3, e.z0 + 0.3, e.x1 - 0.3, e.z1 - 0.3, `rgba(255,208,0,${0.18 + 0.4 * cligne(t)})`, 1.2);
        }

        // Les murs, les machines, les immeubles : ce sont les obstacles de la ville, vus de dessus
        const haut = inverse(0, 0), bas = inverse(l, h);
        for (const c of monde.colliders) {
            if (c.x1 < haut.x || c.x0 > bas.x || c.z1 < haut.z || c.z0 > bas.z + 8) continue;
            const grand = c.x1 - c.x0 > 6 && c.z1 - c.z0 > 6 && c.h > 3;
            const relief = Math.min(1.1, (c.h || 1.2) * 0.22);
            rect(c.x0, c.z0, c.x1, c.z1, grand ? '#7d6a8f' : '#6d6f82', 0.2);
            rect(c.x0, c.z0 - relief, c.x1, c.z1 - relief, grand ? '#d9806a' : c.h > 3 ? '#efe7d6' : '#8fa3bf', 0.3);
            if (grand) rect(c.x0 + 0.8, c.z0 - relief + 0.8, c.x1 - 0.8, c.z1 - relief - 0.8, '#e8957c', 0.3);
        }
        for (const [x, z] of DECOR) arbre(x, z);

        // Les chefs entendent autour d’eux tant que la CGT est peu nombreuse
        if (p.sousSurveillance) {
            for (const r of rondes) {
                const q = projeter(r.ag.x, 0, r.ag.z);
                g.fillStyle = 'rgba(255,59,48,0.14)';
                g.strokeStyle = 'rgba(255,59,48,0.8)';
                g.lineWidth = 2;
                g.beginPath(); g.arc(q.x, q.y, portee * zoom, 0, 7); g.fill(); g.stroke();
            }
        }

        if (destination) {
            const q = projeter(destination.x, 0, destination.z);
            g.strokeStyle = '#ffb300';
            g.lineWidth = 3;
            g.beginPath(); g.arc(q.x, q.y, 6 + 3 * cligne(t), 0, 7); g.stroke();
        }
        if (cible) {
            const q = projeter(cible.x, 0, cible.z);
            g.fillStyle = `rgba(227,18,31,${0.3 + 0.5 * cligne(t)})`;
            g.beginPath(); g.arc(q.x, q.y, Math.max(8, zoom), 0, 7); g.fill();
        }

        // Du fond vers l’avant, pour que les uns passent devant les autres
        for (const a of [...foule.agents].sort((a, b) => a.z - b.z)) bonhomme(a);

        const petit = Math.max(10, Math.min(15, zoom * 1.1));
        for (const z of ZONES) {
            const e = EMPRISES[z.id], n = p.nombreZone(z.id);
            // De près, le nom et le compte ; de loin, le strict nécessaire
            const texte = zoom > 7 ? `${z.court} · ${n}/${z.effectif}${p.sections[z.id] ? ' 🚩' : ''}` : `${z.court} ${n}`;
            ecrire(texte, (e.x0 + e.x1) / 2, e.z0 + 2.4, petit, n ? '#b3121f' : '#4a4456');
        }
        for (const lieu of Object.values(lieux)) if (lieu !== lieux.atelier && lieu !== lieux.quai) ecrire(lieu.nom, lieu.x, lieu.z - 3.5, petit, '#fff', 'rgba(43,37,51,0.85)');
        remplir();
    }

    return { projeter, inverse, dessiner, zoomer, cadrer: () => cadrer(0, true), cacher: () => montrer(null) };
}
