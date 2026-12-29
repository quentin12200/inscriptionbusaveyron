// La ville de Valmerande et les ateliers Korvane, entièrement construits par le code.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hasard } from './jeu.js';

export const DEPART = { x: -27, z: 88 };
export const LIMITES = { x0: -78, x1: 78, z0: -255, z1: 113 };

export const LIEUX = {
    atelier: { x: -28, z: 84, nom: 'Atelier' },
    local: { x: -28, z: 32, nom: 'Local syndical' },
    portail: { x: 0, z: 18, nom: 'Portail' },
    direction: { x: 38, z: 46, nom: 'Direction' },
    quai: { x: 55, z: 85, nom: 'Quai de livraison' },
    ul: { x: -10.5, z: -60, nom: 'Union locale' },
    ud: { x: 10.5, z: -170, nom: 'Union départementale' },
    mairie: { x: 0, z: -216, nom: 'Place de la Mairie' }
};

export const CARREFOURS = [-30, -85, -140, -182];

export const POSTES = {
    samira: [-38, 94], bruno: [-18, 96], karim: [-44, 78], elodie: [-20, 76], lucas: [-34, 72],
    nadia: [-13, 90], jeanmarc: [-40, 86], ines: [-27, 99],
    fatou: [-14, 52], thomas: [-34, 56], aurelie: [9, 58], said: [9, 24],
    marc: [18, 74], julie: [31, 88], kevin: [44, 76],
    claire: [27, 50], olivier: [36, 52], leila: [47, 50],
    hugo: [-10.6, -8], sandrine: [10.6, -62], mehdi: [10.6, -112], paul: [-10.6, -166], yvette: [-19, -111]
};

// ---------- Textures dessinées au vol ----------

