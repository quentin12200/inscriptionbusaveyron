// Le local de l’union locale, en 3D : la permanence de Josiane, la table de
// réunion, le plan de la ville au mur. La face tournée vers la caméra est ouverte.

import * as THREE from 'three';
import { Lot, panneau } from './monde.js';
import { feuille } from './batir.js';

// Les places : où l’on attend, où l’on travaille
export const PLACES = {
    entree: [0, 6.4],
    josiane: { x: -7.5, z: 1.2, yaw: Math.PI / 2 },
    martine: { x: 0, z: -4.1, yaw: 0 },
    plan: { x: 0, z: -5.7 },
    permanence: [[-4.6, 1.2], [-4.8, 3.4], [-3.2, 4.6], [-3.1, 2.4]],
    salle: [[-2.4, 1.8], [2.6, 1.6], [4.6, -1.4], [0.2, 4.2], [4.2, 3.8]]
};

// Où se trouve chaque base sur le plan de la ville (en points de l’image)
const SUR_LE_PLAN = {
    korvane: [150, 140], ribelle: [120, 390], tilleuls: [360, 120], grandval: [880, 420], belvedere: [610, 110],
    retraites: [500, 300], cheminots: [300, 300], energie: [830, 130], mairie: [500, 220], hopital: [690, 270],
    poste: [400, 420], ehpad: [880, 260], collecte: [240, 480], carriere: [90, 260], domicile: [650, 390],
    quaivert: [200, 215], maurel: [760, 500], phonea: [560, 490]
};
const NOMS_COURTS = {
    korvane: 'Korvane', ribelle: 'Ribelle', tilleuls: 'Tilleuls', grandval: 'Grandval', belvedere: 'Belvédère', retraites: 'Retraité·es',
    cheminots: 'Cheminots', energie: 'Énergie', mairie: 'Mairie', hopital: 'Hôpital', poste: 'La Poste', ehpad: 'Glycines',
    collecte: 'Collecte', carriere: 'Rocheblave', domicile: 'Aide à domicile', quaivert: 'Quaivert', maurel: 'Maurel', phonea: 'Phonéa'
};

function dessinerPlan(g, union) {
    g.fillStyle = '#efe8d8'; g.fillRect(0, 0, 1024, 600);
    // La rivière et les grandes rues
    g.strokeStyle = '#a9c6d8'; g.lineWidth = 34; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 340); g.bezierCurveTo(260, 250, 520, 420, 1024, 330); g.stroke();
    g.strokeStyle = '#d9cfb8'; g.lineWidth = 12;
    for (const [a, b, c, d] of [[0, 190, 1024, 180], [330, 0, 440, 600], [760, 0, 720, 600], [0, 450, 1024, 440]]) {
        g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
    }
    g.fillStyle = '#9d0a14'; g.font = '900 40px "Arial Narrow", Impact, sans-serif'; g.textAlign = 'left';
    g.fillText('VALMERANDE', 24, 52);
    g.textAlign = 'center'; g.font = '700 21px Arial, sans-serif';
    const nommer = (id, x, y) => {
        g.lineWidth = 5; g.strokeStyle = '#efe8d8'; g.strokeText(NOMS_COURTS[id], x, y + 37);
        g.fillStyle = '#2a2620'; g.fillText(NOMS_COURTS[id], x, y + 37);
    };
    for (const s of union.syndicats) {
        const [x, y] = SUR_LE_PLAN[s.id];
        g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
        if (s.autonomie >= 1) {
            g.beginPath(); g.moveTo(x, y); g.arc(x, y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * (s.autonomie >= 2 ? 2 : 1)); g.closePath();
            g.fillStyle = '#d5101d'; g.fill();
        }
        g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = '#9d0a14'; g.stroke();
        nommer(s.id, x, y);
    }
    for (const e of union.entreprises) {
        const [x, y] = SUR_LE_PLAN[e.id];
        g.fillStyle = ['#b9b5ab', '#ffcc33', '#d5101d'][e.niveau]; g.fillRect(x - 15, y - 15, 30, 30);
        g.setLineDash(e.niveau < 2 ? [7, 5] : []); g.lineWidth = 4; g.strokeStyle = '#2a2620'; g.strokeRect(x - 15, y - 15, 30, 30); g.setLineDash([]);
        nommer(e.id, x, y);
    }
    g.textAlign = 'left'; g.font = '600 19px Arial, sans-serif'; g.fillStyle = '#2a2620';
    g.fillText('● tient debout   ◐ a besoin d’aide   ○ fragile   ■ sans CGT au départ', 24, 584);
}

function parquet() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    for (let l = 0; l < 8; l++) {
        for (let k = -1; k < 3; k++) {
            const v = (l * 13 + k * 29 + 90) % 26;
            g.fillStyle = `rgb(${128 + v},${92 + v},${62 + v / 2})`;
            g.fillRect(k * 128 + (l % 3) * 43, l * 32, 126, 30);
        }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 4);
    t.anisotropy = 4;
    return t;
}

