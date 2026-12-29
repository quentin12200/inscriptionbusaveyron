// Éléments communs aux bâtiments et à la cour : matières effaçables, murs, charpente, lampes.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Lot, panneau } from './monde.js';

export const JAUNE = '#e8b820', ACIER = '#565d68', SOMBRE = '#23262d', INOX = '#b8bec8';

// Matière qui disparaît (en pointillés) lorsqu’elle est plus proche que le personnage
export function coupable(materiau, coupe) {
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

// Feuille affichée au mur : titre et lignes de « texte »
export function feuille(titre, { fond = '#f4efe2', encre = '#2a2620', bandeau = '#c5121f', w = 0.75, h = 1 } = {}) {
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

// Un chantier : les lots de géométrie d’un lieu, et de quoi les assembler à la fin
export function chantier(scene, monde, rng, coupe) {
    const dejaLa = scene.children.length;
    const c = {
        scene, monde, coupe,
        decor: new Lot(), lueurs: new Lot(), haut: new Lot(), hautLueurs: new Lot(), vitres: new Lot(),
        animes: new THREE.Group(),
        solide: (x0, x1, z0, z1) => monde.colliders.push({ x0, x1, z0, z1, h: 2.2 }),
        entre: (a, b) => a + rng() * (b - a),
        ecriteau(texte, x, y, z, { fond = '#2b3040', couleur = '#f4efe2', taille = 0.32, rot = 0 } = {}) {
            const p = panneau(texte, { couleur, fond, lueur: false, taille });
            p.position.set(x, y, z);
            p.rotation.y = rot;
            coupable(p.material, coupe);
            scene.add(p);
            return p;
        }
    };
    scene.add(c.animes);

    // Mur haut vitré : bas plein, verrière, bandeau. axe 'x' : le long de x, à z = fixe
    c.paroi = (axe, fixe, de, a, bas = 2.56) => {
        const long = a - de, milieu = (de + a) / 2;
        const bande = (lot, y0, y1, ep, couleur) => {
            if (axe === 'x') lot.boite(milieu, (y0 + y1) / 2, fixe, long, y1 - y0, ep, couleur);
            else lot.boite(fixe, (y0 + y1) / 2, milieu, ep, y1 - y0, long, couleur);
        };
        const lisse = Math.max(bas, 3.7);
        bande(c.haut, bas, lisse, 0.36, '#59616c');
        bande(c.vitres, lisse, 5.5, 0.08, '#ffffff');
        bande(c.haut, 5.5, 6.3, 0.36, '#4a515c');
        for (let k = de; k <= a + 0.01; k += long / Math.max(1, Math.round(long / 2.6))) {
            if (axe === 'x') c.haut.boite(k, (bas + 6.3) / 2, fixe, 0.16, 6.3 - bas, 0.46, '#353b45');
            else c.haut.boite(fixe, (bas + 6.3) / 2, k, 0.46, 6.3 - bas, 0.16, '#353b45');
        }
    };

    c.charpente = (x0, x1, zs, faitages) => {
        const milieu = (x0 + x1) / 2, long = x1 - x0;
        for (const z of zs) {
            c.haut.boite(milieu, 6.35, z, long, 0.16, 0.16, ACIER);
            c.haut.boite(milieu, 7.25, z, long, 0.16, 0.16, ACIER);
            for (let x = x0 + 1; x < x1 - 1; x += 3) {
                const g = new THREE.BoxGeometry(1.75, 0.08, 0.08);
                g.rotateZ(((x - x0 - 1) / 3) % 2 ? 0.54 : -0.54);
                g.translate(x + 1.5, 6.8, z);
                c.haut.ajouter(g, ACIER);
            }
        }
        const za = zs[0], zb = zs[zs.length - 1];
        for (const x of faitages) c.haut.boite(x, 7.38, (za + zb) / 2, 0.12, 0.12, zb - za + 2, ACIER);
    };

    // Lampes suspendues, leur cône de lumière et la tache au sol
    c.lampes = (liste) => {
        const toile = document.createElement('canvas');
        toile.width = toile.height = 128;
        const g = toile.getContext('2d');
        const d = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        d.addColorStop(0, 'rgba(255,236,196,1)'); d.addColorStop(0.55, 'rgba(255,220,160,0.35)'); d.addColorStop(1, 'rgba(255,220,160,0)');
        g.fillStyle = d; g.fillRect(0, 0, 128, 128);
        const matTache = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(toile), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2 });
        const uCone = { uCoupe: coupe, uForce: { value: 0.1 } };
        const matCone = new THREE.ShaderMaterial({
            uniforms: uCone, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
            vertexShader: 'varying float vProf; varying vec2 v; void main(){ v = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vProf = -mv.z; gl_Position = projectionMatrix * mv; }',
            fragmentShader: 'uniform float uCoupe, uForce; varying float vProf; varying vec2 v; void main(){ float a = pow(v.y, 1.6) * uForce * smoothstep(uCoupe, uCoupe + 4.0, vProf); gl_FragColor = vec4(1.0, 0.88, 0.66, a); }'
        });
        const taches = [], cones = [];
        for (const [x, z] of liste) {
            c.haut.cylindre(x, 5.9, z, 0.03, 0.03, 2.4, SOMBRE, 5);
            c.haut.cylindre(x, 4.62, z, 0.18, 0.62, 0.42, '#2f3540', 14);
            c.hautLueurs.cylindre(x, 4.39, z, 0.5, 0.5, 0.04, new THREE.Color(3.2, 2.7, 1.8), 14);
            taches.push(new THREE.PlaneGeometry(8.5, 8.5).rotateX(-Math.PI / 2).translate(x, 0.03, z));
            cones.push(new THREE.CylinderGeometry(0.5, 2.6, 4.3, 18, 1, true).translate(x, 2.22, z));
            monde.sources.push({ x, y: 4.1, z, couleur: new THREE.Color('#ffdfae'), force: 0.85 });
        }
        scene.add(new THREE.Mesh(mergeGeometries(taches), matTache), new THREE.Mesh(mergeGeometries(cones), matCone));
        c.reglerLampes = (nuit) => {
            matTache.opacity = 0.07 + nuit * 0.16;
            uCone.uForce.value = 0.025 + nuit * 0.075;
        };
    };

    // Assemble tout. interieur : ne se reflète pas sur le sol mouillé du dehors (calque 1), sauf les murs
    c.terminer = ({ interieur = true, verre = null } = {}) => {
        const ajouter = (m) => { if (m) scene.add(m); return m; };
        ajouter(c.decor.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 })));
        ajouter(c.lueurs.maillage(new THREE.MeshBasicMaterial({ vertexColors: true }), false));
        const murs = ajouter(c.haut.maillage(coupable(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.25 }), coupe), false));
        if (murs) murs.receiveShadow = false;
        ajouter(c.hautLueurs.maillage(coupable(new THREE.MeshBasicMaterial({ vertexColors: true }), coupe), false));
        // Vitres : les verrières montrent le ciel ; ce qui est bas prend la matière fournie
        const hautes = [], basses = [];
        for (const g of c.vitres.geos) {
            g.computeBoundingBox();
            (g.boundingBox.max.y > 3 ? hautes : basses).push(g);
        }
        const fusion = (geos, mat) => { const lot = new Lot(); lot.geos = geos; return ajouter(lot.maillage(mat, false)); };
        const matVerre = coupable(new THREE.MeshBasicMaterial({ color: 0x8899bb }), coupe);
        fusion(hautes, matVerre);
        if (verre) fusion(basses, verre);
        c.vitres.geos = [];
        if (interieur) {
            for (const objet of scene.children.slice(dejaLa)) {
                if (objet === murs) continue;
                objet.traverse((o) => { if (o.isMesh || o.isPoints) o.layers.set(1); });
            }
        }
        return (ciel, nuit) => {
            matVerre.color.copy(ciel).multiplyScalar(1.15).addScalar(0.05 + (1 - nuit) * 0.2);
            c.reglerLampes?.(nuit);
        };
    };
    return c;
}

