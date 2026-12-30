// Personnages, foule simulée, drapeaux et banderoles.
// Un seul personnage est modélisé ; la carte graphique le reproduit et anime
// bras et jambes, ce qui permet d'en afficher plusieurs centaines.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hasard } from './jeu.js';
import { PERSONNES } from './donnees.js';
import { Figures, choisirModele } from './figures.js';
import { textureChasuble, coudreChasuble } from './chasuble.js';
import { POSTES, ORIENTATIONS } from './monde.js';

const ROUGES = ['#e11d2a', '#c5121f', '#f0343f', '#b80f1b', '#d91e2a'];
const SOMBRES = ['#2b2f3a', '#3a2f36', '#23333f'];
const GRIS = ['#7d8088', '#9a9da4', '#62666e', '#8d8782', '#70757c', '#a7a7ab'];
const PANTALONS = ['#262a35', '#3b4254', '#51504c', '#1d1f26', '#4a3f38', '#31465c'];
const PEAUX = ['#f1c7a3', '#d9a47c', '#b07a55', '#8a5a3b', '#e8b794', '#6b4330', '#f6d3b8'];
// Sous le chasuble, des habits sombres : c’est lui qu’on doit voir
const DESSOUS = ['#2b2f3a', '#46505e', '#3a2f36', '#5b626c'].map((c) => new THREE.Color(c));
const CHEVEUX = ['#1c1410', '#3b2618', '#6e4a28', '#a98445', '#111114', '#8c8c90', '#5a2a18'];

// ---------- Modèle du personnage ----------

function modele(detail) {
    const seg = detail === 'haut' ? 8 : 5;
    const morceaux = [];
    // « toile » : la pièce est peinte avec la toile du chasuble, à ses propres coordonnées
    const piece = (geo, partie, teinte, toile = false) => {
        const g = geo.index ? geo.toNonIndexed() : geo;
        const n = g.attributes.position.count;
        const uv = g.attributes.uv;
        const info = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) {
            info[i * 4] = partie; info[i * 4 + 1] = teinte;
            info[i * 4 + 2] = toile ? uv.getX(i) : -1;
            info[i * 4 + 3] = toile ? uv.getY(i) : -1;
        }
        g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
        g.deleteAttribute('uv');
        morceaux.push(g);
    };
    const capsule = (r, l, x, y, z) => { const g = new THREE.CapsuleGeometry(r, l, detail === 'haut' ? 3 : 1, seg); g.translate(x, y, z); return g; };
    const boite = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
    // Teintes : 0 veste, 1 pantalon, 2 peau, 3 cheveux, 4 chaussures, 6 casque, 7 yeux
    for (const [x, partie] of [[-0.115, 1], [0.115, 2]]) {
        piece(capsule(0.092, 0.62, x, 0.5, 0), partie, 1);
        piece(boite(0.16, 0.11, 0.28, x, 0.065, 0.05), partie, 4);
    }
    piece(boite(0.37, 0.2, 0.23, 0, 0.91, 0), 0, 1);
    const torse = capsule(0.215, 0.3, 0, 0, 0); torse.scale(1, 1, 0.68); torse.translate(0, 1.22, 0); piece(torse, 0, 0);
    const col = new THREE.CylinderGeometry(0.075, 0.085, 0.1, seg); col.translate(0, 1.55, 0); piece(col, 0, 2);
    const tete = new THREE.SphereGeometry(0.155, seg + 2, detail === 'haut' ? 8 : 5); tete.scale(0.94, 1.06, 0.96); tete.translate(0, 1.71, 0); piece(tete, 0, 2);
    const cheveux = new THREE.SphereGeometry(0.163, seg + 2, detail === 'haut' ? 5 : 3, 0, Math.PI * 2, 0, Math.PI * 0.52);
    cheveux.rotateX(-0.28); cheveux.translate(0, 1.735, -0.008); piece(cheveux, 0, 3);
    if (detail === 'haut') {
        for (const x of [-0.052, 0.052]) piece(boite(0.028, 0.028, 0.012, x, 1.72, 0.148), 0, 7);
        piece(boite(0.03, 0.05, 0.03, 0, 1.685, 0.152), 0, 2);
        // Fermeture et col de la veste
        piece(boite(0.022, 0.34, 0.01, 0, 1.24, 0.15), 0, 4);
    }
    for (const [x, bras, avant] of [[-0.265, 3, 5], [0.265, 4, 6]]) {
        piece(capsule(0.068, 0.22, x, 1.29, 0), bras, 0);
        piece(capsule(0.056, 0.2, x, 1.0, 0), avant, 0);
        piece(new THREE.SphereGeometry(0.062, seg, detail === 'haut' ? 6 : 4).translate(x, 0.83, 0), avant, 2);
    }
    // Le chasuble CGT, coupé sur le buste (une capsule aplatie) et le col
    const rond = (x, reste) => Math.sqrt(Math.max(0, 0.215 ** 2 - x * x - reste * reste));
    const buste = (x, y) => Math.max(0.09, 0.68 * rond(x, Math.max(0, Math.abs(y - 1.22) - 0.15)));
    piece(coudreChasuble({
        devant: buste, dos: (x, y) => -buste(x, y), dessus: (x, z) => 1.37 + rond(x, z / 0.68),
        demi: 0.185, cou: 0.095, bas: 0.98, creux: 1.43, nuque: 1.52, finesse: detail === 'haut' ? 0.8 : 0.5
    }), 7, 0, true);
    const casque = new THREE.SphereGeometry(0.182, seg + 2, detail === 'haut' ? 5 : 3, 0, Math.PI * 2, 0, Math.PI * 0.5);
    casque.translate(0, 1.775, 0); piece(casque, 8, 6);
    piece(boite(0.4, 0.028, 0.4, 0, 1.775, 0.02), 8, 6);
    return mergeGeometries(morceaux, false);
}

