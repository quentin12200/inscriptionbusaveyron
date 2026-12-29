// L’atelier de montage Korvane : un intérieur, des postes de travail et la vie qui va avec.
// Tout ce qui est en hauteur s’efface quand cela passerait entre la caméra et Rémi.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Lot, panneau } from './monde.js';

export const ATELIER = { x0: -50, x1: -8, z0: 66, z1: 104 };

export function dansAtelier(x, z, marge = 0) {
    return x > ATELIER.x0 - marge && x < ATELIER.x1 + marge && z > ATELIER.z0 - marge && z < ATELIER.z1 + marge;
}

const JAUNE = '#e8b820', ACIER = '#565d68', SOMBRE = '#23262d', INOX = '#b8bec8';

// Matière qui disparaît (en pointillés) lorsqu’elle est plus proche que le personnage
function coupable(materiau, coupe) {
    materiau.onBeforeCompile = (s) => {
        s.uniforms.uCoupe = coupe;
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying float vProf;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvProf = -mvPosition.z;');
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform float uCoupe; varying float vProf;')
            .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
                if (smoothstep(uCoupe, uCoupe + 0.8, vProf) <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;`);
    };
    materiau.customProgramCacheKey = () => 'coupable-' + materiau.type;
    return materiau;
}

function toileSol(rng) {
    const W = 1024, H = 928;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const px = (x) => (x - ATELIER.x0) / (ATELIER.x1 - ATELIER.x0) * W;
    const pz = (z) => (z - ATELIER.z0) / (ATELIER.z1 - ATELIER.z0) * H;
    const zone = (x0, x1, z0, z1, style) => { g.fillStyle = style; g.fillRect(px(x0), pz(z0), px(x1) - px(x0), pz(z1) - pz(z0)); };

    g.fillStyle = '#75736d'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16000; i++) {
        g.fillStyle = ['#7d7b75', '#6c6a64', '#85827b', '#66645f'][Math.floor(rng() * 4)];
        g.fillRect(rng() * W, rng() * H, 1 + rng() * 3, 1 + rng() * 3);
    }
    g.strokeStyle = 'rgba(35,33,30,0.55)'; g.lineWidth = 2;
    for (let x = ATELIER.x0 + 6; x < ATELIER.x1; x += 6) { g.beginPath(); g.moveTo(px(x), 0); g.lineTo(px(x), H); g.stroke(); }
    for (let z = ATELIER.z0 + 6; z < ATELIER.z1; z += 6) { g.beginPath(); g.moveTo(0, pz(z)); g.lineTo(W, pz(z)); g.stroke(); }

    // Allées peintes : de l’entrée vers le fond, puis vers la porte de l’entrepôt
    zone(-29, -23, 66, 104, 'rgba(70,104,92,0.55)');
    zone(-23, -8, 84.5, 89, 'rgba(70,104,92,0.55)');
    g.strokeStyle = '#e3b71f'; g.lineWidth = 6;
    const trait = (pts) => { g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z)))); g.stroke(); };
    trait([[-29, 66], [-29, 104]]);
    trait([[-23, 66], [-23, 84.5], [-8, 84.5]]);
    trait([[-23, 104], [-23, 89], [-8, 89]]);

    // Zone dangereuse autour de la presse, hachurée
    const hachures = (x0, x1, z0, z1) => {
        g.save();
        g.beginPath();
        g.rect(px(x0), pz(z0), px(x1) - px(x0), pz(z1) - pz(z0));
        g.rect(px(x0 + 0.5), pz(z0 + 0.5), px(x1 - 0.5) - px(x0 + 0.5), pz(z1 - 0.5) - pz(z0 + 0.5));
        g.clip('evenodd');
        g.fillStyle = '#e3b71f'; g.fillRect(0, 0, W, H);
        g.strokeStyle = '#1a1a1a'; g.lineWidth = 9;
        for (let k = -H; k < W; k += 26) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + H, H); g.stroke(); }
        g.restore();
    };
    hachures(-43.6, -36.4, 69, 76);
    hachures(-17.4, -9.2, 70, 78.4);

    // Coin pause
    zone(-13.4, -8.6, 93, 99.5, 'rgba(150,96,60,0.5)');

    // Taches d’huile et traces de chariot
    for (const [x, z] of [[-40, 74], [-38, 71], [-36, 96], [-18, 95], [-44, 99], [-13, 76], [-44, 84], [-33, 88]]) {
        for (let i = 0; i < 6; i++) {
            const cx = px(x + (rng() - 0.5) * 3), cz = pz(z + (rng() - 0.5) * 3), r = 6 + rng() * 22;
            const d = g.createRadialGradient(cx, cz, 0, cx, cz, r);
            d.addColorStop(0, 'rgba(20,17,14,0.5)'); d.addColorStop(1, 'rgba(20,17,14,0)');
            g.fillStyle = d; g.fillRect(cx - r, cz - r, r * 2, r * 2);
        }
    }
    g.strokeStyle = 'rgba(20,20,20,0.16)'; g.lineWidth = 7;
    for (let i = 0; i < 10; i++) {
        g.beginPath();
        const x = -48 + rng() * 38, z = 68 + rng() * 34;
        g.moveTo(px(x), pz(z));
        g.quadraticCurveTo(px(x + rng() * 8 - 4), pz(z + rng() * 8 - 4), px(x + rng() * 12 - 6), pz(z + rng() * 12 - 6));
        g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}

// Feuille affichée au mur : titre et lignes de « texte »
function feuille(titre, { fond = '#f4efe2', encre = '#2a2620', bandeau = '#c5121f', w = 0.75, h = 1 } = {}) {
    const c = document.createElement('canvas');
    c.width = 192; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = fond; g.fillRect(0, 0, 192, 256);
    g.fillStyle = bandeau; g.fillRect(0, 0, 192, 62);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let taille = 38;
    do { g.font = `900 ${taille}px "Arial Narrow", Impact, sans-serif`; taille -= 2; } while (g.measureText(titre).width > 176 && taille > 14);
    g.fillText(titre, 96, 33);
    g.fillStyle = encre;
    for (let y = 86; y < 232; y += 19) g.fillRect(16, y, 100 + ((y * 37) % 60), 6);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

export function construireAtelier(scene, monde, rng, { modeste = false } = {}) {
    const decor = new Lot(), lueurs = new Lot(), haut = new Lot(), hautLueurs = new Lot(), vitres = new Lot();
    const coupe = { value: 0 };
    const dejaLa = scene.children.length;
    const animes = new THREE.Group();
    scene.add(animes);
    const solide = (x0, x1, z0, z1) => monde.colliders.push({ x0, x1, z0, z1, h: 2.2 });
    const entre = (a, b) => a + rng() * (b - a);
    const ecriteau = (texte, x, y, z, { fond = '#2b3040', couleur = '#f4efe2', taille = 0.32, rot = 0 } = {}) => {
        const p = panneau(texte, { couleur, fond, lueur: false, taille });
        p.position.set(x, y, z);
        p.rotation.y = rot;
        coupable(p.material, coupe);
        scene.add(p);
        return p;
    };

    // ----- Sol -----
    const sol = new THREE.Mesh(
        new THREE.PlaneGeometry(ATELIER.x1 - ATELIER.x0, ATELIER.z1 - ATELIER.z0),
        new THREE.MeshStandardMaterial({ map: toileSol(rng), color: 0xc9c4ba, roughness: 0.62, metalness: 0.05 }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set((ATELIER.x0 + ATELIER.x1) / 2, 0.016, (ATELIER.z0 + ATELIER.z1) / 2);
    sol.receiveShadow = true;
    scene.add(sol);

    // ----- Murs hauts, verrières, charpente -----
    function paroi(axe, fixe, de, a, bas = 2.56) {
        const long = a - de, milieu = (de + a) / 2;
        const bande = (lot, y0, y1, ep, couleur) => {
            if (axe === 'x') lot.boite(milieu, (y0 + y1) / 2, fixe, long, y1 - y0, ep, couleur);
            else lot.boite(fixe, (y0 + y1) / 2, milieu, ep, y1 - y0, long, couleur);
        };
        const lisse = Math.max(bas, 3.7);
        bande(haut, bas, lisse, 0.36, '#59616c');
        bande(vitres, lisse, 5.5, 0.08, '#ffffff');
        bande(haut, 5.5, 6.3, 0.36, '#4a515c');
        for (let k = de; k <= a + 0.01; k += long / Math.max(1, Math.round(long / 2.6))) {
            if (axe === 'x') haut.boite(k, (bas + 6.3) / 2, fixe, 0.16, 6.3 - bas, 0.46, '#353b45');
            else haut.boite(fixe, (bas + 6.3) / 2, k, 0.46, 6.3 - bas, 0.16, '#353b45');
        }
    }
    paroi('x', 66, -50, -31);
    paroi('x', 66, -21, -8);
    paroi('x', 66, -31, -21, 4.9);
    paroi('z', -50, 66, 104);
    paroi('z', -8, 66, 78);
    paroi('z', -8, 90, 104);
    paroi('z', -8, 78, 90, 4.9);
    paroi('x', 104, -50, -8);
    for (const z of [68, 77, 86, 95, 102]) {
        haut.boite(-29, 6.35, z, 42, 0.16, 0.16, ACIER);
        haut.boite(-29, 7.25, z, 42, 0.16, 0.16, ACIER);
        for (let x = -49; x < -9; x += 3) {
            const g = new THREE.BoxGeometry(1.75, 0.08, 0.08);
            g.rotateZ(((x + 49) / 3) % 2 ? 0.54 : -0.54);
            g.translate(x + 1.5, 6.8, z);
            haut.ajouter(g, ACIER);
        }
    }
    for (const x of [-43, -29, -15]) haut.boite(x, 7.38, 85, 0.12, 0.12, 36, ACIER);
    // Gaine de ventilation et chemin de câbles le long du mur du fond
    haut.cylindre(0, 0, 0, 0.42, 0.42, 1, '#a9afb8', 12);
    const gaine = haut.geos[haut.geos.length - 1];
    gaine.rotateZ(Math.PI / 2);
    gaine.scale(30, 1, 1);
    gaine.translate(-33, 5.95, 67.2);
    haut.boite(-49.6, 3.3, 85, 0.25, 0.1, 36, JAUNE);

    // Grandes enseignes intérieures et extérieures
    const enseignes = [];
    for (const [texte, x, y, z, rot, couleur, fond] of [
        ['ATELIER DE MONTAGE', -26, 5.9, 65.7, Math.PI, '#ffb02e', '#20232b'],
        ['COMPÉTITIVITÉ : L’AFFAIRE DE TOUS', -39.5, 3.15, 66.22, 0, '#f4efe2', '#24508f'],
        ['SÉCURITÉ : PRIORITÉ N° 1', -15, 3.15, 66.22, 0, '#f4efe2', '#2f6f4e']
    ]) {
        const p = panneau(texte, { couleur, fond, lueur: false, taille: 0.66 });
        p.position.set(x, y, z);
        p.rotation.y = rot;
        coupable(p.material, coupe);
        scene.add(p);
        enseignes.push(p);
    }

    // ----- Lampes suspendues -----
    const lampes = [];
    for (const x of [-42, -30, -18]) for (const z of [73, 85, 97]) lampes.push([x, z]);
    const tacheTex = (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        const d = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        d.addColorStop(0, 'rgba(255,236,196,1)'); d.addColorStop(0.55, 'rgba(255,220,160,0.35)'); d.addColorStop(1, 'rgba(255,220,160,0)');
        g.fillStyle = d; g.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(c);
    })();
    const matTache = new THREE.MeshBasicMaterial({ map: tacheTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2 });
    const uCone = { uCoupe: coupe, uForce: { value: 0.1 } };
    const matCone = new THREE.ShaderMaterial({
        uniforms: uCone, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: 'varying float vProf; varying vec2 v; void main(){ v = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vProf = -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform float uCoupe, uForce; varying float vProf; varying vec2 v; void main(){ float a = pow(v.y, 1.6) * uForce * smoothstep(uCoupe, uCoupe + 4.0, vProf); gl_FragColor = vec4(1.0, 0.88, 0.66, a); }'
    });
    const taches = [], cones = [];
    for (const [x, z] of lampes) {
        haut.cylindre(x, 5.9, z, 0.03, 0.03, 2.4, SOMBRE, 5);
        haut.cylindre(x, 4.62, z, 0.18, 0.62, 0.42, '#2f3540', 14);
        hautLueurs.cylindre(x, 4.39, z, 0.5, 0.5, 0.04, new THREE.Color(3.2, 2.7, 1.8), 14);
        taches.push(new THREE.PlaneGeometry(8.5, 8.5).rotateX(-Math.PI / 2).translate(x, 0.03, z));
        cones.push(new THREE.CylinderGeometry(0.5, 2.6, 4.3, 18, 1, true).translate(x, 2.22, z));
        monde.sources.push({ x, y: 4.1, z, couleur: new THREE.Color('#ffdfae'), force: 0.85 });
    }

    scene.add(new THREE.Mesh(mergeGeometries(taches), matTache), new THREE.Mesh(mergeGeometries(cones), matCone));

    // ----- La presse n° 3, sa protection démontée -----
    const P = { x: -40, z: 72.4 };
    decor.boite(P.x, 0.5, P.z, 3.4, 1, 2.4, '#3d6b4f');
    decor.boite(P.x, 1.08, P.z, 2.4, 0.16, 1.7, INOX);
    for (const dx of [-1.55, 1.55]) decor.boite(P.x + dx, 2.3, P.z - 0.5, 0.45, 2.7, 0.9, '#3d6b4f');
    decor.boite(P.x, 3.75, P.z - 0.4, 3.9, 0.7, 1.5, '#345c44');
    const tete = new THREE.Group();
    const bloc = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.5, 1.5), new THREE.MeshStandardMaterial({ color: 0x8a9099, metalness: 0.6, roughness: 0.35 }));
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 12), new THREE.MeshStandardMaterial({ color: 0xd8dde4, metalness: 0.8, roughness: 0.2 }));
    tige.position.y = 0.9;
    tete.add(bloc, tige);
    tete.position.set(P.x, 2.4, P.z);
    bloc.castShadow = true;
    animes.add(tete);
    lueurs.boite(P.x + 1.79, 2.2, P.z - 0.04, 0.04, 0.3, 0.5, new THREE.Color(0.4, 2.2, 1.1));
    lueurs.cylindre(P.x - 1.55, 4.22, P.z - 0.4, 0.14, 0.14, 0.24, new THREE.Color(3, 1.4, 0.1));
    // Le carter de protection, posé par terre contre la machine
    const carter = new Lot();
    for (let i = -5; i <= 5; i++) carter.cylindre(i * 0.22, 0, 0, 0.022, 0.022, 1.3, JAUNE, 5);
    for (const y of [-0.66, 0.66]) carter.boite(0, y, 0, 2.4, 0.09, 0.09, JAUNE);
    for (const g of carter.geos) { g.rotateX(-0.36); g.rotateY(-0.14); g.translate(P.x - 0.9, 0.66, P.z + 1.7); decor.geos.push(g); }
    ecriteau('PRESSE 3', P.x, 4.45, P.z - 0.35, { fond: '#e8b820', couleur: '#141414' });
    solide(P.x - 1.9, P.x + 1.9, P.z - 1.3, P.z + 1.9);

    // ----- La soudure, l’aspiration en panne -----
    const S = { x: -13.2, z: 73.6 };
    decor.boite(S.x, 0.9, S.z, 2.4, 0.14, 1.3, '#4a505a');
    for (const dx of [-1, 1]) for (const dz of [-0.5, 0.5]) decor.boite(S.x + dx, 0.45, S.z + dz, 0.12, 0.9, 0.12, SOMBRE);
    decor.cylindre(S.x + 0.2, 1.2, S.z, 0.34, 0.34, 0.9, '#8d949e', 14);
    decor.boite(S.x - 1.7, 0.6, S.z - 0.5, 0.8, 1.2, 0.9, '#c5121f');
    for (const dx of [-2.4, -1.95]) { decor.cylindre(S.x + dx, 0.85, S.z - 1.6, 0.19, 0.19, 1.7, dx < -2 ? '#2f6b52' : '#8a2f2f', 10); decor.cylindre(S.x + dx, 1.78, S.z - 1.6, 0.07, 0.07, 0.16, INOX, 6); }
    // Rideaux de soudage rouge orangé
    for (let i = 0; i < 9; i++) vitres.boite(S.x - 2.6 + i * 0.66, 1.35, S.z - 2.5, 0.62, 2.3, 0.05, '#ffffff');
    decor.boite(S.x, 2.55, S.z - 2.5, 6, 0.07, 0.07, ACIER);
    for (const dx of [-3, 3]) decor.cylindre(S.x + dx, 1.3, S.z - 2.5, 0.05, 0.05, 2.6, ACIER, 6);
    // Le bras d’aspiration pend, débranché
    decor.cylindre(S.x + 2.4, 1.7, S.z - 1.4, 0.16, 0.16, 3.4, '#7f8792', 10);
    for (const [x, y, rz, l] of [[S.x + 1.75, 3.25, 1.3, 1.5], [S.x + 1.05, 2.55, 0.25, 1.5]]) {
        const g = new THREE.CylinderGeometry(0.14, 0.14, l, 10);
        g.rotateZ(rz); g.translate(x, y, S.z - 1.4);
        decor.ajouter(g, '#7f8792');
    }
    decor.cylindre(S.x + 0.86, 1.72, S.z - 1.4, 0.16, 0.42, 0.34, '#5a616c', 12);
    ecriteau('ASPIRATION HORS SERVICE', S.x - 0.4, 2.95, S.z - 2.4, { fond: '#e8b820', couleur: '#141414', taille: 0.28 });
    solide(S.x - 2.8, S.x + 1.3, S.z - 2.7, S.z + 0.7);
    const eclair = new THREE.PointLight(0xaad4ff, 0, 14, 1.6);
    eclair.position.set(S.x - 0.3, 1.5, S.z + 0.2);
    scene.add(eclair);
    const arc = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 6, 9) }));
    arc.position.set(S.x - 0.12, 1.45, S.z + 0.28);
    animes.add(arc);

    // ----- La cabine de peinture -----
    const C = { x: -45.6, z: 84 };
    decor.boite(C.x, 0.06, C.z, 6.4, 0.12, 6.4, '#9aa0a8');
    for (const [dx, dz] of [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1], [3.1, -0.9], [3.1, 1.2]]) decor.boite(C.x + dx, 1.6, C.z + dz, 0.16, 3.2, 0.16, '#d5dae0');
    decor.boite(C.x, 3.28, C.z - 3.1, 6.4, 0.2, 0.2, '#d5dae0');
    decor.boite(C.x, 3.28, C.z + 3.1, 6.4, 0.2, 0.2, '#d5dae0');
    for (const dx of [-3.1, 3.1]) decor.boite(C.x + dx, 3.28, C.z, 0.2, 0.2, 6.4, '#d5dae0');
    decor.boite(C.x - 3.1, 1.6, C.z, 0.1, 3.2, 6.2, '#c4c9d0');
    const vitreCabine = new THREE.MeshStandardMaterial({ color: 0x9fc4dd, transparent: true, opacity: 0.2, roughness: 0.15, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
    for (const [x, z, w, d] of [[C.x, C.z - 3.1, 6.2, 0.04], [C.x, C.z + 3.1, 6.2, 0.04], [C.x + 3.1, C.z - 2, 0.04, 2.1], [C.x + 3.1, C.z + 2.2, 0.04, 1.8]]) {
        const v = new THREE.Mesh(new THREE.BoxGeometry(w, 2.9, d), vitreCabine);
        v.position.set(x, 1.65, z);
        scene.add(v);
    }
    decor.boite(C.x - 0.4, 0.55, C.z - 0.6, 1.8, 0.14, 1.2, ACIER);
    decor.cylindre(C.x - 0.4, 1.05, C.z - 0.6, 0.42, 0.42, 0.9, '#2f6690', 16);
    decor.cylindre(C.x - 0.4, 1.62, C.z - 0.6, 0.5, 0.5, 0.18, '#2f6690', 16);
    for (const [dx, c] of [[-2.4, '#2f6690'], [-1.8, '#c98a1b'], [-1.2, '#c5121f']]) decor.cylindre(C.x + dx, 0.35, C.z + 2.4, 0.24, 0.24, 0.5, c, 12);
    for (const dz of [-1.6, 0, 1.6]) lueurs.boite(C.x - 3.0, 2.3, C.z + dz, 0.04, 0.3, 1.2, new THREE.Color(2.2, 2.4, 2.6));
    ecriteau('PEINTURE', C.x, 3.75, C.z + 3.1, {});
    ecriteau('CARTOUCHES : EN ATTENTE', C.x + 3.22, 2.35, C.z - 2, { fond: '#f4efe2', couleur: '#8a1f1f', taille: 0.26, rot: Math.PI / 2 });
    solide(C.x - 3.3, C.x + 3.2, C.z - 3.3, C.z + 3.3);

    // ----- La chaîne de montage des pompes -----
    const L = { x0: -21.5, x1: -10.5, z: 95 };
    const lm = (L.x0 + L.x1) / 2, ll = L.x1 - L.x0;
    decor.boite(lm, 0.82, L.z, ll, 0.14, 1.1, SOMBRE);
    for (const dz of [-0.62, 0.62]) decor.boite(lm, 0.92, L.z + dz, ll, 0.12, 0.12, JAUNE);
    for (let x = L.x0 + 0.4; x < L.x1; x += 2.1) for (const dz of [-0.45, 0.45]) decor.boite(x, 0.4, L.z + dz, 0.14, 0.8, 0.14, ACIER);
    for (let x = L.x0 + 1.4; x < L.x1 - 0.5; x += 3.3) {
        decor.boite(x, 1.1, L.z - 1.25, 0.9, 0.08, 0.7, '#7b5b3a');
        for (let k = 0; k < 5; k++) decor.boite(x + entre(-0.35, 0.35), 1.2, L.z - 1.25 + entre(-0.25, 0.25), 0.16, 0.12, 0.12, [INOX, '#d98b1f', ACIER][k % 3]);
        decor.boite(x, 0.55, L.z - 1.25, 0.1, 1.1, 0.1, ACIER);
    }
    decor.boite(L.x1 + 0.5, 1.2, L.z, 0.9, 2.4, 1.4, '#3f4652');
    lueurs.boite(L.x1 + 0.04, 1.7, L.z, 0.03, 0.3, 0.6, new THREE.Color(0.4, 2.2, 1.1));
    ecriteau('MONTAGE POMPES', lm, 2.9, L.z - 1.3, {});
    for (const x of [L.x0, L.x1]) decor.cylindre(x, 1.45, L.z - 1.3, 0.04, 0.04, 2.9, ACIER, 5);
    solide(L.x0 - 0.2, L.x1 + 1, L.z - 1.6, L.z + 0.75);
    const pompe = (() => {
        const lot = new Lot();
        lot.cylindre(0, 0.22, 0, 0.26, 0.26, 0.4, '#2f6690', 14);
        lot.cylindre(0, 0.45, 0, 0.3, 0.3, 0.07, INOX, 14);
        lot.cylindre(0, 0.6, 0, 0.1, 0.1, 0.24, INOX, 8);
        lot.boite(0.3, 0.22, 0, 0.26, 0.18, 0.18, '#2f6690');
        lot.boite(0.45, 0.22, 0, 0.06, 0.28, 0.28, INOX);
        const m = lot.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.4 }));
        return m.geometry;
    })();
    const NB = 7;
    const pompes = new THREE.InstancedMesh(pompe, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.4 }), NB);
    pompes.castShadow = true;
    pompes.frustumCulled = false;
    animes.add(pompes);

    // ----- Le réglage des nouvelles lignes -----
    const R = { x: -36.4, z: 96.6 };
    decor.boite(R.x, 1.05, R.z, 3.4, 2.1, 1.8, '#d9dde3');
    decor.boite(R.x, 2.2, R.z, 3.6, 0.2, 1.9, '#2f6690');
    lueurs.boite(R.x - 0.5, 1.35, R.z - 0.92, 1.6, 0.8, 0.04, new THREE.Color(0.15, 0.5, 0.9));
    lueurs.boite(R.x + 1.71, 1.5, R.z + 0.2, 0.04, 0.6, 0.8, new THREE.Color(0.3, 1.8, 1.2));
    lueurs.boite(R.x + 1.71, 0.95, R.z + 0.2, 0.04, 0.12, 0.6, new THREE.Color(2.4, 1.3, 0.2));
    decor.boite(R.x + 1.72, 1.45, R.z + 0.2, 0.02, 0.8, 1, SOMBRE);
    ecriteau('NOUVELLE LIGNE', R.x, 2.75, R.z, {});
    solide(R.x - 1.8, R.x + 1.8, R.z - 1, R.z + 1);

    // ----- Le contrôle qualité -----
    const Q = { x: -18.6, z: 80.2 };
    decor.boite(Q.x, 0.95, Q.z, 3, 0.12, 1.2, '#cfd3d8');
    for (const dx of [-1.35, 1.35]) decor.boite(Q.x + dx, 0.47, Q.z, 0.12, 0.95, 1.1, ACIER);
    decor.cylindre(Q.x + 1.25, 1.55, Q.z - 0.4, 0.03, 0.03, 1.2, SOMBRE, 5);
    decor.boite(Q.x + 0.85, 2.15, Q.z - 0.4, 0.8, 0.1, 0.24, SOMBRE);
    lueurs.boite(Q.x + 0.85, 2.09, Q.z - 0.4, 0.66, 0.03, 0.18, new THREE.Color(2.6, 2.8, 3));
    for (let k = 0; k < 4; k++) decor.cylindre(Q.x - 1.1 + k * 0.45, 1.13, Q.z, 0.16, 0.16, 0.24, k % 2 ? INOX : '#2f6690', 12);
    decor.boite(Q.x + 0.7, 1.08, Q.z + 0.15, 0.55, 0.12, 0.4, '#c98a1b');
    ecriteau('CONTRÔLE', Q.x, 2.55, Q.z - 0.4, {});
    solide(Q.x - 1.6, Q.x + 1.6, Q.z - 0.7, Q.z + 0.7);

    // ----- L’établi de l’apprentie -----
    const E = { x: -33.6, z: 87.2 };
    decor.boite(E.x, 0.92, E.z, 2.6, 0.16, 1.1, '#8f6a40');
    for (const dx of [-1.15, 1.15]) decor.boite(E.x + dx, 0.42, E.z, 0.14, 0.86, 0.95, ACIER);
    decor.boite(E.x + 0.9, 1.16, E.z + 0.15, 0.3, 0.3, 0.45, '#2f6690');
    decor.cylindre(E.x + 0.9, 1.34, E.z + 0.48, 0.03, 0.03, 0.4, INOX, 5);
    decor.boite(E.x, 1.75, E.z - 0.52, 2.6, 1.3, 0.06, '#7a8089');
    for (let k = 0; k < 9; k++) decor.boite(E.x - 1.05 + k * 0.26, 1.8 + (k % 3) * 0.14, E.z - 0.46, 0.07, 0.42 - (k % 3) * 0.08, 0.04, k % 2 ? INOX : '#c5121f');
    ecriteau('APPRENTISSAGE', E.x, 2.75, E.z - 0.5, {});
    solide(E.x - 1.4, E.x + 1.4, E.z - 0.7, E.z + 0.65);

    // ----- Palettes et chariot -----
    function pile(x, z, niveaux) {
        for (let k = 0; k < niveaux; k++) {
            const y = k * 0.66;
            for (const dz of [-0.45, 0, 0.45]) decor.boite(x, y + 0.07, z + dz, 1.3, 0.12, 0.18, '#9a7445');
            decor.boite(x, y + 0.16, z, 1.3, 0.05, 1.2, '#b58d57');
            decor.boite(x + entre(-0.05, 0.05), y + 0.43, z, 1.1, 0.48, 1, ['#a9804f', '#8f6a40', '#b9925e'][k % 3], entre(-0.08, 0.08));
        }
        solide(x - 0.75, x + 0.75, z - 0.7, z + 0.7);
    }
    pile(-48.6, 100.4, 3); pile(-46.9, 101.6, 2); pile(-48.4, 93, 2);
    pile(-48.6, 68, 3); pile(-47, 68.2, 1); pile(-10, 101.8, 2);
    const F = new Lot();
    F.boite(0, 0.8, 0, 1.3, 0.9, 1.9, JAUNE); F.boite(0, 2.05, -0.25, 1.2, 0.09, 1.2, SOMBRE);
    for (const dx of [-0.55, 0.55]) for (const dz of [-0.8, 0.3]) F.boite(dx, 1.6, dz, 0.07, 0.95, 0.07, SOMBRE);
    F.boite(0, 1.35, 1.05, 0.95, 2.4, 0.1, '#3a3d44'); F.boite(0, 0.18, 1.55, 0.85, 0.08, 1, '#3a3d44');
    for (const dx of [-0.7, 0.7]) for (const dz of [-0.6, 0.6]) F.boite(dx, 0.33, dz, 0.24, 0.66, 0.66, '#131418');
    for (const g of F.geos) { g.rotateY(-2.3); g.translate(-43.6, 0, 100.2); decor.geos.push(g); }
    solide(-44.8, -42.4, 99, 101.4);

    // ----- Coin café -----
    decor.boite(-9, 1, 95, 0.9, 2, 1.1, '#8a1f26');
    lueurs.boite(-9.47, 1.35, 95, 0.03, 0.7, 0.75, new THREE.Color(1.7, 1.2, 0.7));
    decor.cylindre(-11.4, 0.95, 97.2, 0.6, 0.6, 0.07, '#cfd3d8', 18);
    decor.cylindre(-11.4, 0.47, 97.2, 0.06, 0.06, 0.95, ACIER, 8);
    for (const [dx, dz] of [[-0.25, 0.1], [0.2, -0.2], [0.15, 0.25]]) decor.cylindre(-11.4 + dx, 1.06, 97.2 + dz, 0.07, 0.06, 0.15, '#f4efe2', 8);
    decor.boite(-9.2, 0.45, 98.3, 0.55, 0.9, 2, '#6f4e32');
    ecriteau('PAUSE', -8.8, 2.75, 95, { rot: -Math.PI / 2 });
    solide(-9.6, -8.3, 94.4, 99.4);
    solide(-12, -10.8, 96.6, 97.8);

    // ----- Pointeuse et casiers -----
    decor.boite(-19.6, 1.45, 66.38, 0.8, 1.05, 0.26, '#3f4652');
    lueurs.boite(-19.6, 1.7, 66.53, 0.5, 0.24, 0.02, new THREE.Color(0.4, 2.4, 0.9));
    decor.boite(-19.6, 1.2, 66.53, 0.36, 0.06, 0.02, INOX);
    ecriteau('POINTEUSE', -19.6, 2.3, 66.45, { taille: 0.24 });
    for (let i = 0; i < 9; i++) {
        const x = -18.2 + i * 0.66;
        decor.boite(x, 1.1, 66.6, 0.62, 2.2, 0.6, i % 2 ? '#4f6d8f' : '#47627f');
        decor.boite(x + 0.18, 1.25, 66.92, 0.06, 0.22, 0.03, INOX);
    }
    solide(-18.6, -12.6, 66.2, 66.95);

    // ----- Panneau d’affichage syndical -----
    const panneauxY = 1.75;
    decor.boite(-34.6, panneauxY, 66.34, 3.9, 1.9, 0.08, '#8a6a45');
    decor.boite(-34.6, panneauxY + 1, 66.36, 4.02, 0.1, 0.12, SOMBRE);
    decor.boite(-34.6, panneauxY - 1, 66.36, 4.02, 0.1, 0.12, SOMBRE);
    for (const dx of [-1.6, 1.6]) decor.cylindre(-34.6 + dx, 0.4, 66.45, 0.05, 0.05, 0.8, SOMBRE, 6);
    solide(-36.6, -32.6, 66.2, 66.6);
    const note = feuille('NOTE DE SERVICE', { bandeau: '#3f4652' });
    note.position.set(-36, panneauxY, 66.4);
    scene.add(note);
    const enTete = panneau('CGT KORVANE', { couleur: '#ffffff', fond: '#c5121f', lueur: false, taille: 0.3 });
    enTete.position.set(-33.9, panneauxY + 0.72, 66.4);
    enTete.visible = false;
    scene.add(enTete);
    const tracts = ['TRACT CGT', 'SALAIRES', 'RÉUNION', 'SÉCURITÉ', 'HORAIRES', 'ÉGALITÉ', 'VOS DROITS', 'ASSEMBLÉE', 'SYNDIQUEZ-VOUS'].map((titre, i) => {
        const f = feuille(titre, { w: 0.5, h: 0.66, fond: i % 3 ? '#f4efe2' : '#fff0c2' });
        f.position.set(-35 + (i % 5) * 0.55 + (i >= 5 ? 0.28 : 0), panneauxY + (i >= 5 ? -0.5 : 0.18), 66.41 + i * 0.001);
        f.rotation.z = ((i * 37) % 11 - 5) * 0.018;
        f.visible = false;
        scene.add(f);
        return f;
    });

    // Sirène de prise de poste
    decor.boite(-32, 3.2, 66.4, 0.5, 0.2, 0.4, SOMBRE);
    const gyro = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.34, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.25, 0.02) }));
    gyro.position.set(-32, 3.47, 66.4);
    animes.add(gyro);

    // Étagères de pièces le long du mur de gauche
    for (const z of [74.5, 77.5]) {
        for (const y of [0.5, 1.4, 2.3]) decor.boite(-49.2, y, z, 0.9, 0.08, 2.6, '#d9741f');
        for (const dz of [-1.3, 1.3]) decor.boite(-49.2, 1.35, z + dz, 0.9, 2.7, 0.1, '#2b4c7e');
        for (let k = 0; k < 8; k++) decor.cylindre(-49.2, [0.74, 1.64, 2.54][k % 3], z + entre(-1, 1), 0.2, 0.2, 0.36, k % 2 ? '#2f6690' : INOX, 10);
        solide(-49.8, -48.6, z - 1.4, z + 1.4);
    }

    // ----- Étincelles de soudure -----
    const NE = modeste ? 60 : 160;
    const posE = new Float32Array(NE * 3), vitE = Array.from({ length: NE }, () => ({ x: 0, y: 0, z: 0, vie: 0 }));
    for (let i = 0; i < NE; i++) posE[i * 3 + 1] = -5;
    const geoE = new THREE.BufferGeometry();
    geoE.setAttribute('position', new THREE.BufferAttribute(posE, 3).setUsage(THREE.DynamicDrawUsage));
    const etincelles = new THREE.Points(geoE, new THREE.PointsMaterial({ color: new THREE.Color(5, 3, 1), size: 0.07, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    etincelles.frustumCulled = false;
    animes.add(etincelles);

    // ----- Maillages -----
    const ajouter = (m) => { if (m) scene.add(m); return m; };
    ajouter(decor.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 })));
    ajouter(lueurs.maillage(new THREE.MeshBasicMaterial({ vertexColors: true }), false));
    const matHaut = coupable(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.25 }), coupe);
    const mh = ajouter(haut.maillage(matHaut, false));
    mh.receiveShadow = false;
    ajouter(hautLueurs.maillage(coupable(new THREE.MeshBasicMaterial({ vertexColors: true }), coupe), false));
    // Vitres : les verrières montrent le ciel, les rideaux de soudure sont orangés
    const rideaux = [], verres = [];
    for (const g of vitres.geos) {
        g.computeBoundingBox();
        (g.boundingBox.max.y > 3 ? verres : rideaux).push(g);
    }
    const fusion = (geos, mat) => { const lot = new Lot(); lot.geos = geos; return ajouter(lot.maillage(mat, false)); };
    const matVerre = coupable(new THREE.MeshBasicMaterial({ color: 0x8899bb }), coupe);
    fusion(verres, matVerre);
    fusion(rideaux, new THREE.MeshStandardMaterial({ color: 0xd9481f, emissive: 0x6a1c06, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }));

    // L’intérieur ne se reflète pas sur le sol mouillé du dehors (calque 1) : les murs, si
    for (const objet of scene.children.slice(dejaLa)) {
        if (objet === mh) continue;
        objet.traverse((o) => { if (o.isMesh || o.isPoints) o.layers.set(1); });
    }

    // ----- Animation -----
    const matrice = new THREE.Matrix4(), tmp = new THREE.Vector3();
    let chaine = 0, cycle = 0, sirene = 0, soude = 0, accFumee = 0, prochaineE = 0;
    const gris = new THREE.Color('#9a958c'), bleu = new THREE.Color('#5d8fb5');

    return {
        // Postes des salarié·es sans nom : [x, z, orientation]
        postesAnonymes: [
            [-19.4, 96.3, Math.PI], [-16.4, 96.3, Math.PI], [-13.2, 96.3, Math.PI], [-17.6, 92.7, 0], [-14.2, 92.7, 0],
            [-36.8, 73, Math.PI / 2], [-38.6, 98.4, Math.PI], [-21, 81, -Math.PI / 2], [-35.4, 88.4, Math.PI],
            [-41.4, 87.6, -Math.PI / 2], [-11, 80, Math.PI], [-44, 70.5, Math.PI], [-46.6, 74.5, -Math.PI / 2],
            [-46.6, 77.5, -Math.PI / 2], [-20, 100, Math.PI / 2], [-33, 100, -Math.PI / 2]
        ],
        sirene() { sirene = 3; },
        regler(ciel, nuit) {
            matVerre.color.copy(ciel).multiplyScalar(1.15).addScalar(0.05 + (1 - nuit) * 0.2);
            matTache.opacity = 0.07 + nuit * 0.16;
            uCone.uForce.value = 0.025 + nuit * 0.075;
        },
        // Le panneau se couvre de tracts à mesure que la section grandit
        afficher(section, adherents) {
            enTete.visible = section;
            const n = section ? Math.min(tracts.length, 1 + Math.floor(adherents / 6)) : 0;
            tracts.forEach((f, i) => { f.visible = i < n; });
        },
        // Renvoie ce qu’on doit entendre : coup de presse, soudure en cours
        maj(t, dt, camera, joueur, { arret, fumee, particules }) {
            tmp.set(joueur.x, 1.4, joueur.z).applyMatrix4(camera.matrixWorldInverse);
            coupe.value = Math.max(2, -tmp.z + 0.6);
            let coup = false;
            if (!arret) {
                // La presse descend d’un coup sec, remonte lentement
                const avant = cycle % 2.6;
                cycle += dt;
                const k = cycle % 2.6;
                const bas = k < 1.7 ? 0 : k < 1.9 ? (k - 1.7) / 0.2 : Math.max(0, 1 - (k - 1.9) / 0.7);
                tete.position.y = 2.75 - bas * 1.3;
                coup = avant < 1.9 && k >= 1.9;
                chaine += dt * 0.55;
                soude += dt;
            }
            for (let i = 0; i < NB; i++) {
                const x = L.x0 + 0.5 + ((chaine + i * (ll - 1) / NB) % (ll - 1));
                pompes.setMatrixAt(i, matrice.makeTranslation(x, 0.89, L.z));
            }
            pompes.instanceMatrix.needsUpdate = true;

            const soudure = !arret && soude % 5.5 < 3.2;
            arc.visible = soudure;
            arc.scale.setScalar(0.7 + Math.random() * 0.9);
            eclair.intensity = soudure ? 8 + Math.random() * 26 : 0;
            prochaineE += dt;
            for (let i = 0; i < NE; i++) {
                const v = vitE[i];
                if (v.vie > 0) {
                    v.vie -= dt;
                    v.y -= 9 * dt;
                    posE[i * 3] += v.x * dt; posE[i * 3 + 1] += v.y * dt; posE[i * 3 + 2] += v.z * dt;
                    if (posE[i * 3 + 1] < 0.05) v.y = Math.abs(v.y) * 0.3;
                    if (v.vie <= 0) posE[i * 3 + 1] = -5;
                } else if (soudure && particules && prochaineE > 0 && Math.random() < dt * 5) {
                    posE[i * 3] = arc.position.x; posE[i * 3 + 1] = arc.position.y; posE[i * 3 + 2] = arc.position.z;
                    v.x = (Math.random() - 0.5) * 4; v.y = Math.random() * 3; v.z = (Math.random() - 0.2) * 3;
                    v.vie = 0.25 + Math.random() * 0.7;
                }
            }
            geoE.attributes.position.needsUpdate = true;

            // Fumées de soudure qui stagnent, brouillard de peinture
            accFumee += dt;
            if (accFumee > 0.22) {
                accFumee = 0;
                if (soudure) fumee.emettre(S.x - 0.1, 1.7, S.z + 0.1, gris, { taille: 0.75, vie: 5, montee: 0.45, opacite: 0.32 });
                if (!arret) fumee.emettre(C.x + Math.random() * 1.6 - 0.6, 1.2, C.z + Math.random() * 2 - 1, bleu, { taille: 0.8, vie: 2.4, montee: 0.25, opacite: 0.22 });
            }

            sirene = Math.max(0, sirene - dt);
            const eclat = sirene > 0 ? 1.5 + 2.5 * Math.max(0, Math.sin(t * 14)) : 0.5;
            gyro.material.color.setRGB(eclat, eclat * 0.45, 0.03);
            return { coup, soudure };
        }
    };
}