// Toile peinte aux dimensions d’un sol, en mètres
export function peindreSol(zone, W, H, dessin) {
    const toile = document.createElement('canvas');
    toile.width = W; toile.height = H;
    const g = toile.getContext('2d');
    const px = (x) => (x - zone.x0) / (zone.x1 - zone.x0) * W;
    const pz = (z) => (z - zone.z0) / (zone.z1 - zone.z0) * H;
    const outils = {
        g, px, pz,
        aplat(x0, x1, z0, z1, style) { g.fillStyle = style; g.fillRect(px(x0), pz(z0), px(x1) - px(x0), pz(z1) - pz(z0)); },
        trait(pts, couleur = '#e3b71f', ep = 6) {
            g.strokeStyle = couleur; g.lineWidth = ep;
            g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z)))); g.stroke();
        },
        hachures(x0, x1, z0, z1, bord = 0.5) {
            g.save();
            g.beginPath();
            g.rect(px(x0), pz(z0), px(x1) - px(x0), pz(z1) - pz(z0));
            g.rect(px(x0 + bord), pz(z0 + bord), px(x1 - bord) - px(x0 + bord), pz(z1 - bord) - pz(z0 + bord));
            g.clip('evenodd');
            g.fillStyle = '#e3b71f'; g.fillRect(0, 0, W, H);
            g.strokeStyle = '#1a1a1a'; g.lineWidth = 9;
            for (let k = -H; k < W; k += 26) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + H, H); g.stroke(); }
            g.restore();
        },
        mot(texte, x, z, taille, couleur = 'rgba(240,238,230,0.75)', angle = 0) {
            g.save();
            g.translate(px(x), pz(z));
            g.rotate(angle);
            g.fillStyle = couleur; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.font = `900 ${taille / (zone.x1 - zone.x0) * W}px "Arial Narrow", Impact, sans-serif`;
            g.fillText(texte, 0, 0);
            g.restore();
        }
    };
    dessin(outils);
    const t = new THREE.CanvasTexture(toile);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}