export function construireLocal(scene) {
    const colliders = [];
    const solide = (x0, x1, z0, z1) => colliders.push({ x0, x1, z0, z1, h: 2 });
    const decor = new Lot(), lueurs = new Lot();

    const sol = new THREE.Mesh(new THREE.PlaneGeometry(18, 14).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: parquet() }));
    sol.receiveShadow = true;
    const dehors = new THREE.Mesh(new THREE.PlaneGeometry(90, 70).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x23232b }));
    dehors.position.y = -0.02;
    scene.add(sol, dehors);

    // ----- Murs : haut au fond, coupés sur les côtés pour qu’on voie dedans -----
    decor.boite(0, 1.8, -7.15, 18.6, 3.6, 0.3, '#d8cdb8');
    decor.boite(0, 0.5, -6.98, 18, 1, 0.05, '#8f3b36');
    for (const x of [-9.15, 9.15]) { decor.boite(x, 0.65, 0, 0.3, 1.3, 14.6, '#cabfa9'); decor.boite(x, 1.33, 0, 0.36, 0.08, 14.6, '#8f3b36'); }
    for (const x of [-5.1, 5.1]) decor.boite(x, 0.2, 7.15, 8.1, 0.4, 0.3, '#cabfa9');
    solide(-9.6, 9.6, -7.6, -6.95);
    solide(-9.6, -8.95, -7.6, 7.6);
    solide(8.95, 9.6, -7.6, 7.6);
    solide(-9.6, -1.1, 7, 7.6);
    solide(1.1, 9.6, 7, 7.6);
    solide(-1.1, 1.1, 7.35, 7.8);
    // La porte vitrée de l’entrée
    for (const x of [-1.05, 1.05]) decor.boite(x, 1.1, 7.15, 0.14, 2.2, 0.16, '#6d2a27');
    // Fenêtres sur la nuit
    for (const x of [-7.2, 7.2]) {
        decor.boite(x, 2.25, -6.98, 2.1, 1.55, 0.08, '#f4efe2');
        lueurs.boite(x, 2.25, -6.93, 1.9, 1.35, 0.02, '#33486e');
        decor.boite(x, 2.25, -6.9, 0.07, 1.35, 0.03, '#f4efe2');
    }

    // ----- Le plan de la ville -----
    const toile = document.createElement('canvas');
    toile.width = 1024; toile.height = 600;
    const texturePlan = new THREE.CanvasTexture(toile);
    texturePlan.colorSpace = THREE.SRGBColorSpace;
    texturePlan.anisotropy = 8;
    const plan = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.05), new THREE.MeshBasicMaterial({ map: texturePlan }));
    plan.position.set(0, 1.92, -6.93);
    decor.boite(0, 1.92, -6.99, 5.4, 3.22, 0.06, '#4a3a2c');
    scene.add(plan);

    const enseigne = panneau('UNION LOCALE CGT · VALMERANDE', { couleur: '#ffffff', fond: '#c5121f', lueur: false, taille: 0.42 });
    enseigne.position.set(0, 3.86, -6.9);
    scene.add(enseigne);
    [['ÉLECTIONS CSE', -5.1], ['SALAIRES', -3.7], ['RETRAITES', 3.7], ['SERVICE PUBLIC', 5.1]].forEach(([titre, x]) => {
        const f = feuille(titre, { w: 0.9, h: 1.2 });
        f.position.set(x, 1.95, -6.9);
        scene.add(f);
    });
    // Drapeaux dans les angles
    for (const x of [-8.55, 8.55]) {
        decor.cylindre(x, 1.3, -6.5, 0.035, 0.035, 2.6, '#8a7458', 6);
        decor.boite(x - Math.sign(x) * 0.45, 2.15, -6.5, 0.86, 0.62, 0.04, '#d5101d');
    }

    // ----- La table de réunion -----
    decor.boite(0, 0.78, -2.5, 4.4, 0.09, 1.7, '#7a5435');
    for (const x of [-1.9, 1.9]) for (const z of [-3.15, -1.85]) decor.boite(x, 0.37, z, 0.12, 0.74, 0.12, '#3a2a1c');
    solide(-2.25, 2.25, -3.4, -1.6);
    const chaise = (x, z, rot) => {
        decor.boite(x, 0.46, z, 0.5, 0.07, 0.5, '#2f3542', rot);
        decor.boite(x - Math.sin(rot) * 0.22, 0.78, z - Math.cos(rot) * 0.22, 0.5, 0.58, 0.07, '#2f3542', rot);
        decor.boite(x, 0.22, z, 0.1, 0.44, 0.1, '#15171d');
    };
    for (const x of [-1.4, 1.4]) { chaise(x, -3.75, 0); chaise(x, -1.25, Math.PI); }
    chaise(-2.75, -2.5, Math.PI / 2);
    chaise(2.75, -2.5, -Math.PI / 2);
    // Sur la table : dossiers, tracts, tasses
    for (const [x, z, c] of [[-1.2, -2.3, '#c5121f'], [-0.2, -2.8, '#f4efe2'], [0.9, -2.4, '#e8b820'], [1.6, -2.75, '#f4efe2']]) decor.boite(x, 0.85, z, 0.42, 0.05, 0.3, c, x * 0.4);
    for (const [x, z] of [[-1.7, -2.7], [0.4, -2.2], [1.2, -3]]) decor.cylindre(x, 0.89, z, 0.07, 0.06, 0.13, '#ffffff');

    // ----- La permanence -----
    decor.boite(-6.3, 0.76, 1.2, 0.95, 0.08, 2.1, '#8a623f');
    decor.boite(-6.3, 0.37, 1.2, 0.85, 0.72, 1.9, '#5d4029');
    solide(-6.8, -5.8, 0.15, 2.25);
    decor.boite(-6.35, 1.02, 0.6, 0.06, 0.4, 0.62, '#15171d');
    lueurs.boite(-6.39, 1.02, 0.6, 0.01, 0.34, 0.56, '#7fb4e8');
    decor.boite(-6.1, 0.83, 1.8, 0.34, 0.06, 0.46, '#f4efe2');
    chaise(-5.35, 1.2, -Math.PI / 2);
    const perm = panneau('PERMANENCE', { couleur: '#f4efe2', fond: '#2b3040', lueur: false, taille: 0.3 });
    perm.position.set(-7.4, 2.5, 1.2);
    perm.rotation.y = Math.PI / 5;
    scene.add(perm);
    decor.cylindre(-8.6, 1.25, 1.2, 0.03, 0.03, 2.5, '#353b45', 6);
    // Un banc pour attendre
    decor.boite(-7.9, 0.42, 4.9, 0.7, 0.1, 2.4, '#5d4029');
    for (const z of [3.9, 5.9]) decor.boite(-7.9, 0.19, z, 0.6, 0.38, 0.1, '#353b45');
    solide(-8.95, -7.5, 3.6, 6.2);

    // ----- Les classeurs, le photocopieur, le café -----
    for (const z of [-4.6, -2.8, -1]) {
        decor.boite(8.65, 1.05, z, 0.55, 2.1, 1.6, '#6b4a30');
        for (let etage = 0; etage < 4; etage++) {
            for (let k = 0; k < 8; k++) decor.boite(8.34, 0.3 + etage * 0.5, z - 0.66 + k * 0.19, 0.08, 0.36, 0.15, ['#c5121f', '#2f5f8a', '#e8b820', '#3d7a4a', '#f4efe2'][(etage * 3 + k) % 5]);
        }
    }
    solide(8.3, 8.95, -5.45, -0.15);
    decor.boite(6.9, 0.55, -5.9, 1.3, 1.1, 0.9, '#cfd2d8');
    decor.boite(6.9, 1.18, -5.9, 1.36, 0.16, 0.96, '#353b45');
    solide(6.2, 7.6, -6.95, -5.4);
    decor.cylindre(7.2, 0.72, 3.2, 0.7, 0.7, 0.07, '#8a623f', 18);
    decor.cylindre(7.2, 0.36, 3.2, 0.07, 0.07, 0.72, '#353b45', 8);
    decor.boite(7.05, 0.93, 3.1, 0.24, 0.36, 0.24, '#15171d');
    for (const [x, z] of [[7.45, 3.35], [6.9, 3.5]]) decor.cylindre(x, 0.82, z, 0.07, 0.06, 0.13, '#ffffff');
    solide(6.5, 7.9, 2.5, 3.9);
    for (const [x, z] of [[8.3, 6.3], [-8.3, -5.6], [3.4, -6.4]]) {
        decor.cylindre(x, 0.25, z, 0.3, 0.22, 0.5, '#9a5b3c');
        decor.cylindre(x, 0.85, z, 0.02, 0.42, 0.8, '#3d7a4a', 7);
        solide(x - 0.35, x + 0.35, z - 0.35, z + 0.35);
    }
    // Des cartons de tracts près de l’entrée
    for (const [x, y, z] of [[2.3, 0.2, 6.5], [2.95, 0.2, 6.6], [2.55, 0.6, 6.55]]) decor.boite(x, y, z, 0.6, 0.4, 0.5, '#b8905c');
    solide(1.95, 3.3, 6.2, 7);

    const mats = decor.maillage(new THREE.MeshLambertMaterial({ vertexColors: true }));
    const brillants = lueurs.maillage(new THREE.MeshBasicMaterial({ vertexColors: true }), false);
    scene.add(mats, brillants);

    return {
        colliders,
        // Le plan au mur suit l’état du territoire
        majPlan(union) {
            dessinerPlan(toile.getContext('2d'), union);
            texturePlan.needsUpdate = true;
        }
    };
}