const DECLARATIONS = /* glsl */`
attribute vec4 aInfo;
attribute vec4 iPos;
attribute vec4 iAnim;
attribute vec3 iVeste;
attribute vec3 iBas;
attribute vec3 iPeau;
attribute vec3 iPoil;
attribute vec2 iPlus;
varying vec3 vTeinte;
varying vec2 vToile;
vec3 tourneX(vec3 p, float a, vec3 pivot) {
    p -= pivot;
    float c = cos(a), s = sin(a);
    p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
    return p + pivot;
}
void poser(inout vec3 p, inout vec3 n) {
    float partie = aInfo.x;
    float balance = sin(iAnim.x) * 0.72 * iAnim.y;
    float poing = max(iAnim.z, 0.0);
    float travail = max(-iAnim.z, 0.0);
    float angle = 0.0;
    vec3 pivot = vec3(0.0);
    if (partie > 0.5 && partie < 2.5) {
        angle = partie < 1.5 ? balance : -balance;
        pivot = vec3(0.0, 0.9, 0.0);
    } else if (partie > 2.5 && partie < 6.5) {
        bool droit = (partie > 3.5 && partie < 4.5) || partie > 5.5;
        if (partie > 4.5) {
            float coude = droit ? mix(-0.2 - 0.45 * iAnim.y, -0.35, poing) : -0.2 - 0.45 * iAnim.y;
            p = tourneX(p, coude, vec3(0.0, 1.15, 0.0));
            n = tourneX(n, coude, vec3(0.0));
        }
        angle = droit ? mix(balance * 0.75, -2.85 + sin(iAnim.x * 2.0) * 0.12, poing) : -balance * 0.75;
        // Au poste : les mains en avant, qui s’activent chacune à son rythme
        float geste = -0.75 + sin(iAnim.x * 1.7 + (droit ? 0.0 : 2.3)) * 0.3 + sin(iAnim.x * 0.53) * 0.12;
        angle = mix(angle, geste, travail);
        if (partie > 4.5 && travail > 0.01) {
            float pli = -0.75 * travail;
            p = tourneX(p, pli, vec3(0.0, 1.15, 0.0));
            n = tourneX(n, pli, vec3(0.0));
        }
        pivot = vec3(0.0, 1.42, 0.0);
    }
    if (angle != 0.0) {
        p = tourneX(p, angle, pivot);
        n = tourneX(n, angle, vec3(0.0));
    }
    if (partie > 6.5 && partie < 7.5 && iPlus.x < 0.5) p = vec3(0.0);
    if (partie > 7.5 && iPlus.y < 0.5) p = vec3(0.0);
    p.y += abs(sin(iAnim.x)) * 0.065 * iAnim.y;
    p *= iAnim.w;
    float c = cos(iPos.w), s = sin(iPos.w);
    p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + iPos.xyz;
    n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
    float t = aInfo.y;
    vToile = aInfo.zw;
    vTeinte = t < 0.5 ? iVeste : t < 1.5 ? iBas : t < 2.5 ? iPeau : t < 3.5 ? iPoil
        : t < 4.5 ? vec3(0.015) : t < 6.5 ? vec3(0.85, 0.62, 0.05) : vec3(0.008);
}
`;

function materiauPersonnage() {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
    m.onBeforeCompile = (s) => {
        s.uniforms.uToile = { value: textureChasuble() };
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\n' + DECLARATIONS)
            .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal);\nvec3 posee = vec3(position);\nposer(posee, objectNormal);')
            .replace('#include <begin_vertex>', 'vec3 transformed = posee;');
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vTeinte;\nvarying vec2 vToile;\nuniform sampler2D uToile;')
            .replace('#include <color_fragment>', 'vec4 toile = texture2D(uToile, vToile);\ndiffuseColor.rgb *= vToile.x < -0.5 ? vTeinte : toile.rgb;')
            // Léger éclairage propre pour que les silhouettes restent lisibles la nuit
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.09;');
    };
    m.customProgramCacheKey = () => 'personnage';
    return m;
}

function materiauOmbre() {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\n' + DECLARATIONS)
            .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position);\nvec3 nn = vec3(0.0, 1.0, 0.0);\nposer(transformed, nn);');
    };
    m.customProgramCacheKey = () => 'personnage-ombre';
    return m;
}

// ---------- Tissu ----------

