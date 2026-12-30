// Le chasuble rouge des syndiqué·es : un pan devant, un pan dans le dos, qui passent sur les épaules.
// La même coupe et la même toile servent à la foule et aux personnages détaillés.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let toile = null;

// Moitié gauche : le devant ; moitié droite : le dos
export function textureChasuble() {
    if (toile) return toile;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 352;
    const g = c.getContext('2d');
    g.fillStyle = '#d5101d'; g.fillRect(0, 0, 512, 352);
    g.fillStyle = '#e8ece6'; g.fillRect(0, 286, 512, 20);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 100px "Arial Narrow", Impact, sans-serif';
    for (const x of [128, 384]) g.fillText('CGT', x, 168);
    toile = new THREE.CanvasTexture(c);
    toile.colorSpace = THREE.SRGBColorSpace;
    toile.anisotropy = 4;
    return toile;
}

const UNI = [0.02, 0.98]; // un coin de toile sans motif, pour les épaules et les côtés

// Une grille de points p(i / n, j / m), tournée vers l’extérieur quand i va vers la droite et j vers le haut
function nappe(n, m, p) {
    const position = [], uv = [], index = [];
    for (let j = 0; j <= m; j++) {
        for (let i = 0; i <= n; i++) {
            const [x, y, z, u, v] = p(i / n, j / m);
            position.push(x, y, z); uv.push(u, v);
        }
    }
    for (let j = 0; j < m; j++) {
        for (let i = 0; i < n; i++) {
            const a = j * (n + 1) + i, b = a + n + 1;
            index.push(a, a + 1, b + 1, a, b + 1, b);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

// La coupe, à la mesure d’un corps (en mètres, les pieds à zéro) :
//   devant(x, y) et dos(x, y) : la profondeur du corps ; dessus(x, z) : la hauteur de l’épaule ;
//   demi : demi-largeur ; cou : demi-largeur de l’encolure ; bas, creux (encolure devant), nuque (encolure dos)
export function coudreChasuble({ devant, dos, dessus, demi, cou, bas, creux, nuque, finesse = 1 }) {
    const ecart = 0.022, haut = nuque + 0.05;
    // Vers la taille, le bassin bouge sous le tissu : on lui laisse un peu plus de large
    const ample = (y) => ecart + 0.02 * Math.max(0, 1 - (y - bas) / 0.2);
    const zMilieu = (x) => (devant(x, creux) + dos(x, creux)) / 2;
    const epaule = (x) => dessus(x, zMilieu(x)) - 0.04;   // là où le pan commence à basculer
    const v = (y) => Math.min(1, (y - bas) / (haut - bas));
    const zAvant = (x, y) => devant(x, y) + ample(y);
    const zArriere = (x, y) => dos(x, y) - ample(y);
    const sommet = (x, encolure) => Math.abs(x) >= cou ? epaule(x) : encolure + (epaule(cou) - encolure) * (x / cou) ** 2;
    const n = Math.max(4, Math.round(10 * finesse)), m = Math.max(4, Math.round(9 * finesse));
    const parts = [
        nappe(n, m, (s, t) => {
            const x = -demi + 2 * demi * s, y = bas + (sommet(x, creux) - bas) * t;
            return [x, y, zAvant(x, y), s * 0.5, v(y)];
        }),
        nappe(n, m, (s, t) => {
            const x = demi - 2 * demi * s, y = bas + (sommet(x, nuque) - bas) * t;
            return [x, y, zArriere(x, y), 0.5 + s * 0.5, v(y)];
        })
    ];
    // Sur les épaules : de l’avant vers l’arrière, de chaque côté de l’encolure
    for (const [de, a] of [[-demi, -cou], [cou, demi]]) {
        parts.push(nappe(2, Math.max(3, Math.round(6 * finesse)), (s, t) => {
            const x = de + (a - de) * s, y0 = epaule(x);
            const z = zAvant(x, y0) * (1 - t) + zArriere(x, y0) * t;
            const y = t === 0 || t === 1 ? y0 : Math.max(y0, dessus(x, z) + ecart);
            return [x, y, z, ...UNI];
        }));
    }
    // Les côtés sont ouverts, tenus par une patte à la taille
    for (const cote of [-1, 1]) {
        const x = cote * demi;
        parts.push(nappe(3, 1, (s, t) => {
            const y = bas + 0.05 + 0.06 * t, k = cote > 0 ? s : 1 - s;
            return [x + cote * 0.012 * Math.sin(Math.PI * s), y, zAvant(x, y) * (1 - k) + zArriere(x, y) * k, ...UNI];
        }));
    }
    return mergeGeometries(parts, false);
}