function toile(w, h, dessin, { couleur = true, repeter = true } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    dessin(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (couleur) t.colorSpace = THREE.SRGBColorSpace;
    if (repeter) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
}

function grain(g, w, h, rng, n, teintes, taille = 2) {
    for (let i = 0; i < n; i++) {
        g.fillStyle = teintes[Math.floor(rng() * teintes.length)];
        g.fillRect(rng() * w, rng() * h, taille * (0.5 + rng()), taille * (0.5 + rng()));
    }
}

function texturesSol(rng) {
    const asphalte = toile(512, 512, (g, w, h) => {
        g.fillStyle = '#34363b'; g.fillRect(0, 0, w, h);
        grain(g, w, h, rng, 9000, ['#3d3f45', '#2b2d31', '#44464c', '#303237'], 2);
        g.strokeStyle = 'rgba(15,15,18,0.55)';
        for (let i = 0; i < 9; i++) {
            let x = rng() * w, y = rng() * h;
            g.beginPath(); g.moveTo(x, y);
            for (let k = 0; k < 7; k++) { x += (rng() - 0.5) * 60; y += rng() * 34; g.lineTo(x, y); }
            g.stroke();
        }
    });
    const paves = toile(512, 512, (g, w, h) => {
        g.fillStyle = '#3a3836'; g.fillRect(0, 0, w, h);
        for (let ligne = 0; ligne < 16; ligne++) {
            for (let col = -1; col < 12; col++) {
                const x = col * 46 + (ligne % 2) * 23, y = ligne * 32;
                const v = 92 + Math.floor(rng() * 40);
                g.fillStyle = `rgb(${v + 6},${v},${v - 6})`;
                g.beginPath(); g.roundRect(x + 2, y + 2, 42, 28, 6); g.fill();
            }
        }
        grain(g, w, h, rng, 2500, ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.08)']);
    });
    const beton = toile(512, 512, (g, w, h) => {
        g.fillStyle = '#6c6a66'; g.fillRect(0, 0, w, h);
        grain(g, w, h, rng, 7000, ['#757370', '#63615d', '#807d77', '#5b5955'], 3);
        for (let i = 0; i < 24; i++) {
            const x = rng() * w, y = rng() * h, r = 10 + rng() * 40;
            const d = g.createRadialGradient(x, y, 0, x, y, r);
            d.addColorStop(0, 'rgba(30,28,26,0.28)'); d.addColorStop(1, 'rgba(30,28,26,0)');
            g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        g.strokeStyle = 'rgba(30,30,30,0.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    });
    return { asphalte, paves, beton };
}

// Façades : 8 × 8 fenêtres, certaines allumées (carte émissive séparée)
function facade(rng, style) {
    const allumees = [];
    for (let i = 0; i < 64; i++) allumees.push(rng() < style.lumiere ? style.teintes[Math.floor(rng() * style.teintes.length)] : null);
    const dessiner = (g, w, h, emissif) => {
        g.fillStyle = emissif ? '#000' : style.mur; g.fillRect(0, 0, w, h);
        if (!emissif) {
            grain(g, w, h, rng, 2600, ['rgba(0,0,0,0.07)', 'rgba(255,255,255,0.06)'], 3);
            if (style.briques) {
                g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1;
                for (let y = 0; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
            }
        }
        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const x = c * 64 + 32 - style.fw / 2, y = l * 64 + 32 - style.fh / 2 - 2;
                const lum = allumees[l * 8 + c];
                if (!emissif) {
                    g.fillStyle = style.cadre; g.fillRect(x - 3, y - 3, style.fw + 6, style.fh + 6);
                    const d = g.createLinearGradient(x, y, x + style.fw, y + style.fh);
                    d.addColorStop(0, '#2b3a52'); d.addColorStop(1, '#0e1420');
                    g.fillStyle = d; g.fillRect(x, y, style.fw, style.fh);
                    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 4, y + style.fh + 3, style.fw + 8, 3);
                }
                if (lum) {
                    g.fillStyle = emissif ? lum : 'rgba(255,220,160,0.25)';
                    g.fillRect(x, y, style.fw, style.fh);
                    if (emissif) {
                        g.fillStyle = 'rgba(0,0,0,0.45)';
                        g.fillRect(x, y, style.fw, style.fh * (0.15 + rng() * 0.4));
                        if (rng() < 0.3) { g.fillStyle = '#000'; g.fillRect(x + 4 + rng() * (style.fw - 14), y + style.fh * 0.45, 8, style.fh * 0.55); }
                    }
                }
                g.fillStyle = emissif ? '#000' : style.cadre;
                g.fillRect(x + style.fw / 2 - 1, y, 2, style.fh);
            }
        }
    };
    return {
        couleur: toile(512, 512, (g, w, h) => dessiner(g, w, h, false)),
        emissif: toile(512, 512, (g, w, h) => dessiner(g, w, h, true))
    };
}

const STYLES = [
    { mur: '#cfc3b0', cadre: '#efe9dd', fw: 24, fh: 38, lumiere: 0.3, teintes: ['#ffd59a', '#ffe7bd', '#ffc070'] },
    { mur: '#b3705a', cadre: '#e8ded0', fw: 22, fh: 34, lumiere: 0.34, teintes: ['#ffcb85', '#ffdca8'], briques: true },
    { mur: '#8f9aa6', cadre: '#566070', fw: 46, fh: 36, lumiere: 0.4, teintes: ['#cfe4ff', '#e8f2ff', '#9ec6ff'] },
    { mur: '#d8a57c', cadre: '#f3e8d8', fw: 20, fh: 40, lumiere: 0.26, teintes: ['#ffd59a', '#ffb45e'] },
    { mur: '#a7a59c', cadre: '#dcd9ce', fw: 34, fh: 28, lumiere: 0.3, teintes: ['#fff0c4', '#bfe0ff'] },
    { mur: '#6f7f7a', cadre: '#c9d2cc', fw: 26, fh: 32, lumiere: 0.36, teintes: ['#ffe2a8', '#d6fff0'] }
];

// ---------- Assemblage de géométries ----------

class Lot {
    constructor() { this.geos = []; }
    ajouter(geo, couleur, mat) {
        const g = geo.index ? geo.toNonIndexed() : geo;
        if (mat) g.applyMatrix4(mat);
        const n = g.attributes.position.count;
        const c = couleur instanceof THREE.Color ? couleur : new THREE.Color(couleur);
        const col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        this.geos.push(g);
        return g;
    }
    boite(x, y, z, w, h, d, couleur, rotY = 0) {
        const g = new THREE.BoxGeometry(w, h, d);
        if (rotY) g.rotateY(rotY);
        g.translate(x, y, z);
        return this.ajouter(g, couleur);
    }
    cylindre(x, y, z, r0, r1, h, couleur, seg = 10) {
        const g = new THREE.CylinderGeometry(r0, r1, h, seg);
        g.translate(x, y, z);
        return this.ajouter(g, couleur);
    }
    maillage(materiau, ombre = true) {
        if (!this.geos.length) return null;
        const g = mergeGeometries(this.geos, false);
        this.geos.forEach((x) => x.dispose());
        this.geos = [];
        const m = new THREE.Mesh(g, materiau);
        m.castShadow = ombre; m.receiveShadow = ombre;
        return m;
    }
}

export function panneau(texte, { couleur = '#ff3b4a', fond = null, taille = 1, lueur = true, police = '800' } = {}) {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const fonte = `${police} 84px "Arial Narrow", "Roboto Condensed", Impact, sans-serif`;
    g.font = fonte;
    const largeur = Math.ceil(g.measureText(texte).width) + 70;
    c.width = largeur; c.height = 140;
    g.font = fonte;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (fond) { g.fillStyle = fond; g.beginPath(); g.roundRect(4, 4, largeur - 8, 132, 18); g.fill(); }
    if (lueur) {
        g.shadowColor = couleur; g.shadowBlur = 26;
        g.strokeStyle = couleur; g.lineWidth = 9;
        g.strokeText(texte, largeur / 2, 74); g.strokeText(texte, largeur / 2, 74);
        g.shadowBlur = 8; g.fillStyle = '#fff4ee';
    } else {
        g.fillStyle = couleur;
    }
    g.fillText(texte, largeur / 2, 74);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const h = 1.4 * taille;
    const geo = new THREE.PlaneGeometry(h * largeur / 140, h);
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    return new THREE.Mesh(geo, mat);
}

const ENSEIGNES = [
    'BOULANGERIE DU MATIN', 'CAFÉ DES CANUTS', 'PHARMACIE', 'LIBRAIRIE L’ÉCHO', 'BAR DE LA GARE', 'CINÉ LUMIÈRE',
    'TABAC · PRESSE', 'FLEURS', 'LAVERIE', 'CYCLES ANATOLE', 'OPTIQUE', 'MUTUELLE', 'HÔTEL DU PONT',
    'PIZZA NONNA', 'COIFFURE', 'QUINCAILLERIE', 'CHEZ MOMO', 'PRIMEURS', 'BRASSERIE LE PHARE', 'RADIO VALMERANDE',
    'THÉÂTRE', 'DISQUES', 'BOUCHERIE', 'CRÊPERIE', 'IMPRIMERIE', 'AUTO-ÉCOLE', 'CRÉDIT DU VAL', 'JOUETS',
    'SNACK 24H', 'PÂTISSERIE', 'FRIPERIE', 'CAVE À VINS'
];

const NEONS = ['#ff3b4a', '#31d6ff', '#ffb02e', '#ff4fd8', '#52ff9a', '#b58cff', '#fff06a'];

export function construireMonde(scene, graine = 7) {
    const rng = hasard(graine);
    const entre = (a, b) => a + rng() * (b - a);
    const choix = (l) => l[Math.floor(rng() * l.length)];

    const colliders = [];
    const solide = (x0, x1, z0, z1, h = 0) => colliders.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h });

    const decor = new Lot();    // objets mats
    const toits = new Lot();
    const lueurs = new Lot();   // éléments qui brillent la nuit
    const marques = new Lot();  // peinture au sol
    const facades = STYLES.map(() => new Lot());
    const sources = [];         // lumières fixes : { x, y, z, couleur, force }
    const halos = [];           // points lumineux
    const enseignes = new THREE.Group();
    scene.add(enseignes);
    const fumees = [];          // cheminées

    // ----- Sols -----
    const tex = texturesSol(rng);
    function sol(x0, x1, z0, z1, y, texture, echelle, teinte = 0xffffff, rugosite = 0.82) {
        const w = x1 - x0, d = z1 - z0;
        const g = new THREE.PlaneGeometry(w, d);
        g.rotateX(-Math.PI / 2);
        const t = texture.clone();
        t.repeat.set(w / echelle, d / echelle);
        t.needsUpdate = true;
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, color: teinte, roughness: rugosite, metalness: 0.05 }));
        m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
        m.receiveShadow = true;
        scene.add(m);
    }
    sol(-240, 240, -360, 240, -0.03, tex.asphalte, 14, 0x777780);
    sol(-62, 62, 20, 116, 0, tex.beton, 9);
    sol(-50, -8, 66, 104, 0.012, tex.beton, 5, 0xb9a892);
    sol(12, 54, 66, 104, 0.012, tex.beton, 6, 0x9aa3ac);
    // Avenue et rues transversales
    sol(-8, 8, -198, 20, 0.02, tex.asphalte, 8, 0xffffff, 0.55);
    for (const z of CARREFOURS.slice(0, 3)) sol(-80, 80, z - 5, z + 5, 0.024, tex.asphalte, 8, 0xffffff, 0.55);
    const coupes = [20, -25, -35, -80, -90, -135, -145, -198];
    for (let i = 0; i < coupes.length; i += 2) {
        sol(-12, -8, coupes[i + 1], coupes[i], 0.04, tex.paves, 4);
        sol(8, 12, coupes[i + 1], coupes[i], 0.04, tex.paves, 4);
    }
    sol(-44, 44, -250, -198, 0.03, tex.paves, 5, 0xe8dccb, 0.6);
    sol(-36, -12, -128, -98, 0.036, tex.paves, 5, 0xd9c3a5);
    // Marquage : ligne médiane et passages piétons
    for (let z = 16; z > -196; z -= 6) {
        if (CARREFOURS.some((c) => Math.abs(z - c) < 9)) continue;
        marques.boite(0, 0.045, z, 0.18, 0.004, 2.6, '#c9c6b8');
    }
    for (const c of CARREFOURS.slice(0, 3)) {
        for (let x = -7; x <= 7; x += 1.6) {
            marques.boite(x, 0.046, c + 6.4, 0.8, 0.004, 2.6, '#d4d1c4');
            marques.boite(x, 0.046, c - 6.4, 0.8, 0.004, 2.6, '#d4d1c4');
        }
    }
    for (let x = 14; x < 54; x += 4) marques.boite(x, 0.02, 68, 0.14, 0.004, 3.4, '#e8c53a');

    // ----- Immeubles -----
    let prochaineEnseigne = 0;
    function immeuble(x0, x1, z0, z1, h, { style = Math.floor(rng() * STYLES.length), teinte = null, vitrine = null, solidite = true } = {}) {
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
        const couleur = teinte ? new THREE.Color(teinte) : new THREE.Color().setHSL(entre(0, 1), entre(0.05, 0.28), entre(0.62, 0.86));
        const faces = [
            [w, cx, z1, 0], [w, cx, z0, Math.PI],
            [d, x1, cz, Math.PI / 2], [d, x0, cz, -Math.PI / 2]
        ];
        for (const [larg, px, pz, rot] of faces) {
            const g = new THREE.PlaneGeometry(larg, h);
            const uv = g.attributes.uv;
            const du = Math.floor(rng() * 8) / 8, dv = Math.floor(rng() * 8) / 8;
            const nu = Math.max(1, Math.round(larg / 2.8)) / 8, nv = Math.max(1, Math.round(h / 3.2)) / 8;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, du + uv.getX(i) * nu, dv + uv.getY(i) * nv);
            g.rotateY(rot);
            g.translate(px, h / 2, pz);
            facades[style].ajouter(g, couleur);
        }
        toits.boite(cx, h + 0.15, cz, w + 0.3, 0.3, d + 0.3, couleur.clone().multiplyScalar(0.45));
        // Détails de toiture, tous différents
        const n = 1 + Math.floor(rng() * 4);
        for (let i = 0; i < n; i++) {
            const tx = entre(x0 + 1, x1 - 1), tz = entre(z0 + 1, z1 - 1), sorte = rng();
            if (sorte < 0.4) decor.boite(tx, h + 0.75, tz, entre(0.8, 2.2), entre(0.6, 1.2), entre(0.8, 2), '#8b8f96');
            else if (sorte < 0.62) { decor.cylindre(tx, h + 1.6, tz, 0.9, 0.9, 1.7, '#6e5a48'); decor.cylindre(tx, h + 2.8, tz, 0, 1, 0.7, '#4a3d33'); }
            else if (sorte < 0.85) { decor.cylindre(tx, h + 2, tz, 0.04, 0.04, 3.6, '#33363c', 5); lueurs.boite(tx, h + 3.85, tz, 0.16, 0.16, 0.16, new THREE.Color(3, 0.2, 0.2)); }
            else decor.boite(tx, h + 1, tz, 0.7, 2, 0.7, '#7d4a3a');
        }
        if (rng() < 0.55) decor.boite(cx, 3.6, cz, w + 0.45, 0.22, d + 0.45, couleur.clone().multiplyScalar(0.7));
        if (vitrine) devanture(x0, x1, z0, z1, vitrine, couleur);
        if (solidite) solide(x0, x1, z0, z1, h);
    }

    // Rez-de-chaussée commerçant tourné vers l'avenue (cote : +1 = façade à l'est, -1 = à l'ouest)
    function devanture(x0, x1, z0, z1, { cote, nom = null, couleur = null }, teinte) {
        const x = cote > 0 ? x1 + 0.06 : x0 - 0.06;
        const cz = (z0 + z1) / 2, d = z1 - z0;
        const neon = new THREE.Color(couleur || choix(NEONS));
        const texte = nom || ENSEIGNES[prochaineEnseigne++ % ENSEIGNES.length];
        const vitre = neon.clone().lerp(new THREE.Color('#ffd9a0'), 0.7).multiplyScalar(0.8);
        lueurs.boite(x, 1.45, cz, 0.08, 2.1, d * 0.72, vitre);
        for (let z = z0 + d * 0.14; z <= z1 - d * 0.13; z += 1.4) decor.boite(x + cote * 0.05, 1.45, z, 0.08, 2.2, 0.09, '#22242a');
        decor.boite(x + cote * 0.06, 0.25, cz, 0.14, 0.5, d * 0.76, teinte.clone().multiplyScalar(0.4));
        if (rng() < 0.6) {
            const bandes = new THREE.Color(choix(['#b3262e', '#2f6f4e', '#24508f', '#c77b23', '#5b3b8c']));
            const n = Math.floor(d * 0.72 / 0.8);
            for (let i = 0; i < n; i++) {
                const g = new THREE.BoxGeometry(1.3, 0.1, 0.8);
                g.rotateZ(-cote * 0.3);
                g.translate(x + cote * 0.65, 2.75, cz - d * 0.36 + 0.4 + i * 0.8);
                decor.ajouter(g, i % 2 ? '#e8e2d4' : bandes);
            }
        }
        const p = panneau(texte, { couleur: '#' + neon.getHexString(), taille: 0.85 });
        const largeur = p.geometry.parameters.width;
        const echelle = Math.min(1, (d * 0.94) / largeur);
        p.scale.setScalar(echelle);
        p.position.set(x + cote * 0.18, 3.45, cz);
        p.rotation.y = cote * Math.PI / 2;
        enseignes.add(p);
        sources.push({ x: x + cote * 1.6, y: 2.6, z: cz, couleur: neon.clone(), force: 0.75 });
        // Enseigne drapeau verticale, de temps en temps
        if (rng() < 0.28) {
            const v = panneau(choix(['HÔTEL', 'BAR', 'CINÉ', 'CAFÉ', 'OUVERT', '24 H']), { couleur: choix(NEONS), taille: 0.9 });
            v.position.set(x + cote * 1.3, entre(4.6, 6.5), z0 + 0.8);
            enseignes.add(v);
        }
    }

    // Lieux réservés le long de l'avenue
    const reserves = [
        { cote: -1, z0: -16, z1: 0, id: 'ribelle', nom: 'TRANSPORTS RIBELLE', teinte: '#7f93ad', couleur: '#31d6ff', h: 8 },
        { cote: -1, z0: -68, z1: -52, id: 'ul', nom: 'UNION LOCALE CGT', teinte: '#d8646a', couleur: '#ff3b4a', h: 11 },
        { cote: 1, z0: -70, z1: -54, id: 'clinique', nom: 'CLINIQUE DES TILLEULS', teinte: '#e8efe9', couleur: '#52ff9a', h: 14 },
        { cote: 1, z0: -122, z1: -102, id: 'hyper', nom: 'HYPER GRANDVAL', teinte: '#e8c8a0', couleur: '#ffb02e', h: 9 },
        { cote: -1, z0: -176, z1: -156, id: 'lycee', nom: 'LYCÉE DU BELVÉDÈRE', teinte: '#d5c6a2', couleur: '#fff06a', h: 12 },
        { cote: 1, z0: -178, z1: -162, id: 'ud', nom: 'UNION DÉPARTEMENTALE CGT', teinte: '#d8646a', couleur: '#ff3b4a', h: 13 }
    ];
    const troncons = [[-23, 17], [-78, -37], [-133, -92], [-196, -147]];
    for (const cote of [-1, 1]) {
        for (const [za, zb] of troncons) {
            // Première rangée : sur l'avenue
            let z = za;
            while (z < zb - 4) {
                const marche = cote < 0 && z < -97 && z + 8 > -129;
                if (marche) { z = -97; continue; }
                const special = reserves.find((r) => r.cote === cote && z >= r.z0 - 6 && z < r.z1 && r.z0 < zb && r.z1 > za);
                if (special && !special.fait) {
                    special.fait = true;
                    const xa = cote * 12, xb = cote * 27;
                    immeuble(Math.min(xa, xb), Math.max(xa, xb), special.z0, special.z1, special.h,
                        { teinte: special.teinte, vitrine: { cote: -cote, nom: special.nom, couleur: special.couleur } });
                    z = special.z1 + 0.4;
                    continue;
                }
                const prochain = reserves.filter((r) => r.cote === cote && !r.fait && r.z0 > z && r.z0 < zb).map((r) => r.z0);
                const limite = Math.min(zb, ...prochain, (cote < 0 && z < -128) ? -128.5 : zb);
                const larg = Math.min(entre(7, 13), limite - z);
                if (larg < 4) { z = limite + 0.01; continue; }
                const prof = entre(10, 15);
                const xa = cote * 12, xb = cote * (12 + prof);
                immeuble(Math.min(xa, xb), Math.max(xa, xb), z, z + larg, entre(8, 21), { vitrine: { cote: -cote } });
                z += larg + (rng() < 0.18 ? entre(1.6, 3) : 0.05);
            }
            // Rangées arrière, plus hautes
            for (const [debut, fin] of [[30, 48], [52, 77]]) {
                let zz = za;
                while (zz < zb - 5) {
                    const larg = Math.min(entre(8, 17), zb - zz);
                    const xa = cote * entre(debut, debut + 3), xb = cote * entre(fin - 5, fin);
                    immeuble(Math.min(xa, xb), Math.max(xa, xb), zz, zz + larg, entre(10, debut > 40 ? 34 : 24));
                    zz += larg + entre(0.5, 3);
                }
            }
        }
    }
    // Horizon : silhouettes lointaines pour ne jamais voir le vide
    for (let i = 0; i < 150; i++) {
        const a = (i / 150) * Math.PI * 2 + entre(-0.02, 0.02);
        const rx = entre(105, 165), rz = entre(215, 265);
        const x = Math.cos(a) * rx, z = -70 + Math.sin(a) * rz;
        if (Math.abs(x) < 82 && z > -270 && z < 128) continue;
        const w = entre(8, 20);
        immeuble(x - w / 2, x + w / 2, z - w / 2, z + w / 2, entre(12, 48), { solidite: false });
    }

    // ----- Place de la Mairie -----
    immeuble(-26, 26, -272, -256, 14, { style: 0, teinte: '#f1e2c4' });
    immeuble(-7, 7, -266, -254, 22, { style: 3, teinte: '#f6ead0' });
    decor.cylindre(0, 24.5, -260, 0, 8.5, 6, '#3d4a5c', 4);
    lueurs.cylindre(0, 18.5, -253.8, 0.001, 0.001, 0.1, '#ffffff', 4);
    const horloge = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
    horloge.position.set(0, 18.5, -253.85);
    scene.add(horloge);
    lueurs.boite(0, 19.2, -253.75, 0.16, 1.6, 0.05, '#05060a');
    lueurs.boite(0.55, 18.5, -253.75, 1.2, 0.16, 0.05, '#05060a');
    for (let x = -21; x <= 21; x += 6) {
        decor.cylindre(x, 4, -254.4, 0.55, 0.65, 8, '#efe5cf', 12);
        halos.push({ x, y: 8.4, z: -254, couleur: new THREE.Color('#ffd9a0'), taille: 2.4 });
    }
    decor.boite(0, 8.5, -254.6, 46, 0.9, 2.4, '#e3d5b6');
    const mairie = panneau('MAIRIE DE VALMERANDE', { couleur: '#3a2c1c', lueur: false, fond: '#f1e2c4', taille: 1.3 });
    mairie.position.set(0, 9.9, -253.7);
    enseignes.add(mairie);
    for (const x of [-44, 44]) for (let z = -245; z < -200; z += 15) immeuble(x < 0 ? x - 16 : x, x < 0 ? x : x + 16, z, z + 14, entre(10, 17), { vitrine: { cote: x < 0 ? 1 : -1 } });
    // Fontaine
    decor.cylindre(-22, 0.4, -224, 5, 5.3, 0.8, '#b9ae99', 28);
    lueurs.cylindre(-22, 0.82, -224, 4.4, 4.4, 0.06, new THREE.Color(0.1, 0.45, 0.7), 28);
    decor.cylindre(-22, 1.8, -224, 0.5, 0.8, 2.6, '#b9ae99');
    decor.cylindre(-22, 3.2, -224, 1.6, 0.6, 0.5, '#b9ae99', 16);
    solide(-27, -17, -229, -219);
    halos.push({ x: -22, y: 3.8, z: -224, couleur: new THREE.Color('#7fd4ff'), taille: 3 });

    // ----- Marché -----
    for (let i = 0; i < 8; i++) {
        const x = -33 + (i % 4) * 6, z = i < 4 ? -122 : -103;
        const bache = choix(['#c0392b', '#2e86c1', '#27ae60', '#d68910']);
        decor.boite(x, 0.55, z, 3.2, 1.1, 1.4, '#7b5b3a');
        for (const dx of [-1.5, 1.5]) for (const dz of [-0.8, 0.8]) decor.cylindre(x + dx, 1.4, z + dz, 0.05, 0.05, 2.8, '#888888', 5);
        decor.boite(x, 2.85, z, 3.6, 0.14, 2.2, bache);
        for (let k = 0; k < 12; k++) decor.boite(x + entre(-1.4, 1.4), 1.2, z + entre(-0.5, 0.5), 0.3, 0.22, 0.3, choix(['#e67e22', '#c0392b', '#f1c40f', '#7dbb4b']));
        lueurs.boite(x, 2.6, z, 2.4, 0.06, 0.06, new THREE.Color(2.2, 1.7, 0.9));
        solide(x - 1.7, x + 1.7, z - 0.8, z + 0.8);
    }
    const marche = panneau('MARCHÉ', { couleur: '#fff06a', taille: 1.4 });
    marche.position.set(-24, 5, -112);
    marche.rotation.y = Math.PI / 2;
    enseignes.add(marche);

    // ----- Usine Korvane -----
    function mur(x0, z0, x1, z1, h = 2.4, couleur = '#8d8f94', ep = 0.5) {
        const w = Math.abs(x1 - x0) || ep, d = Math.abs(z1 - z0) || ep;
        decor.boite((x0 + x1) / 2, h / 2, (z0 + z1) / 2, w, h, d, couleur);
        decor.boite((x0 + x1) / 2, h + 0.08, (z0 + z1) / 2, w + 0.1, 0.16, d + 0.1, '#e0a92e');
        solide((x0 + x1) / 2 - w / 2, (x0 + x1) / 2 + w / 2, (z0 + z1) / 2 - d / 2, (z0 + z1) / 2 + d / 2);
    }
    // Clôture du site
    function grille(x0, z0, x1, z1) {
        const long = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(long / 1.1);
        for (let i = 0; i <= n; i++) decor.cylindre(x0 + (x1 - x0) * i / n, 1.1, z0 + (z1 - z0) * i / n, 0.05, 0.05, 2.2, '#2c3038', 5);
        const horizontal = Math.abs(x1 - x0) > Math.abs(z1 - z0);
        for (const y of [0.5, 1.9]) decor.boite((x0 + x1) / 2, y, (z0 + z1) / 2, horizontal ? long : 0.09, 0.09, horizontal ? 0.09 : long, '#2c3038');
        solide(x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2);
    }
    grille(-62, 20, -9, 20); grille(9, 20, 62, 20);
    grille(-62, 20, -62, 116); grille(62, 20, 62, 76); grille(62, 96, 62, 116); grille(-62, 116, 62, 116);
    // Portail
    for (const x of [-9, 9]) { decor.boite(x, 3.4, 20, 1.2, 6.8, 1.2, '#4b515c'); solide(x - 0.6, x + 0.6, 19.4, 20.6); halos.push({ x, y: 7.2, z: 20, couleur: new THREE.Color('#ffd9a0'), taille: 2.2 }); }
    decor.boite(0, 6.6, 20, 19, 1.7, 0.5, '#20232b');
    const nomUsine = panneau('KORVANE INDUSTRIES', { couleur: '#31d6ff', taille: 1.25 });
    nomUsine.position.set(0, 6.6, 19.68);
    nomUsine.rotation.y = Math.PI;
    const nomUsine2 = panneau('KORVANE INDUSTRIES', { couleur: '#31d6ff', taille: 1.25 });
    nomUsine2.position.set(0, 6.6, 20.32);
    enseignes.add(nomUsine, nomUsine2);
    // Guérite
    decor.boite(11.6, 1.4, 23, 3, 2.8, 2.6, '#c9cbd1');
    lueurs.boite(11.6, 1.7, 21.66, 2.2, 1, 0.06, new THREE.Color(1.2, 1.1, 0.8));
    solide(10.1, 13.1, 21.7, 24.3);

    // Atelier (à ciel ouvert, pour voir à l'intérieur)
    mur(-50, 104, -8, 104); mur(-50, 66, -50, 104);
    mur(-50, 66, -31, 66); mur(-21, 66, -8, 66);
    mur(-8, 66, -8, 78); mur(-8, 90, -8, 104);
    const atelier = panneau('ATELIER DE MONTAGE', { couleur: '#ffb02e', taille: 0.9 });
    atelier.position.set(-26, 4.2, 66);
    enseignes.add(atelier);
    for (const x of [-31, -21]) decor.boite(x, 2.4, 66, 0.4, 4.8, 0.4, '#565b66');
    decor.boite(-26, 4.8, 66, 10.4, 0.3, 0.4, '#565b66');
    function machine(x, z, couleur) {
        decor.boite(x, 0.7, z, 3.4, 1.4, 1.8, couleur);
        decor.boite(x - 0.9, 1.8, z, 1.2, 0.9, 1.4, '#3b4048');
        decor.cylindre(x + 0.8, 1.9, z, 0.35, 0.35, 1, '#b8bcc4');
        decor.cylindre(x + 0.8, 2.5, z, 0.12, 0.12, 0.9, '#d98b1f');
        lueurs.boite(x + 1.71, 1.05, z, 0.04, 0.35, 0.6, new THREE.Color(0.4, 2.2, 1.2));
        lueurs.boite(x - 0.9, 2.32, z, 0.2, 0.14, 0.2, new THREE.Color(2.5, 1.3, 0.2));
        solide(x - 1.7, x + 1.7, z - 0.9, z + 0.9);
    }
    machine(-43, 99, '#2f6690'); machine(-32, 93, '#c98a1b'); machine(-22, 89, '#2f6690');
    machine(-44, 71, '#4d7c4a'); machine(-15, 71, '#c98a1b'); machine(-33, 79, '#4d7c4a');
    // Tapis roulant et caisses
    decor.boite(-14, 0.8, 100, 9, 0.18, 1.1, '#23262c');
    for (let x = -18; x <= -10; x += 1) decor.cylindre(x, 0.45, 100, 0.08, 0.08, 0.7, '#8a8f98', 6);
    for (let x = -17.5; x <= -10.5; x += 2.2) decor.boite(x, 1.2, 100, 0.8, 0.6, 0.8, '#a9804f', entre(-0.2, 0.2));
    solide(-18.6, -9.4, 99.3, 100.7);

    // Entrepôt logistique
    mur(12, 104, 54, 104, 3, '#6f7784');
    mur(12, 66, 12, 80, 3, '#6f7784'); mur(12, 92, 12, 104, 3, '#6f7784');
    const logi = panneau('LOGISTIQUE', { couleur: '#52ff9a', taille: 1 });
    logi.position.set(30, 4.4, 103.6);
    enseignes.add(logi);
    for (const x of [18, 26, 34, 42]) {
        for (const y of [0.15, 1.5, 2.85]) decor.boite(x, y, 99, 5, 0.12, 1.6, '#d9741f');
        for (const dx of [-2.4, 2.4]) decor.boite(x + dx, 1.8, 99, 0.12, 3.6, 1.6, '#2b4c7e');
        for (let k = 0; k < 9; k++) decor.boite(x + entre(-1.8, 1.8), choix([0.65, 2, 3.35]), 99 + entre(-0.3, 0.3), entre(0.6, 1.1), entre(0.5, 0.9), 0.9, choix(['#a9804f', '#8f6a40', '#b9925e']));
        solide(x - 2.6, x + 2.6, 98, 100);
    }
    function chariot(x, z, rot) {
        const g = new Lot();
        g.boite(0, 0.8, 0, 1.4, 0.9, 2, '#e8b21d'); g.boite(0, 1.75, -0.3, 1.2, 0.1, 1.2, '#22242a');
        g.boite(-0.55, 1.5, 0.25, 0.08, 1, 0.08, '#22242a'); g.boite(0.55, 1.5, 0.25, 0.08, 1, 0.08, '#22242a');
        g.boite(0, 1.3, 1.1, 1, 2.4, 0.12, '#3a3d44'); g.boite(0, 0.2, 1.6, 0.9, 0.1, 1, '#3a3d44');
        for (const dx of [-0.75, 0.75]) for (const dz of [-0.6, 0.6]) g.boite(dx, 0.35, dz, 0.25, 0.7, 0.7, '#131418');
        const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, 0, z);
        for (const geo of g.geos) { geo.applyMatrix4(m); decor.geos.push(geo); }
        solide(x - 1.1, x + 1.1, z - 1.1, z + 1.1);
    }
    chariot(24, 81, 0.7); chariot(40, 94, -2.2);
    function camion(x, z, rot, couleur, texte) {
        const g = new Lot();
        g.boite(0, 2.3, -1.2, 2.7, 2.9, 6.4, '#dfe2e8');
        g.boite(0, 1.8, 3.1, 2.6, 2.2, 1.9, couleur);
        g.boite(0, 2.4, 4.08, 2.3, 0.8, 0.08, '#1a2436');
        g.boite(0, 0.85, 0, 2.2, 0.3, 8.4, '#222429');
        for (const dx of [-1.25, 1.25]) for (const dz of [-3.4, -1.8, 2.9]) { const r = new THREE.CylinderGeometry(0.6, 0.6, 0.4, 14); r.rotateZ(Math.PI / 2); r.translate(dx, 0.6, dz); g.ajouter(r, '#101114'); }
        const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, 0, z);
        for (const geo of g.geos) { geo.applyMatrix4(m); decor.geos.push(geo); }
        for (const dx of [-0.8, 0.8]) {
            const p = new THREE.Vector3(dx, 1.25, 4.1).applyMatrix4(m);
            halos.push({ x: p.x, y: p.y, z: p.z, couleur: new THREE.Color('#fff2cc'), taille: 1.1 });
        }
        if (texte) {
            const p = panneau(texte, { couleur: '#b3262e', lueur: false, taille: 0.8 });
            const pos = new THREE.Vector3(1.37, 2.4, -1.2).applyMatrix4(m);
            p.position.copy(pos); p.rotation.y = rot + Math.PI / 2;
            enseignes.add(p);
        }
        const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
        solide(x - (c * 1.4 + s * 4.2), x + (c * 1.4 + s * 4.2), z - (s * 1.4 + c * 4.2), z + (s * 1.4 + c * 4.2));
    }
    camion(50, 92, Math.PI / 2, '#24508f', 'KORVANE');
    camion(56, 70, 0, '#b3262e', 'KORVANE');
    camion(-21, -15, Math.PI / 2, '#2f6f8f', 'RIBELLE');

    // Bureaux de la direction
    immeuble(24, 52, 24, 43, 16, { style: 2, teinte: '#c6d4e4' });
    decor.boite(38, 3.2, 44.4, 8, 0.3, 3, '#2c3038');
    lueurs.boite(38, 1.5, 43.1, 4, 2.8, 0.1, new THREE.Color(1.1, 1.2, 1.5));
    for (const x of [34.4, 41.6]) decor.cylindre(x, 1.6, 45.6, 0.12, 0.12, 3.2, '#b8bcc4');
    const direction = panneau('DIRECTION', { couleur: '#cfe4ff', taille: 0.75 });
    direction.position.set(38, 4.1, 44.6);
    enseignes.add(direction);
    // Cantine
    immeuble(-58, -40, 46, 60, 4.5, { style: 4, teinte: '#d9d0c0' });
    const cantine = panneau('CANTINE', { couleur: '#ffb02e', taille: 0.8 });
    cantine.position.set(-39.7, 3.4, 53); cantine.rotation.y = Math.PI / 2;
    enseignes.add(cantine);
    // Local syndical
    immeuble(-48, -31, 25, 40, 4.2, { style: 1, teinte: '#e2b4a2' });
    const local = panneau('LOCAL SYNDICAL', { couleur: '#ff3b4a', taille: 0.75 });
    local.position.set(-30.7, 3.3, 32.5); local.rotation.y = Math.PI / 2;
    enseignes.add(local);
    decor.boite(-30.9, 1.2, 32.5, 0.14, 2.4, 1.4, '#5c2a22');
    decor.boite(-30.9, 1.6, 36, 0.14, 1.4, 2.2, '#e9e2cf');
    for (let k = 0; k < 6; k++) decor.boite(-30.82, 1.3 + (k % 2) * 0.62, 35.3 + Math.floor(k / 2) * 0.68, 0.04, 0.5, 0.52, choix(['#d63031', '#ffffff', '#f6c945', '#74b9ff']));

    // Halles et cheminées à l'arrière
    for (let x = -54; x < 54; x += 18) {
        decor.boite(x + 9, 4, 125, 17.6, 8, 15, '#7c828e');
        for (let k = 0; k < 3; k++) {
            const g = new THREE.CylinderGeometry(3.4, 3.4, 17.6, 3, 1);
            g.rotateZ(Math.PI / 2); g.rotateX(Math.PI / 6);
            g.translate(x + 9, 8.7, 120.4 + k * 4.8);
            decor.ajouter(g, '#59606c');
        }
        for (let k = 0; k < 5; k++) lueurs.boite(x + 2.6 + k * 3.2, 5.6, 117.4, 1.8, 1, 0.1, new THREE.Color(1.3, 1, 0.55));
    }
    for (const x of [-40, 30]) {
        decor.cylindre(x, 13, 134, 1.5, 2.1, 26, '#8a5a4a', 16);
        for (const y of [20, 25]) decor.cylindre(x, y, 134, 1.75, 1.75, 0.6, '#d8d2c6', 16);
        lueurs.boite(x, 26.4, 134, 0.4, 0.4, 0.4, new THREE.Color(4, 0.3, 0.3));
        fumees.push({ x, y: 27, z: 134 });
    }
    solide(-62, 62, 116, 135);

    // Mâts des projecteurs
    const mats = [[-56, 108], [0, 110], [56, 108]];
    for (const [x, z] of mats) {
        decor.cylindre(x, 7, z, 0.16, 0.24, 14, '#3a3f49', 8);
        decor.boite(x, 14.2, z, 2.2, 0.7, 0.6, '#22252c');
        lueurs.boite(x, 14.2, z - 0.33, 1.8, 0.45, 0.06, new THREE.Color(4, 3.8, 3.2));
        halos.push({ x, y: 14.2, z: z - 0.6, couleur: new THREE.Color('#fff2d0'), taille: 4.5 });
        solide(x - 0.3, x + 0.3, z - 0.3, z + 0.3);
    }

    // ----- Mobilier urbain -----
    const lampes = [];
    for (let z = 10; z > -196; z -= 15) lampes.push([-9, z, 1], [9, z - 7, -1]);
    for (const c of CARREFOURS.slice(0, 3)) for (let x = 22; x < 76; x += 17) lampes.push([x, c + 5.6, 0], [-x, c - 5.6, 0]);
    for (let z = -206; z > -248; z -= 14) lampes.push([-13, z, 1], [13, z, -1]);
    lampes.push([-20, 62, 1], [20, 62, -1], [-20, 34, 1], [20, 26, -1], [0, 66, 1]);
    for (const [x, z, sens] of lampes) {
        if (Math.abs(x) < 10 && CARREFOURS.some((c) => Math.abs(z - c) < 4)) continue;
        decor.cylindre(x, 2.6, z, 0.08, 0.13, 5.2, '#1f232b', 7);
        decor.boite(x + sens * 0.45, 5.2, z, 1, 0.09, 0.09, '#1f232b');
        lueurs.boite(x + sens * 0.85, 5.08, z, 0.5, 0.16, 0.34, new THREE.Color(3.2, 2.4, 1.25));
        const src = { x: x + sens * 0.85, y: 4.9, z, couleur: new THREE.Color('#ffc978'), force: 1 };
        sources.push(src);
        halos.push({ x: src.x, y: 5, z, couleur: src.couleur, taille: 2.6 });
        solide(x - 0.15, x + 0.15, z - 0.15, z + 0.15);
    }
    for (let z = 4; z > -194; z -= 11) {
        for (const x of [-11.2, 11.2]) {
            if (CARREFOURS.some((c) => Math.abs(z - c) < 9) || rng() < 0.45) continue;
            const sorte = rng();
            if (sorte < 0.55) {
                decor.cylindre(x, 1.1, z, 0.11, 0.17, 2.2, '#4c3527', 6);
                for (let k = 0; k < 3; k++) {
                    const g = new THREE.IcosahedronGeometry(entre(0.7, 1.15), 1);
                    g.translate(x + entre(-0.45, 0.45), 2.6 + k * 0.45, z + entre(-0.45, 0.45));
                    decor.ajouter(g, new THREE.Color().setHSL(entre(0.24, 0.34), entre(0.3, 0.5), entre(0.16, 0.3)));
                }
            } else if (sorte < 0.75) {
                decor.boite(x, 0.5, z, 0.6, 0.12, 2.2, '#7b5b3a'); decor.boite(x + Math.sign(x) * 0.32, 0.95, z, 0.1, 0.6, 2.2, '#7b5b3a');
                for (const dz of [-0.9, 0.9]) decor.boite(x, 0.24, z + dz, 0.5, 0.48, 0.1, '#22252c');
            } else if (sorte < 0.9) {
                decor.cylindre(x, 0.55, z, 0.32, 0.28, 1.1, '#2f5d46', 9);
            } else {
                decor.boite(x, 0.6, z, 0.7, 1.2, 0.5, '#f2c230');
            }
        }
    }
    function voiture(x, z, rot) {
        const teinte = choix(['#b33939', '#2e4a7d', '#d9d9de', '#33363d', '#c9902a', '#2f6b52', '#6d4c7d']);
        const g = new Lot();
        g.boite(0, 0.62, 0, 1.8, 0.6, 3.9, teinte);
        g.boite(0, 1.14, -0.2, 1.62, 0.52, 2, '#1b2434');
        g.boite(0, 1.46, -0.25, 1.5, 0.1, 1.55, teinte);
        for (const dx of [-0.86, 0.86]) for (const dz of [-1.25, 1.25]) { const r = new THREE.CylinderGeometry(0.34, 0.34, 0.26, 10); r.rotateZ(Math.PI / 2); r.translate(dx, 0.34, dz); g.ajouter(r, '#0e0f12'); }
        const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, 0, z);
        for (const geo of g.geos) { geo.applyMatrix4(m); decor.geos.push(geo); }
        const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
        solide(x - (c * 0.95 + s * 2), x + (c * 0.95 + s * 2), z - (s * 0.95 + c * 2), z + (s * 0.95 + c * 2));
    }
    for (const c of CARREFOURS.slice(0, 3)) {
        for (let x = 18; x < 74; x += entre(6, 13)) { if (rng() < 0.7) voiture(x, c + 3.6, Math.PI / 2); if (rng() < 0.6) voiture(-x, c - 3.6, -Math.PI / 2); }
    }
    for (let x = -54; x < -14; x += 4.6) if (rng() < 0.6) voiture(x, 23.8, 0);

    // Panneaux de rue vers les lieux
    for (const [texte, x, z] of [['UNION LOCALE ←', -10.8, -38], ['PLACE DE LA MAIRIE ↑', 10.8, -92], ['UD →', 10.8, -148], ['KORVANE ↓', -10.8, -26]]) {
        decor.cylindre(x, 1.5, z, 0.07, 0.07, 3, '#4a505c', 6);
        const p = panneau(texte, { couleur: '#ffffff', fond: '#1d4f91', lueur: false, taille: 0.55 });
        p.position.set(x, 3.2, z);
        enseignes.add(p);
        solide(x - 0.1, x + 0.1, z - 0.1, z + 0.1);
    }

    // ----- Matériaux et maillages -----
    const matDecor = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.12 });
    const matToit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    const matLueur = new THREE.MeshBasicMaterial({ vertexColors: true });
    const matMarque = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    const matFacades = STYLES.map((st) => {
        const t = facade(rng, st);
        return new THREE.MeshStandardMaterial({ map: t.couleur, emissiveMap: t.emissif, emissive: 0xffffff, emissiveIntensity: 0.6, vertexColors: true, roughness: 0.78, metalness: 0.08 });
    });
    const ajouter = (m) => { if (m) scene.add(m); return m; };
    ajouter(decor.maillage(matDecor));
    ajouter(toits.maillage(matToit));
    ajouter(lueurs.maillage(matLueur, false));
    ajouter(marques.maillage(matMarque, false));
    facades.forEach((l, i) => ajouter(l.maillage(matFacades[i])));

    return {
        colliders,
        sources,
        fumees,
        mats,
        halos,
        // jour : 0 = plein jour, 1 = nuit noire
        regler(fenetres, neons, nuit) {
            matFacades.forEach((m) => { m.emissiveIntensity = fenetres; });
            matLueur.color.setScalar(0.45 + nuit * 0.55);
            enseignes.children.forEach((p) => { p.material.color.setScalar(0.85 + neons * 0.75); });
        }
    };
}

