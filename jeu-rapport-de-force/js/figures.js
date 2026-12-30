// Les personnages détaillés : Rémi, les collègues qui ont un nom et les chefs.
// La foule reste faite par le code (foule.js). Modèles libres de Quaternius (CC0), voir modeles/LICENCE.txt.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { textureChasuble, coudreChasuble } from './chasuble.js';

const NOMS = ['M_Worker', 'M_Hoodie', 'M_Casual2', 'M_Suit', 'F_Worker', 'F_Casual', 'F_Formal', 'F_Suit'];
const HAUTEUR = 1.82;

// Les personnages sont inventés : leur allure est celle que le texte du jeu leur donne
const FEMMES = new Set(['Samira', 'Élodie', 'Nadia', 'Inès', 'Fatou', 'Aurélie', 'Julie', 'Claire', 'Leïla', 'Sandrine', 'Yvette',
    'Karine', 'Sonia', 'Nathalie', 'Hélène', 'Rachida', 'Josiane', 'Martine', 'Amina', 'Laura', 'Christelle', 'Véronique',
    'Manon', 'Farida', 'Aline']);
const ROUGE = '#d5101d';
const NEUTRES = ['#6f7a8c', '#8b8f97', '#5c6b62', '#7d7468', '#62708a'];

const somme = (texte) => [...texte].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7);

// Quel modèle pour quelle personne. « bureau » : à l’intérieur d’un local, sans casque de chantier
export function choisirModele(prenom, { chef = 0, bureau = false } = {}) {
    if (chef) return chef === 2 ? 'F_Suit' : 'M_Suit';
    if (prenom === 'Rémi') return bureau ? 'M_Hoodie' : 'M_Worker';
    const femme = FEMMES.has(prenom);
    const tenues = femme ? (bureau ? ['F_Casual', 'F_Formal'] : ['F_Worker', 'F_Casual', 'F_Formal'])
        : (bureau ? ['M_Hoodie', 'M_Casual2'] : ['M_Worker', 'M_Hoodie', 'M_Casual2']);
    return tenues[somme(prenom) % tenues.length];
}

// Le corps tel qu’il se tient debout, sans les bras ni la tête : on le sonde pour y ajuster le chasuble.
// Tout est rendu en mètres du jeu, les pieds à zéro.
function mesurer(scene, sol, echelle) {
    const enMetres = (v) => { v.y -= sol; return v.multiplyScalar(echelle); };
    const os = (nom) => enMetres(scene.getObjectByName(nom).getWorldPosition(new THREE.Vector3()));
    const triangles = [];
    let largeur = 0;
    const buste = os('Chest').y;
    scene.traverse((o) => {
        if (!o.isSkinnedMesh) return;
        const { position, skinIndex, skinWeight } = o.geometry.attributes;
        const ecartes = o.skeleton.bones.map((b) => /UpperArm|LowerArm|Wrist|Index|Middle|Ring|Pinky|Thumb|Neck|Head/.test(b.name));
        const points = [], dehors = [];
        for (let i = 0; i < position.count; i++) {
            let poids = 0;
            for (let k = 0; k < 4; k++) if (ecartes[skinIndex.getComponent(i, k)]) poids += skinWeight.getComponent(i, k);
            const v = enMetres(o.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(o.matrixWorld));
            points.push(v);
            dehors.push(poids > 0.5);
            if (poids <= 0.3 && Math.abs(v.y - buste) < 0.08) largeur = Math.max(largeur, Math.abs(v.x));
        }
        const index = o.geometry.index;
        for (let i = 0; i < index.count; i += 3) {
            const t = [0, 1, 2].map((k) => index.getX(i + k));
            if (t.some((k) => dehors[k]) || !t.some((k) => points[k].y > 0.85 && points[k].y < 1.75)) continue;
            triangles.push(t.map((k) => points[k]));
        }
    });
    const rayon = new THREE.Ray(), touche = new THREE.Vector3();
    // Le point le plus avancé vers l’origine du rayon, ou rien s’il passe à côté
    const sonder = (origine, sens) => {
        rayon.set(origine, sens);
        let pres = Infinity, point = null;
        for (const [a, b, c] of triangles) {
            if (!rayon.intersectTriangle(a, b, c, false, touche)) continue;
            const d = touche.distanceTo(origine);
            if (d < pres) { pres = d; point = touche.clone(); }
        }
        return point;
    };
    return { os, sonder, largeur };
}