function textureTissu(lignes, { w = 512, h = 128, taille = 74 } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h * lignes.length;
    const g = c.getContext('2d');
    lignes.forEach((texte, i) => {
        g.fillStyle = '#d5101d'; g.fillRect(0, i * h, w, h);
        for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(0,0,0,${0.02 + 0.03 * Math.sin(x * 0.09)})`; g.fillRect(x, i * h, 4, h); }
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 5; g.strokeRect(3, i * h + 3, w - 6, h - 6);
        if (!texte) return;
        let t = taille;
        g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        do { g.font = `900 ${t}px "Arial Narrow", Impact, sans-serif`; t -= 2; } while (g.measureText(texte).width > w - 36 && t > 20);
        g.fillText(texte, w / 2, i * h + h / 2 + 3);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function materiauTissu(texture, temps, instancie) {
    const m = new THREE.MeshLambertMaterial({ map: texture, side: instancie ? THREE.DoubleSide : THREE.FrontSide });
    m.onBeforeCompile = (s) => {
        s.uniforms.uTemps = temps;
        const entete = instancie
            ? 'attribute vec4 iPos; attribute vec2 iTissu; uniform float uTemps;'
            : 'uniform float uTemps; uniform float uPhase; uniform float uSens;';
        const onde = instancie ? /* glsl */`
            float u = uv.x;
            float ph = iTissu.x * 6.28;
            vec3 objectNormal = normalize(vec3(-cos(u * 6.5 - uTemps * 6.0 + ph) * 0.9 * u, 0.0, 1.0));
            vec3 p = position;
            p.z += sin(u * 6.5 - uTemps * 6.0 + ph) * 0.2 * u;
            p.y += sin(u * 4.0 - uTemps * 4.3 + ph) * 0.07 * u - u * u * 0.06;
            float c = cos(iPos.w), sn = sin(iPos.w);
            p = vec3(p.x * c + p.z * sn, p.y, -p.x * sn + p.z * c) + iPos.xyz;
            objectNormal = vec3(objectNormal.x * c + objectNormal.z * sn, 0.0, -objectNormal.x * sn + objectNormal.z * c);
        ` : /* glsl */`
            float x = position.x * uSens;
            float a = x * 2.1 - uTemps * 3.4 + uPhase;
            float amp = 0.11 * (0.35 + abs(sin(x * 0.9)) * 0.65);
            vec3 objectNormal = normalize(vec3(-cos(a) * amp * 2.1 * uSens, 0.0, 1.0));
            vec3 p = position;
            p.z += sin(a) * amp * uSens;
            p.y += sin(a * 0.7 + 1.3) * 0.035 - cos(x * 1.05) * 0.04;
        `;
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\n' + entete)
            .replace('#include <beginnormal_vertex>', onde)
            .replace('#include <begin_vertex>', 'vec3 transformed = p;');
        if (instancie) {
            s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv.y = vMapUv.y * 0.5 + iTissu.y * 0.5;\n#endif');
        } else {
            s.uniforms.uPhase = m.userData.phase;
            s.uniforms.uSens = m.userData.sens;
        }
        s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.16;');
    };
    m.userData = { phase: { value: 0 }, sens: { value: 1 } };
    m.customProgramCacheKey = () => instancie ? 'drapeau' : 'banderole';
    return m;
}

export class Banderole {
    constructor(texte, temps, { largeur = 5.6, hauteur = 1.05 } = {}) {
        this.groupe = new THREE.Group();
        const tex = textureTissu([texte], { w: 1024, h: 192, taille: 120 });
        const geo = new THREE.PlaneGeometry(largeur, hauteur, 36, 4);
        const avant = materiauTissu(tex, temps, false);
        const arriere = materiauTissu(tex, temps, false);
        arriere.userData.sens.value = -1; // même pli, vu de l'autre côté
        const a = new THREE.Mesh(geo, avant);
        const b = new THREE.Mesh(geo, arriere);
        b.rotation.y = Math.PI;
        for (const m of [a, b]) { m.position.y = 2.6; m.frustumCulled = false; this.groupe.add(m); }
        const perche = new THREE.CylinderGeometry(0.035, 0.035, 2.5, 6);
        const matPerche = new THREE.MeshLambertMaterial({ color: 0x8a7458 });
        for (const x of [-largeur / 2, largeur / 2]) {
            const p = new THREE.Mesh(perche, matPerche);
            p.position.set(x, 2.0, 0);
            this.groupe.add(p);
        }
    }
    placer(x, z, rotation) {
        this.groupe.position.set(x, 0, z);
        this.groupe.rotation.y = rotation;
    }
}

class Drapeaux {
    constructor(scene, capacite, temps) {
        this.capacite = capacite;
        this.pos = new THREE.InstancedBufferAttribute(new Float32Array(capacite * 4), 4).setUsage(THREE.DynamicDrawUsage);
        this.tissu = new THREE.InstancedBufferAttribute(new Float32Array(capacite * 2), 2).setUsage(THREE.DynamicDrawUsage);
        const instancier = (geo) => {
            const g = new THREE.InstancedBufferGeometry();
            g.index = geo.index;
            for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]);
            g.setAttribute('iPos', this.pos);
            g.setAttribute('iTissu', this.tissu);
            g.instanceCount = 0;
            return g;
        };
        const toile = new THREE.PlaneGeometry(1.45, 0.95, 12, 6);
        toile.translate(0.725, 2.85, 0);
        this.gToile = instancier(toile);
        const mToile = new THREE.Mesh(this.gToile, materiauTissu(textureTissu(['CGT', '']), temps, true));
        const perche = new THREE.CylinderGeometry(0.028, 0.028, 2.45, 5);
        perche.translate(0, 2.12, 0);
        this.gPerche = instancier(perche);
        const matPerche = new THREE.MeshLambertMaterial({ color: 0x9a825f });
        matPerche.onBeforeCompile = (s) => {
            s.vertexShader = s.vertexShader
                .replace('#include <common>', '#include <common>\nattribute vec4 iPos;')
                .replace('#include <begin_vertex>', 'vec3 transformed = position + iPos.xyz;');
        };
        matPerche.customProgramCacheKey = () => 'perche';
        const mPerche = new THREE.Mesh(this.gPerche, matPerche);
        mToile.frustumCulled = mPerche.frustumCulled = false;
        scene.add(mToile, mPerche);
        this.n = 0;
    }
    debut() { this.n = 0; }
    poser(x, y, z, yaw, phase, variante) {
        if (this.n >= this.capacite) return;
        this.pos.setXYZW(this.n, x, y, z, yaw);
        this.tissu.setXY(this.n, phase, variante);
        this.n++;
    }
    fin() {
        this.gToile.instanceCount = this.gPerche.instanceCount = this.n;
        this.pos.needsUpdate = this.tissu.needsUpdate = true;
    }
}

// ---------- La foule ----------

export class Foule {
    constructor(scene, { capacite = 1100, detail = 'haut', temps, repousser, graine = 3, bureau = false }) {
        this.capacite = capacite;
        this.repousser = repousser;
        this.rng = hasard(graine);
        this.temps = temps;

        const base = modele(detail);
        this.geo = new THREE.InstancedBufferGeometry();
        for (const k of Object.keys(base.attributes)) this.geo.setAttribute(k, base.attributes[k]);
        const attr = (n) => new THREE.InstancedBufferAttribute(new Float32Array(capacite * n), n).setUsage(THREE.DynamicDrawUsage);
        this.a = { iPos: attr(4), iAnim: attr(4), iVeste: attr(3), iBas: attr(3), iPeau: attr(3), iPoil: attr(3), iPlus: attr(2) };
        for (const [k, v] of Object.entries(this.a)) this.geo.setAttribute(k, v);
        this.geo.instanceCount = 0;
        this.maillage = new THREE.Mesh(this.geo, materiauPersonnage());
        this.maillage.frustumCulled = false;
        this.maillage.castShadow = true;
        this.maillage.customDepthMaterial = materiauOmbre();
        scene.add(this.maillage);

        // Ombre douce au pied de chacun
        const disque = new THREE.CircleGeometry(0.46, 12);
        disque.rotateX(-Math.PI / 2);
        this.geoOmbres = new THREE.InstancedBufferGeometry();
        this.geoOmbres.index = disque.index;
        this.geoOmbres.setAttribute('position', disque.attributes.position);
        this.geoOmbres.setAttribute('iPos', this.a.iPos);
        const ombres = new THREE.Mesh(this.geoOmbres, new THREE.ShaderMaterial({
            transparent: true, depthWrite: false,
            vertexShader: 'attribute vec4 iPos; varying vec2 v; void main(){ v = position.xz / 0.46; gl_Position = projectionMatrix * viewMatrix * vec4(position + iPos.xyz + vec3(0.0, 0.075, 0.0), 1.0); }',
            fragmentShader: 'varying vec2 v; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, 0.45 * (1.0 - smoothstep(0.25, 1.0, length(v)))); }'
        }));
        ombres.frustumCulled = false;
        ombres.renderOrder = 1;
        scene.add(ombres);

        this.drapeaux = new Drapeaux(scene, 140, temps);
        this.drapeauxFixes = [];

        this.agents = [];
        this.suiveurs = [];
        this.venus = 0;       // pour faire venir des services à tour de rôle
        this.soutiens = []; // venus de l’extérieur : ils attendent devant l’usine
        this.nommes = new Map();
        this.trace = [];
        this.grille = new Map();
        this.sloganJusqua = 0;
        this.mode = 'cortege';
        this.centre = { x: 0, z: 0 };
        this.scene = scene;
        this.bureau = bureau;
        this.detailles = new Set();
        this.figures = this.chargement = null;
        this.chefs = 0;
        this.joueur = this.creer('joueur', -27, 88);
        this.incarner(this.joueur, 'Rémi');
    }

    tirer(l) { return l[Math.floor(this.rng() * l.length)]; }

    creer(type, x, z) {
        const i = this.agents.length;
        if (i >= this.capacite) return null;
        const casque = this.rng() < 0.28;
        const ag = {
            i, type, x, z, yaw: this.rng() * Math.PI * 2, vx: 0, vz: 0,
            phase: this.rng() * 6.28, marche: 0, poing: 0, alea: this.rng(), alea2: this.rng(),
            taille: 0.93 + this.rng() * 0.13,
            maison: { x, z }, cible: { x, z }, attente: this.rng() * 4, bloque: 0
        };
        this.agents.push(ag);
        const c = new THREE.Color();
        const mettre = (attr, hex) => { c.set(hex); attr.setXYZ(i, c.r, c.g, c.b); };
        mettre(this.a.iBas, this.tirer(PANTALONS));
        mettre(this.a.iPeau, this.tirer(PEAUX));
        mettre(this.a.iPoil, this.tirer(CHEVEUX));
        this.a.iPlus.setXY(i, 0, casque ? 1 : 0);
        this.habiller(ag, type);
        this.geo.instanceCount = this.geoOmbres.instanceCount = this.agents.length;
        for (const k of ['iBas', 'iPeau', 'iPoil', 'iPlus']) this.a[k].needsUpdate = true;
        return ag;
    }

    habiller(ag, type) {
        ag.rouge = type === 'joueur' || type === 'suiveur';
        const c = new THREE.Color();
        if (type === 'joueur') { c.set('#ff1626'); ag.taille = 1.06; this.a.iPlus.setY(ag.i, 0); }
        else if (type === 'camarade') { c.set('#ff7a1a'); ag.taille = 1.06; this.a.iPlus.setY(ag.i, 0); }
        else if (type === 'chef') { c.set('#1b2a4a'); ag.taille = 1.12; this.a.iPlus.setY(ag.i, 0); }
        else if (type === 'suiveur') {
            const sombre = ag.alea < 0.16;
            c.set(sombre ? this.tirer(SOMBRES) : this.tirer(ROUGES));
        } else { c.set(this.tirer(GRIS)); }
        ag.veste = c;
        this.a.iVeste.setXYZ(ag.i, c.r, c.g, c.b);
        this.a.iVeste.needsUpdate = this.a.iPlus.needsUpdate = true;
        this.vetir(ag, type === 'joueur' || type === 'camarade' || type === 'suiveur');
    }

    // Le chasuble CGT
    vetir(ag, oui) {
        ag.chasuble = oui;
        const dessous = oui && ag.type !== 'joueur' && ag.type !== 'camarade';
        const c = dessous ? DESSOUS[ag.i % DESSOUS.length] : ag.veste;
        if (Math.abs(this.a.iVeste.getX(ag.i) - c.r) + Math.abs(this.a.iVeste.getZ(ag.i) - c.b) > 1e-4) {
            this.a.iVeste.setXYZ(ag.i, c.r, c.g, c.b);
            this.a.iVeste.needsUpdate = true;
        }
        if (this.a.iPlus.getX(ag.i) === (oui ? 1 : 0)) return;
        this.a.iPlus.setX(ag.i, oui ? 1 : 0);
        this.a.iPlus.needsUpdate = true;
    }

    // Dans le cortège, seul·es les syndiqué·es le portent : les collègues qui ont leur carte,
    // puis « anonymes » personnes parmi les autres
    chasubler(cartes, anonymes) {
        for (const ag of this.suiveurs) this.vetir(ag, ag.id ? cartes.has(ag.id) : anonymes-- > 0);
    }

    // Donne à un agent un personnage détaillé, s’ils sont chargés ; sinon il garde sa silhouette
    incarner(ag, prenom, options = {}) {
        if (!ag) return;
        ag.prenom = prenom;
        ag.role = options.chef ? 'chef' : 'personne';
        const modele = choisirModele(prenom, { bureau: this.bureau, ...options });
        if (ag.figure && modele !== ag.modele) { this.figures.retirer(ag.figure); ag.figure = null; }
        ag.modele = modele;
        this.detailles.add(ag);
    }

    // Les modèles arrivent après le début de la partie ; on peut aussi les couper pour soulager l’appareil
    detailler(oui) {
        this.voulu = oui;
        if (oui && !this.chargement) {
            this.chargement = new Figures(this.scene).charger()
                .then((f) => { this.figures = f; })
                .catch((e) => console.warn('Personnages détaillés indisponibles :', e.message));
        }
        if (!oui) {
            for (const ag of this.detailles) {
                if (ag.figure) this.figures.retirer(ag.figure);
                ag.figure = null;
            }
        }
    }

    // Salarié·es et passants qui ne sont pas (encore) mobilisé·es
    peupler(nombre, zone) {
        let poses = 0;
        for (let essai = 0; essai < nombre * 6 && poses < nombre; essai++) {
            const p = { x: zone.x0 + this.rng() * (zone.x1 - zone.x0), z: zone.z0 + this.rng() * (zone.z1 - zone.z0) };
            if (this.repousser({ ...p }, 0.6)) continue;
            const ag = this.creer('gris', p.x, p.z);
            if (!ag) return;
            ag.rayon = zone.rayon || 5;
            poses++;
        }
    }

    ajouterNomme(id) {
        const [x, z] = POSTES[id];
        const ag = this.creer('nomme', x, z);
        ag.id = id;
        ag.yawPoste = ORIENTATIONS[id];
        ag.yaw = ag.yawPoste ?? 0;
        this.nommes.set(id, ag);
        this.incarner(ag, PERSONNES.find((p) => p.id === id).nom);
        return ag;
    }

    // Salarié·es anonymes qui travaillent à leur poste
    poster(x, z, yaw) {
        const ag = this.creer('gris', x, z);
        if (!ag) return;
        ag.poste = true;
        ag.yawPoste = ag.yaw = yaw;
    }

    rallier(id) {
        const ag = this.nommes.get(id);
        if (!ag || ag.type === 'suiveur') return;
        ag.type = 'suiveur';
        ag.appele = true;
        ag.poingJusqua = this.temps.value + 2.5;
        this.habiller(ag, 'suiveur');
        this.suiveurs.unshift(ag);
    }

    // Parmi les collègues qu’on connaît, seul·es « ids » suivent. Les autres sont à leur poste,
    // en rouge quand elles et ils ont leur carte
    escorter(ids, cartes) {
        for (const [id, ag] of this.nommes) {
            if (ids.has(id)) { this.rallier(id); continue; }
            const carte = cartes.has(id);
            if (ag.type === 'suiveur') {
                this.suiveurs.splice(this.suiveurs.indexOf(ag), 1);
                ag.type = 'nomme';
                ag.appele = false;
                ag.bloc = null;
            } else if (ag.carte === carte) continue;
            ag.carte = carte;
            this.habiller(ag, carte ? 'suiveur' : 'nomme');
        }
    }

    // Les syndiqué·es arrivent de leurs services, puis y retournent
    venir(voulu, services) {
        let manque = voulu - this.suiveurs.length;
        const j = this.joueur;
        while (manque > 0) {
            const s = services[this.venus++ % services.length];
            const p = { x: s.x + (this.rng() - 0.5) * 6, z: s.z + (this.rng() - 0.5) * 6 };
            this.repousser(p, 0.5);
            let ag = this.agents.find((a) => a.type === 'gris' && a.libre);
            if (!ag) ag = this.creer('gris', p.x, p.z);
            else if (Math.hypot(ag.x - j.x, ag.z - j.z) > 30) { ag.x = p.x; ag.z = p.z; }
            if (!ag) break;
            this.convertir(ag);
            ag.appele = true;
            manque--;
        }
        if (manque < 0) this.renvoyer(-manque, services);
    }

    // Celles et ceux qui n’ont pas de prénom quittent le cortège
    renvoyer(nombre, services = null) {
        for (let k = this.suiveurs.length - 1; k >= 0 && nombre > 0; k--) {
            const ag = this.suiveurs[k];
            if (ag.id) continue;
            this.suiveurs.splice(k, 1);
            ag.type = 'gris';
            ag.libre = true;
            ag.appele = false;
            ag.bloc = null;
            const s = services ? services[this.venus++ % services.length] : ag;
            ag.maison = { x: s.x + (this.rng() - 0.5) * 10, z: s.z + (this.rng() - 0.5) * 10 };
            ag.rayon = 4;
            ag.cible = { ...ag.maison };
            this.habiller(ag, 'gris');
            nombre--;
        }
    }

    // Ajuste le nombre de manifestant·es visibles à la jauge « mobilisés »
    accorder(voulu, origine = null) {
        let manque = voulu - this.suiveurs.length;
        if (manque > 0) {
            const j = this.joueur;
            const gris = this.agents
                .filter((a) => a.type === 'gris' && Math.hypot(a.x - j.x, a.z - j.z) < 45)
                .sort((a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z));
            for (const ag of gris) {
                if (manque <= 0) break;
                if (origine) break;
                this.convertir(ag);
                manque--;
            }
            // Les autres accourent depuis les rues voisines
            while (manque > 0) {
                const o = origine || this.pointTrace(10 + this.rng() * 14);
                const p = { x: o.x + (this.rng() - 0.5) * (o.rayon || 8), z: o.z + (this.rng() - 0.5) * (o.rayon || 8) };
                this.repousser(p, 0.5);
                const ag = this.creer('gris', p.x, p.z) || this.agents.find((a) => a.type === 'gris');
                if (!ag) break;
                this.convertir(ag);
                manque--;
            }
        } else if (manque < 0) this.renvoyer(-manque);
    }

    // Un chef s’en prend à quelqu’un : il est là, près du poste
    montrerChef(x, z) {
        if (!this.chef) {
            this.chef = this.creer('chef', x + 1.3, z);
            if (!this.chef) return;
            this.incarner(this.chef, 'chef', { chef: 1 });
        }
        Object.assign(this.chef, { x: x + 1.3, z, yaw: -Math.PI / 2 });
    }

    // Quelqu’un dont la position arrive d’un autre appareil : « but » dit où il est
    ajouterPilote(type, x, z) {
        const ag = this.creer(type, x, z);
        if (ag) ag.but = { x, z, yaw: 0 };
        return ag;
    }

    // Un chef qui fait sa ronde, d’un point à l’autre
    ajouterRonde(points) {
        const ag = this.creer('chef', points[0][0], points[0][1]);
        if (!ag) return null;
        this.incarner(ag, `chef ${++this.chefs}`, { chef: this.chefs % 2 ? 1 : 2 });
        ag.ronde = points;
        ag.etape = 1;
        return ag;
    }

    // Les syndiqué·es accourent et l’entourent
    faireBloc(x, z, nombre, victime) {
        const moi = this.nommes.get(victime);
        if (moi?.type === 'suiveur') moi.bloc = { x: x - 0.4, z, rang: -1 };
        this.suiveurs.filter((a) => a !== moi).slice(0, nombre).forEach((a, k) => { a.bloc = { x: x + 1.3, z, rang: k }; });
    }

    finBloc() {
        for (const a of this.agents) a.bloc = null;
        if (this.chef) Object.assign(this.chef, { x: 0, z: 600 });
    }

    // Les soutiens extérieurs : en rangs devant le portail, tournés vers l’usine
    placeDevant(k) {
        const parRang = 26;
        const col = k % parRang, rang = Math.floor(k / parRang);
        return { x: (col - (parRang - 1) / 2) * 1.2 + (rang % 2 ? 0.5 : 0), z: 17 - rang * 1.15 };
    }

    devant(voulu) {
        let manque = voulu - this.soutiens.length;
        const j = this.joueur;
        while (manque > 0) {
            const place = this.placeDevant(this.soutiens.length);
            // Ceux qui étaient repartis reviennent ; sinon de nouveaux arrivent
            const libre = this.agents.find((a) => a.type === 'gris' && a.libre && Math.hypot(a.x - j.x, a.z - j.z) > 30);
            const ag = libre || this.creer('gris', place.x, place.z);
            if (!ag) break;
            if (Math.hypot(place.x - j.x, place.z - j.z) > 30 || !libre) { ag.x = place.x; ag.z = place.z; ag.yaw = 0; }
            ag.type = 'soutien';
            ag.libre = ag.poste = false;
            ag.maison = place;
            this.habiller(ag, 'suiveur');
            this.vetir(ag, false);
            this.soutiens.push(ag);
            manque--;
        }
        while (manque < 0) {
            const ag = this.soutiens.pop();
            ag.type = 'gris';
            ag.libre = true;
            ag.rayon = 4;
            ag.cible = { ...ag.maison };
            this.habiller(ag, 'gris');
            manque++;
        }
    }

    // La manifestation part : ceux qui attendaient devant l’usine prennent le cortège
    rejoindre() {
        for (const ag of this.soutiens.splice(0)) this.convertir(ag);
    }

    convertir(ag) {
        ag.type = 'suiveur';
        ag.libre = false;
        ag.poste = false;
        ag.poingJusqua = this.temps.value + 1.5 + this.rng() * 2;
        this.habiller(ag, 'suiveur');
        this.suiveurs.push(ag);
    }

    slogan(duree = 4) { this.sloganJusqua = this.temps.value + duree; }
    rassembler(x, z) { this.mode = 'rassemblement'; this.centre = { x, z }; }
    defiler() { this.mode = 'cortege'; }

    // Point situé à « distance » mètres derrière le joueur, le long de son chemin
    pointTrace(distance) {
        const tete = this.meneur || this.joueur;
        let px = tete.x, pz = tete.z, reste = distance;
        let dx = 0, dz = -1;
        for (let k = this.trace.length - 1; k >= 0; k--) {
            const q = this.trace[k];
            const d = Math.hypot(px - q.x, pz - q.z);
            if (d > 1e-4) { dx = (px - q.x) / d; dz = (pz - q.z) / d; }
            if (reste <= d) return { x: px - dx * reste, z: pz - dz * reste, dx, dz };
            reste -= d; px = q.x; pz = q.z;
        }
        return { x: px - dx * reste, z: pz - dz * reste, dx, dz };
    }

    colonnes() {
        const n = this.suiveurs.length;
        return n < 8 ? 2 : n < 30 ? 3 : n < 80 ? 5 : n < 220 ? 7 : n < 420 ? 10 : 13;
    }

    avancer(dt, vitesseJoueur) {
        const t = this.temps.value;
        const j = this.joueur;
        const tete = this.meneur || j;
        const dernier = this.trace[this.trace.length - 1];
        if (!dernier || Math.hypot(tete.x - dernier.x, tete.z - dernier.z) > 0.6) {
            this.trace.push({ x: tete.x, z: tete.z });
            if (this.trace.length > 260) this.trace.shift();
        }

        // Grille de voisinage pour que les corps s'évitent
        this.grille.clear();
        for (const a of this.agents) {
            const k = Math.floor(a.x) * 4096 + Math.floor(a.z);
            let l = this.grille.get(k);
            if (!l) this.grille.set(k, l = []);
            l.push(a);
        }

        const cols = this.colonnes();
        const rang = new Map();
        this.suiveurs.forEach((a, k) => rang.set(a, k));
        const vmax = Math.max(5, vitesseJoueur * 1.3);
        const slogan = t < this.sloganJusqua;

        for (const a of this.agents) {
            let vx = 0, vz = 0, poingVoulu = 0;
            if (a.but) {
                const dx = a.but.x - a.x, dz = a.but.z - a.z, d = Math.hypot(dx, dz);
                // Trop loin (retour de coupure) : on y est directement
                if (d > 12) { a.x = a.but.x; a.z = a.but.z; }
                else if (d > 0.05) { const v = Math.min(14, d * 8); vx = dx / d * v; vz = dz / d * v; }
            } else if (a.type === 'suiveur') {
                const k = rang.get(a);
                let cx, cz;
                if (a.bloc) {
                    // En arc de cercle, serré, autour du chef
                    if (a.bloc.rang < 0) { cx = a.bloc.x; cz = a.bloc.z; }
                    else {
                        let anneau = 0, reste = a.bloc.rang, places = 11;
                        while (reste >= places) { reste -= places; anneau++; places = 11 + anneau * 6; }
                        const r = 2.4 + anneau * 1.1;
                        const ang = ((reste + 0.5) / places) * Math.PI * 1.75 - Math.PI * 1.375;
                        cx = a.bloc.x + Math.sin(ang) * r;
                        cz = a.bloc.z + Math.cos(ang) * r;
                    }
                } else if (this.mode === 'rassemblement') {
                    // Demi-cercles serrés face à la tribune
                    let anneau = 0, reste = k, places = 10;
                    while (reste >= places) { reste -= places; anneau++; places = 10 + anneau * 7; }
                    const r = 3.2 + anneau * 1.15;
                    const ang = ((reste + 0.5) / places) * Math.PI * 1.7 - Math.PI * 0.85 + (a.alea - 0.5) * 0.1;
                    cx = this.centre.x + Math.sin(ang) * r;
                    cz = this.centre.z + Math.cos(ang) * r;
                } else {
                    const ligne = Math.floor(k / cols), col = k % cols;
                    const p = this.pointTrace(2.3 + ligne * 1.12 + (a.alea - 0.5) * 0.45);
                    const lat = (col - (cols - 1) / 2) * 0.98 + (a.alea2 - 0.5) * 0.4;
                    cx = p.x - p.dz * lat;
                    cz = p.z + p.dx * lat;
                }
                const dx = cx - a.x, dz = cz - a.z, d = Math.hypot(dx, dz);
                if (d > 0.3) {
                    // Appelé·es d’un autre service : on presse le pas
                    const v = Math.min(a.bloc || a.appele ? Math.max(vmax, 9) : vmax, d * 2.4);
                    vx = dx / d * v; vz = dz / d * v;
                }
                if (d < 3) a.appele = false;
                a.bloque = d > 12 ? a.bloque + dt : 0;
                if (a.bloque > (a.appele ? 7 : 3)) { const p = { x: cx, z: cz }; this.repousser(p, 0.4); a.x = p.x; a.z = p.z; a.bloque = 0; }
                if (slogan && a.alea < 0.7) poingVoulu = Math.sin(t * 5.2 - (rang.get(a) / cols) * 0.45) > -0.1 ? 1 : 0.15;
                if (t < a.poingJusqua) poingVoulu = 1;
            } else if (a.type === 'gris' && !a.poste) {
                a.attente -= dt;
                if (a.attente <= 0) {
                    a.attente = 2 + this.rng() * 6;
                    a.cible = { x: a.maison.x + (this.rng() - 0.5) * 2 * (a.rayon || 4), z: a.maison.z + (this.rng() - 0.5) * 2 * (a.rayon || 4) };
                }
                const dx = a.cible.x - a.x, dz = a.cible.z - a.z, d = Math.hypot(dx, dz);
                if (d > 0.4) { vx = dx / d * 1.15; vz = dz / d * 1.15; }
                // On s'écarte au passage du cortège
                const ex = a.x - j.x, ez = a.z - j.z, e = Math.hypot(ex, ez);
                if (e < 2.2 && e > 0.01) { vx += ex / e * (2.2 - e) * 2.2; vz += ez / e * (2.2 - e) * 2.2; }
            } else if (a.type === 'gris') {
                // On revient à son poste si le passage d’un cortège en a écarté
                const dx = a.maison.x - a.x, dz = a.maison.z - a.z, d = Math.hypot(dx, dz);
                if (d > 0.25) { vx = dx / d * Math.min(1.1, d * 2); vz = dz / d * Math.min(1.1, d * 2); }
                const ex = a.x - j.x, ez = a.z - j.z, e = Math.hypot(ex, ez);
                if (e < 1.2 && e > 0.01) { vx += ex / e * (1.2 - e) * 2.2; vz += ez / e * (1.2 - e) * 2.2; }
            } else if (a.ronde) {
                const [cx, cz] = a.ronde[a.etape];
                const dx = cx - a.x, dz = cz - a.z, d = Math.hypot(dx, dz);
                if (d < 0.8) a.etape = (a.etape + 1) % a.ronde.length;
                else { vx = dx / d * 1.5; vz = dz / d * 1.5; }
            } else if (a.type === 'nomme') {
                if (t < a.poingJusqua) poingVoulu = 1;
                // Au rendez-vous à l’écart, ou de retour à son poste
                const [bx, bz] = a.aller || POSTES[a.id];
                const dx = bx - a.x, dz = bz - a.z, d = Math.hypot(dx, dz);
                a.enRoute = d > 0.5;
                if (a.enRoute) {
                    vx = dx / d * 3.2; vz = dz / d * 3.2;
                    // Bloqué·e par une machine : on finit le trajet d’un coup
                    a.route = (a.route || 0) + dt;
                    if (a.route > 14) { a.x = bx; a.z = bz; }
                } else a.route = 0;
                const ex = j.x - a.x, ez = j.z - a.z;
                // On lève la tête quand Rémi approche, sinon on reste à son travail
                a.occupe = Math.hypot(ex, ez) >= 6;
                a.yawVoulu = a.occupe ? a.yawPoste ?? a.yaw : Math.atan2(ex, ez);
            } else if (a.type === 'soutien') {
                const dx = a.maison.x - a.x, dz = a.maison.z - a.z, d = Math.hypot(dx, dz);
                if (d > 0.3) { const v = Math.min(3, d * 1.5); vx = dx / d * v; vz = dz / d * v; }
                if (slogan && a.alea < 0.7) poingVoulu = Math.sin(t * 5.2 - a.maison.z * 0.6) > -0.1 ? 1 : 0.15;
                // Rémi passe : on lui fait de la place
                const ex = a.x - j.x, ez = a.z - j.z, e = Math.hypot(ex, ez);
                if (e < 2 && e > 0.01) { vx += ex / e * (2 - e) * 2.5; vz += ez / e * (2 - e) * 2.5; }
            } else {
                if (slogan) poingVoulu = 1;
                if (t < a.poingJusqua) poingVoulu = 1;
            }

            // Séparation
            if (a.type === 'suiveur' || a.type === 'gris' || a.type === 'soutien') {
                const gx = Math.floor(a.x), gz = Math.floor(a.z);
                for (let i = -1; i <= 1; i++) {
                    for (let k = -1; k <= 1; k++) {
                        const l = this.grille.get((gx + i) * 4096 + gz + k);
                        if (!l) continue;
                        for (const b of l) {
                            if (b === a) continue;
                            const dx = a.x - b.x, dz = a.z - b.z, d2 = dx * dx + dz * dz;
                            if (d2 < 0.49 && d2 > 1e-6) {
                                const d = Math.sqrt(d2), f = (0.7 - d) * (b.type === 'joueur' || b.type === 'camarade' ? 9 : 4.5) / d;
                                vx += dx * f; vz += dz * f;
                            }
                        }
                    }
                }
            }

            if (a.type !== 'joueur') {
                const liss = a.but ? 1 : Math.min(1, dt * 8);
                a.vx += (vx - a.vx) * liss;
                a.vz += (vz - a.vz) * liss;
                const v = Math.hypot(a.vx, a.vz);
                if (v > 0.05 && (a.type !== 'nomme' || a.enRoute)) {
                    a.x += a.vx * dt; a.z += a.vz * dt;
                    // Chez l’autre, les murs ont déjà été comptés
                    if (!a.but) this.repousser(a, 0.33);
                }
                let yawVoulu = a.yaw;
                if (a.type === 'nomme') yawVoulu = a.enRoute && v > 0.5 ? Math.atan2(a.vx, a.vz) : (a.yawVoulu ?? a.yaw);
                else if (a.poste && v <= 0.5) yawVoulu = a.yawPoste;
                else if (v > 0.5) yawVoulu = Math.atan2(a.vx, a.vz);
                else if (a.type === 'suiveur') yawVoulu = a.bloc ? Math.atan2(a.bloc.x - a.x, a.bloc.z - a.z) : Math.atan2(tete.x - a.x, tete.z - a.z);
                else if (a.type === 'soutien') yawVoulu = 0;
                else if (a.but) yawVoulu = a.but.yaw;
                let ecart = yawVoulu - a.yaw;
                ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart));
                a.yaw += ecart * Math.min(1, dt * 7);
                const m = Math.min(1, v / 2.4);
                a.marche += (m - a.marche) * Math.min(1, dt * 9);
                a.phase += dt * (2.5 + v * 2.1) * (a.marche > 0.05 ? 1 : 0);
            }
            a.poing += (poingVoulu - a.poing) * Math.min(1, dt * 7);
            const auPoste = !this.arret && a.marche < 0.1 && poingVoulu === 0
                && ((a.type === 'gris' && a.poste) || (a.type === 'nomme' && a.occupe && a.yawPoste !== undefined));
            a.travail = (a.travail || 0) + ((auPoste ? 1 : 0) - (a.travail || 0)) * Math.min(1, dt * 4);
            if (a.travail > 0.05) a.phase += dt * (2.6 + a.alea * 1.8);
            this.a.iPos.setXYZW(a.i, a.x, a.type === 'joueur' ? 0.01 : 0, a.z, a.yaw);
            // Un personnage détaillé remplace la silhouette, qui est réduite à rien
            if (a.modele && this.voulu && this.figures) {
                a.figure ||= this.figures.creer(a.modele);
                this.figures.animer(a.figure, a, dt);
            }
            this.a.iAnim.setXYZW(a.i, a.phase, a.marche, a.poing > 0.05 ? a.poing : -a.travail, a.figure ? 0 : a.taille);
        }
        this.a.iPos.needsUpdate = this.a.iAnim.needsUpdate = true;

        // Drapeaux : un porteur sur sept, plus les drapeaux plantés
        this.drapeaux.debut();
        for (const f of this.drapeauxFixes) this.drapeaux.poser(f.x, f.y, f.z, f.yaw, f.phase, f.variante);
        let porteurs = 0;
        for (let k = 1; k < this.suiveurs.length && porteurs < 110; k += k < 14 ? 3 : 6) {
            const a = this.suiveurs[k];
            const c = Math.cos(a.yaw), s = Math.sin(a.yaw);
            const oscille = Math.sin(t * 2 + a.alea * 6) * 0.12;
            // Tous les drapeaux flottent dans le sens du vent, face à la caméra
            this.drapeaux.poser(a.x + c * 0.3 + s * 0.12, -0.1 + a.alea2 * 0.45 + Math.abs(Math.sin(a.phase)) * 0.06 * a.marche, a.z - s * 0.3 + c * 0.12,
                0.25 + oscille, a.alea, a.alea2 < 0.65 ? 1 : 0);
            porteurs++;
        }
        // Devant l’usine aussi, des drapeaux
        for (let k = 3, n = 0; k < this.soutiens.length && n < 28; k += 9, n++) {
            const a = this.soutiens[k];
            this.drapeaux.poser(a.x + 0.3, -0.1 + a.alea2 * 0.45, a.z + 0.1, 0.25 + Math.sin(t * 2 + a.alea * 6) * 0.12, a.alea, a.alea2 < 0.65 ? 1 : 0);
        }
        this.drapeaux.fin();
    }
}