// Repousse un cercle hors des obstacles (recherche par cases)
export function fabriquerCollisions(colliders) {
    const PAS = 8;
    const cases = new Map();
    for (const c of colliders) {
        for (let i = Math.floor((c.x0 - 1) / PAS); i <= Math.floor((c.x1 + 1) / PAS); i++) {
            for (let j = Math.floor((c.z0 - 1) / PAS); j <= Math.floor((c.z1 + 1) / PAS); j++) {
                const k = i * 4096 + j;
                if (!cases.has(k)) cases.set(k, []);
                cases.get(k).push(c);
            }
        }
    }
    return function repousser(pos, rayon) {
        const liste = cases.get(Math.floor(pos.x / PAS) * 4096 + Math.floor(pos.z / PAS));
        let touche = false;
        if (liste) {
            for (const c of liste) {
                const px = Math.max(c.x0, Math.min(pos.x, c.x1));
                const pz = Math.max(c.z0, Math.min(pos.z, c.z1));
                const dx = pos.x - px, dz = pos.z - pz;
                const d2 = dx * dx + dz * dz;
                if (d2 >= rayon * rayon) continue;
                touche = true;
                if (d2 > 1e-8) {
                    const d = Math.sqrt(d2);
                    pos.x = px + dx / d * rayon;
                    pos.z = pz + dz / d * rayon;
                } else {
                    // Centre à l'intérieur : sortir par le côté le plus proche
                    const g = pos.x - c.x0, dr = c.x1 - pos.x, h = pos.z - c.z0, b = c.z1 - pos.z;
                    const m = Math.min(g, dr, h, b);
                    if (m === g) pos.x = c.x0 - rayon;
                    else if (m === dr) pos.x = c.x1 + rayon;
                    else if (m === h) pos.z = c.z0 - rayon;
                    else pos.z = c.z1 + rayon;
                }
            }
        }
        pos.x = Math.max(LIMITES.x0, Math.min(LIMITES.x1, pos.x));
        pos.z = Math.max(LIMITES.z0, Math.min(LIMITES.z1, pos.z));
        return touche;
    };
}