function tailler(scene, sol, echelle) {
    const { os, sonder, largeur } = mesurer(scene, sol, echelle);
    const cou = os('Neck').y, bassin = os('Hips').y;
    const vers = (x, y, z) => new THREE.Vector3(x, y, z);
    // Le tissu est tendu : chaque pan suit le milieu du corps et reste presque plat jusqu’aux bords,
    // sans rentrer dans les creux ni s’évaser sur les hanches
    const profondeur = (sens) => {
        const sonde = (x, y) => sonder(vers(x, y, 3 * sens), vers(0, 0, -sens))?.z * sens || 0;
        const milieux = new Map();
        const milieu = (y) => {
            if (!milieux.has(y)) milieux.set(y, Math.max(0.07, ...[-0.05, 0, 0.05].flatMap((x) => [sonde(x, y), sonde(x, y - 0.035)])));
            return milieux.get(y);
        };
        return (x, y) => THREE.MathUtils.clamp(sonde(x, y), milieu(y) - 0.025, milieu(y) + 0.008) * sens;
    };
    return coudreChasuble({
        devant: profondeur(1), dos: profondeur(-1),
        dessus: (x, z) => sonder(vers(x, 3, z), vers(0, -1, 0))?.y ?? cou - 0.1,
        demi: THREE.MathUtils.clamp(largeur, 0.15, 0.19), cou: 0.085,
        bas: bassin + 0.03, creux: cou - 0.11, nuque: cou - 0.01
    });
}

export class Figures {
    constructor(scene) {
        this.scene = scene;
        this.modeles = new Map();
        this.variantes = new Map();
        this.liste = new Set();
        this.matiere = new THREE.MeshLambertMaterial({ vertexColors: true });
        // Le même léger éclairage propre que la foule, pour rester lisible la nuit
        this.matiere.onBeforeCompile = (s) => {
            s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.09;');
        };
        this.matiere.customProgramCacheKey = () => 'figure';
        this.toile = new THREE.MeshLambertMaterial({ map: textureChasuble(), side: THREE.DoubleSide, emissiveMap: textureChasuble(), emissive: 0x222222 });
    }

    async charger() {
        const chargeur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
        await Promise.all(NOMS.map(async (nom) => {
            const g = await chargeur.loadAsync(new URL(`../modeles/${nom}.glb`, import.meta.url).href);
            // La hauteur se mesure debout, à l’arrêt
            const mixeur = new THREE.AnimationMixer(g.scene);
            mixeur.clipAction(g.animations.find((a) => a.name === 'Idle')).play();
            mixeur.update(0);
            g.scene.updateMatrixWorld(true);
            const boite = new THREE.Box3().setFromObject(g.scene, true);
            const echelle = HAUTEUR / (boite.max.y - boite.min.y);
            const chasuble = tailler(g.scene, boite.min.y, echelle);
            mixeur.stopAllAction();
            this.modeles.set(nom, { scene: g.scene, animations: g.animations, echelle, sol: boite.min.y, chasuble });
        }));
        return this;
    }

    // La même géométrie, avec le haut d’une autre couleur
    geometrie(nom, base, teinte) {
        const cle = `${nom}|${teinte}`;
        let g = this.variantes.get(cle);
        if (g) return g;
        const couleurs = base.attributes.color, haut = base.attributes._haut, c = new THREE.Color(teinte);
        const t = new Float32Array(couleurs.count * 3);
        for (let i = 0; i < couleurs.count; i++) {
            const peint = teinte && haut.getX(i) > 0.5;
            t[i * 3] = peint ? c.r : couleurs.getX(i);
            t[i * 3 + 1] = peint ? c.g : couleurs.getY(i);
            t[i * 3 + 2] = peint ? c.b : couleurs.getZ(i);
        }
        g = new THREE.BufferGeometry();
        g.index = base.index;
        for (const [k, v] of Object.entries(base.attributes)) g.setAttribute(k, v);
        g.setAttribute('color', new THREE.BufferAttribute(t, 3));
        this.variantes.set(cle, g);
        return g;
    }

    creer(nom) {
        const m = this.modeles.get(nom);
        const objet = clone(m.scene);
        let peau = null;
        objet.traverse((o) => { if (o.isSkinnedMesh) peau = o; });
        const base = peau.geometry;
        peau.material = this.matiere;
        peau.castShadow = true;
        const racine = new THREE.Group();
        racine.add(objet);
        objet.scale.multiplyScalar(m.echelle);
        objet.position.y = -m.sol * m.echelle;
        const mixeur = new THREE.AnimationMixer(objet);
        const actions = Object.fromEntries(m.animations.map((a) => [a.name, mixeur.clipAction(a)]));
        // Le chasuble se pose debout, puis suit le buste
        const chasuble = new THREE.Mesh(m.chasuble, this.toile);
        chasuble.castShadow = true;
        mixeur.clipAction(m.animations.find((a) => a.name === 'Idle')).play();
        mixeur.update(0);
        racine.add(chasuble);
        racine.updateMatrixWorld(true);
        objet.getObjectByName('Chest').attach(chasuble);
        // Une marge autour du corps, pour qu’un bras levé ne fasse pas disparaître le personnage
        peau.computeBoundingSphere();
        peau.boundingSphere.radius *= 1.6;
        mixeur.stopAllAction();
        const figure = { nom, racine, peau, base, chasuble, mixeur, actions, geste: null, teinte: null, x: 0, z: 0, vitesse: 0 };
        this.scene.add(racine);
        this.liste.add(figure);
        return figure;
    }

    retirer(figure) {
        this.scene.remove(figure.racine);
        this.liste.delete(figure);
    }

    // Une image : la place, la couleur du haut et le geste de l’agent de la foule
    animer(figure, ag, dt) {
        // Sous le chasuble, on garde ses habits ; Rémi et les camarades invité·es restent repérables
        const teinte = ag.role === 'chef' ? '' : ag.type === 'camarade' ? '#ff7a1a'
            : ag.type === 'joueur' || (ag.rouge && !ag.chasuble) ? ROUGE : NEUTRES[somme(ag.prenom) % NEUTRES.length];
        figure.chasuble.visible = !!ag.chasuble;
        if (teinte !== figure.teinte) {
            figure.teinte = teinte;
            figure.peau.geometry = this.geometrie(figure.nom, figure.base, teinte);
        }
        const v = figure.geste ? Math.min(20, Math.hypot(ag.x - figure.x, ag.z - figure.z) / Math.max(dt, 1e-3)) : 0;
        figure.vitesse += (v - figure.vitesse) * Math.min(1, dt * 10);
        figure.x = ag.x; figure.z = ag.z;
        figure.racine.position.set(ag.x, 0, ag.z);
        figure.racine.rotation.y = ag.yaw;
        figure.racine.scale.setScalar(ag.taille);
        figure.racine.visible = ag.z < 500;
        if (!figure.racine.visible) return;
        const geste = figure.vitesse > 3.6 ? 'Run' : figure.vitesse > 0.35 ? 'Walk' : ag.poing > 0.5 ? 'Wave' : ag.travail > 0.5 ? 'Interact' : 'Idle';
        if (geste !== figure.geste) {
            const avant = figure.actions[figure.geste], apres = figure.actions[geste];
            apres.reset().play();
            // Chacun à son rythme, pour que personne ne bouge en même temps
            if (!avant) apres.time = ag.alea * apres.getClip().duration;
            else avant.crossFadeTo(apres, 0.2, false);
            figure.geste = geste;
        }
        figure.actions.Walk.timeScale = THREE.MathUtils.clamp(figure.vitesse / 1.6, 0.7, 2);
        figure.actions.Run.timeScale = THREE.MathUtils.clamp(figure.vitesse / 4.5, 0.8, 1.7);
        figure.mixeur.update(dt);
    }
}
