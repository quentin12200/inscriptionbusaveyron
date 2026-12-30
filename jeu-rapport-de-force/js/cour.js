// La cour de l’usine : marquages, magasin, abri de pause, barrière, caméras, pigeons.
// Elle reste dehors : la pluie et les reflets y ont toute leur place.

import * as THREE from 'three';
import { Lot, panneau } from './monde.js';
import { JAUNE, ACIER, SOMBRE, INOX, chantier, peindreSol, coupable } from './batir.js';

const ZONE = { x0: -42, x1: 24, z0: 20, z1: 66 };

export function construireCour(scene, monde, rng, coupe, { modeste = false } = {}) {
    const lieu = chantier(scene, monde, rng, coupe);
    const { decor, lueurs, haut, hautLueurs, animes, solide, entre, ecriteau } = lieu;

    // ----- Peinture au sol, par-dessus le béton -----
    const toile = peindreSol(ZONE, 1024, 714, ({ g, aplat, trait, mot, hachures }) => {
        const vert = 'rgba(52,120,92,0.75)', blanc = '#e8e6dc';
        // Cheminements piétons : atelier → local et portail
        aplat(-27.5, -24.5, 30, 66, vert);
        aplat(-30.5, -24.5, 30, 33, vert);
        aplat(-24.5, -1.5, 33, 36, vert);
        aplat(-1.5, 1.5, 23.5, 36, vert);
        for (const pts of [[[-27.5, 66], [-27.5, 33]], [[-24.5, 66], [-24.5, 36], [-1.5, 36], [-1.5, 23.5]], [[-24.5, 33], [-1.5, 33]], [[1.5, 23.5], [1.5, 36]]]) trait(pts, blanc, 3);
        // Passage devant le portail
        for (let x = -7.5; x < 8; x += 1.7) aplat(x, x + 0.85, 25.2, 28.4, 'rgba(232,230,220,0.85)');
        mot('STOP', 4.8, 31, 2.2);
        trait([[2, 29.4], [7.6, 29.4]], blanc, 9);
        // Stationnement
        for (let x = -40; x <= -10; x += 4.6) trait([[x, 20.6], [x, 27]], blanc, 4);
        mot('VISITEURS', -13, 29, 1.2);
        hachures(3.2, 12.4, 52.6, 63.4, 0.35);
        mot('MAGASIN', 7.8, 65, 1.4);
        // Usure et flaques d’huile
        for (let i = 0; i < 40; i++) {
            const x = rng() * 1024, z = rng() * 714, r = 8 + rng() * 30;
            const d = g.createRadialGradient(x, z, 0, x, z, r);
            d.addColorStop(0, 'rgba(20,18,16,0.35)'); d.addColorStop(1, 'rgba(20,18,16,0)');
            g.fillStyle = d; g.fillRect(x - r, z - r, r * 2, r * 2);
        }
    });
    const sol = new THREE.Mesh(
        new THREE.PlaneGeometry(ZONE.x1 - ZONE.x0, ZONE.z1 - ZONE.z0),
        new THREE.MeshStandardMaterial({ map: toile, transparent: true, depthWrite: false, roughness: 0.6 }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set((ZONE.x0 + ZONE.x1) / 2, 0.014, (ZONE.z0 + ZONE.z1) / 2);
    sol.receiveShadow = true;
    scene.add(sol);

    // ----- Le magasin : des caisses de 25 kg et un transpalette en panne -----
    for (const [dx, dz] of [[3.4, 53], [3.4, 63], [12, 53], [12, 63]]) { haut.boite(dx, 1.7, dz, 0.18, 3.4, 0.18, ACIER); decor.boite(dx, 0.3, dz, 0.3, 0.6, 0.3, JAUNE); solide(dx - 0.2, dx + 0.2, dz - 0.2, dz + 0.2); }
    // Un auvent à claire-voie : on doit voir ce qui se passe dessous
    for (const x of [3.4, 12]) haut.boite(x, 3.45, 58, 0.18, 0.18, 10.4, '#59616c');
    for (let z = 53; z <= 63; z += 2.5) haut.boite(7.7, 3.56, z, 9, 0.09, 0.16, '#59616c');
    hautLueurs.boite(7.7, 3.36, 58, 0.3, 0.06, 6, new THREE.Color(2.4, 2.3, 2));
    monde.sources.push({ x: 7.7, y: 3.1, z: 58, couleur: new THREE.Color('#ffe6c0'), force: 0.7 });
    for (const y of [0.15, 1.05, 1.95]) decor.boite(4.4, y, 58, 1.2, 0.09, 8, '#d9741f');
    for (const z of [54, 58, 62]) for (const dx of [-0.55, 0.55]) decor.boite(4.4 + dx, 1.2, z, 0.1, 2.4, 0.1, '#2b4c7e');
    for (const y of [0.2, 1.1, 2]) for (let z = 54.6; z < 62; z += 0.95) if (rng() < 0.8) decor.boite(4.4, y + 0.33, z, 0.9, 0.55, 0.75, ['#4f6d8f', '#8a8f98', '#6f7784'][Math.floor(rng() * 3)]);
    solide(3.7, 5.1, 53.8, 62.2);
    ecriteau('25 KG — À LA MAIN', 5.2, 2.75, 58, { fond: '#e8b820', couleur: '#141414', rot: Math.PI / 2, taille: 0.34 });
    decor.boite(8.6, 0.16, 61, 1.6, 0.12, 0.75, '#e8b21d');
    decor.boite(9.45, 0.55, 61, 0.45, 0.85, 0.7, '#e8b21d');
    decor.boite(9.55, 1.15, 61, 0.08, 0.9, 0.08, SOMBRE);
    ecriteau('EN PANNE DEPUIS MARS', 9.3, 1.85, 61, { fond: '#c5121f', taille: 0.26 });
    solide(7.8, 9.8, 60.6, 61.4);
    for (let k = 0; k < 6; k++) decor.boite(7 + (k % 2) * 0.95, 0.3 + Math.floor(k / 2) * 0.57, 54.4, 0.9, 0.55, 0.75, '#4f6d8f');
    solide(6.5, 8.5, 54, 54.8);

    // ----- Le ménage : chariot, seau et panneau « sol mouillé » -----
    decor.boite(-16.2, 0.7, 52.6, 0.7, 0.8, 1.1, '#2e86c1');
    decor.cylindre(-16.2, 1.45, 52.3, 0.03, 0.03, 1.4, INOX, 6);
    decor.boite(-16.2, 2.15, 52.3, 0.1, 0.12, 0.55, '#f4efe2');
    decor.cylindre(-15.4, 0.22, 53.4, 0.26, 0.22, 0.44, JAUNE, 12);
    for (const dz of [-0.16, 0.16]) { const g = new THREE.BoxGeometry(0.55, 0.9, 0.05); g.rotateX(dz > 0 ? -0.34 : 0.34); g.translate(-13.2, 0.44, 53.4 + dz); decor.ajouter(g, JAUNE); }
    ecriteau('SOL MOUILLÉ', -13.2, 1.15, 53.4, { fond: '#e8b820', couleur: '#141414', taille: 0.2 });
    solide(-16.6, -15.1, 52, 53.7);

    // ----- La maintenance : armoire électrique ouverte et astreinte -----
    decor.boite(-36.2, 1.2, 56, 0.6, 2.4, 1.6, '#c9cbd1');
    decor.boite(-35.55, 1.2, 57.1, 0.7, 2.3, 0.07, '#b8bcc4', 0.5);
    for (let k = 0; k < 14; k++) lueurs.boite(-35.86, 0.6 + (k % 7) * 0.24, 55.6 + Math.floor(k / 7) * 0.55, 0.03, 0.09, 0.16, k % 5 === 0 ? new THREE.Color(3, 0.3, 0.2) : new THREE.Color(0.3, 2, 0.8));
    decor.boite(-35.4, 0.4, 54.4, 0.8, 0.8, 0.55, '#c5121f');
    ecriteau('ASTREINTE', -36.2, 2.75, 56, { rot: Math.PI / 2 });
    solide(-36.6, -35.2, 54, 57.4);

    // ----- L’abri de pause près de la cantine -----
    for (const [x, z] of [[-39, 43.4], [-32, 43.4], [-39, 49], [-32, 49]]) { haut.boite(x, 1.4, z, 0.14, 2.8, 0.14, ACIER); solide(x - 0.15, x + 0.15, z - 0.15, z + 0.15); }
    for (const z of [43.4, 49]) haut.boite(-35.5, 2.82, z, 7.4, 0.14, 0.14, '#3f6f5a');
    for (let x = -39; x <= -31.9; x += 1.4) haut.boite(x, 2.92, 46.2, 0.22, 0.07, 6.2, '#3f6f5a');
    hautLueurs.boite(-35.5, 2.8, 46.2, 3, 0.05, 0.2, new THREE.Color(2.4, 2.1, 1.5));
    monde.sources.push({ x: -35.5, y: 2.6, z: 46.2, couleur: new THREE.Color('#ffd9a0'), force: 0.7 });
    for (const x of [-37.4, -33.8]) {
        decor.boite(x, 0.82, 46.2, 1.5, 0.09, 1.1, '#8f6a40');
        for (const dz of [-0.95, 0.95]) decor.boite(x, 0.46, 46.2 + dz, 1.5, 0.09, 0.35, '#8f6a40');
        decor.boite(x, 0.4, 46.2, 0.14, 0.8, 1.8, SOMBRE);
        decor.cylindre(x + 0.3, 0.95, 46.1, 0.07, 0.06, 0.16, '#f4efe2', 8);
        solide(x - 0.8, x + 0.8, 45.1, 47.3);
    }
    decor.boite(-39.4, 1, 46.2, 0.8, 2, 1.2, '#8a1f26');
    lueurs.boite(-38.98, 1.3, 46.2, 0.03, 0.8, 0.8, new THREE.Color(1.6, 1.3, 0.8));

    // ----- Devant les bureaux : bancs, bacs, et la nuit qui déborde -----
    function banc(x, z) {
        decor.boite(x, 0.46, z, 2.2, 0.1, 0.6, '#7b5b3a'); decor.boite(x, 0.9, z - 0.3, 2.2, 0.55, 0.08, '#7b5b3a');
        for (const dx of [-0.9, 0.9]) decor.boite(x + dx, 0.22, z, 0.1, 0.45, 0.55, SOMBRE);
        solide(x - 1.15, x + 1.15, z - 0.4, z + 0.35);
    }
    banc(25, 48.2); banc(46.8, 48.2);
    lueurs.boite(25.4, 0.66, 48.2, 0.5, 0.32, 0.04, new THREE.Color(0.6, 1.4, 2.6));
    for (const x of [21.5, 30.5, 43.5, 50.5]) {
        decor.boite(x, 0.35, 46.6, 1.5, 0.7, 0.8, '#6f6a64');
        for (let k = 0; k < 4; k++) { const g = new THREE.IcosahedronGeometry(entre(0.25, 0.42), 0); g.translate(x - 0.5 + k * 0.34, 0.85, 46.6 + entre(-0.15, 0.15)); decor.ajouter(g, new THREE.Color().setHSL(entre(0.25, 0.34), 0.4, entre(0.2, 0.3))); }
        solide(x - 0.8, x + 0.8, 46.2, 47);
    }
    decor.cylindre(34.2, 0.55, 54.2, 0.2, 0.2, 1.1, ACIER, 10);

    // ----- Totem de l’entreprise et mât à drapeau -----
    decor.boite(8, 1.7, 40, 3, 3.4, 0.35, '#1b2f52');
    lueurs.boite(8, 3.45, 40, 3.05, 0.12, 0.38, new THREE.Color(0.4, 1.8, 2.8));
    for (const [texte, y, t] of [['KORVANE', 2.7, 0.55], ['ENSEMBLE,', 1.85, 0.34], ['SOYONS COMPÉTITIFS', 1.3, 0.24]]) {
        for (const [dz, rot] of [[0.2, 0], [-0.2, Math.PI]]) {
            const p = panneau(texte, { couleur: '#f4efe2', lueur: false, taille: t });
            p.position.set(8, y, 40 + dz);
            p.rotation.y = rot;
            coupable(p.material, coupe);
            scene.add(p);
        }
    }
    solide(6.4, 9.6, 39.7, 40.3);
    decor.cylindre(-6, 3.2, 42, 0.07, 0.1, 6.4, INOX, 8);
    solide(-6.2, -5.8, 41.8, 42.2);
    const geoDrapeau = new THREE.PlaneGeometry(2.4, 1.4, 14, 4).translate(1.2, 0, 0);
    const repos = geoDrapeau.attributes.position.array.slice();
    const drapeau = new THREE.Mesh(geoDrapeau, new THREE.MeshLambertMaterial({ color: 0x24508f, side: THREE.DoubleSide }));
    drapeau.position.set(-5.95, 5.6, 42);
    animes.add(drapeau);

    // ----- Râtelier à vélos, conteneurs et palettes le long des clôtures -----
    for (let k = 0; k < 4; k++) {
        const x = -29.8, z = 40.8 + k * 0.9;
        for (const dx of [-0.5, 0.5]) { const g = new THREE.TorusGeometry(0.34, 0.035, 6, 16); g.translate(x + dx, 0.36, z); decor.ajouter(g, SOMBRE); }
        decor.boite(x, 0.62, z, 1, 0.05, 0.05, ['#c5121f', '#2e86c1', '#2f6b52', '#c98a1b'][k]);
        decor.boite(x + 0.46, 0.8, z, 0.05, 0.4, 0.05, SOMBRE);
    }
    solide(-30.7, -28.9, 40.4, 44);
    for (const [x, z, c] of [[57, 34, '#8a2f2f'], [57, 42, '#2f6b52'], [-57, 70, '#2b4c7e']]) {
        decor.boite(x, 1.3, z, 3, 2.6, 6.5, c);
        for (let k = -2.8; k <= 2.8; k += 0.7) decor.boite(x - Math.sign(x) * 1.52, 1.3, z + k, 0.06, 2.4, 0.12, SOMBRE);
        solide(x - 1.6, x + 1.6, z - 3.3, z + 3.3);
    }

    // ----- Barrière du portail -----
    decor.boite(8.2, 0.6, 22.8, 0.55, 1.2, 0.55, '#4b515c');
    lueurs.boite(8.2, 1.26, 22.8, 0.18, 0.12, 0.18, new THREE.Color(3, 1.2, 0.1));
    solide(7.9, 8.5, 22.5, 23.1);
    const lotB = new Lot();
    for (let k = 0; k < 10; k++) lotB.boite(-0.35 - k * 0.7, 0, 0, 0.7, 0.14, 0.1, k % 2 ? '#f4efe2' : '#c5121f');
    const barriere = lotB.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
    barriere.position.set(8.2, 1.05, 22.8);
    animes.add(barriere);

    // ----- Les caméras que Saïd surveille -----
    const cameras = [];
    for (const x of [-7.6, 7.6]) {
        decor.cylindre(x, 2.4, 24.6, 0.07, 0.1, 4.8, SOMBRE, 8);
        solide(x - 0.2, x + 0.2, 24.4, 24.8);
        const tete = new THREE.Group();
        const corps = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.62), new THREE.MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.4 }));
        corps.position.z = 0.2;
        const oeil = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.2, 0.2) }));
        oeil.position.set(0, 0, 0.55);
        tete.add(corps, oeil);
        tete.position.set(x, 4.85, 24.6);
        tete.rotation.x = 0.35;
        animes.add(tete);
        cameras.push(tete);
    }
    for (let k = 0; k < 4; k++) lueurs.boite(10.05, 1.5 + (k % 2) * 0.55, 22.4 + Math.floor(k / 2) * 0.8, 0.03, 0.46, 0.68, new THREE.Color(0.25, 0.9, 1.1));

    // ----- Des pigeons, qui s’envolent au passage -----
    const lotO = new Lot();
    lotO.boite(0, 0.14, 0, 0.18, 0.16, 0.34, '#8c93a0'); lotO.boite(0, 0.27, 0.17, 0.11, 0.12, 0.12, '#5f6b7d');
    lotO.boite(0, 0.26, 0.26, 0.03, 0.03, 0.08, '#e8b21d'); lotO.boite(0, 0.15, -0.23, 0.13, 0.05, 0.16, '#5f6b7d');
    const corpsO = lotO.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })).geometry;
    const NO = modeste ? 8 : 14;
    const pigeons = new THREE.InstancedMesh(corpsO, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), NO);
    pigeons.castShadow = true;
    pigeons.frustumCulled = false;
    animes.add(pigeons);
    const ailes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.03, 0.18), new THREE.MeshStandardMaterial({ color: 0x9aa1ad }), NO);
    ailes.frustumCulled = false;
    animes.add(ailes);
    const oiseaux = Array.from({ length: NO }, (_, i) => {
        const [cx, cz] = i % 2 ? [-15, 43] : [-2, 50];
        const x = cx + entre(-4, 4), z = cz + entre(-4, 4);
        return { nid: { x, z }, x, y: 0, z, yaw: entre(0, 6.3), vol: 0, vx: 0, vz: 0, phase: entre(0, 6) };
    });

    lieu.terminer({ interieur: false });

    const bloc = new THREE.Object3D();
    let levee = 0;

    return {
        postesAnonymes: [
            [-37.4, 48.4, Math.PI], [-33.8, 44, 0], [-38.4, 46.2, -Math.PI / 2], [-22, 58, 0.6], [-11, 46, -0.9],
            [6.2, 56.6, -Math.PI / 2], [6.2, 60, -Math.PI / 2], [30, 52, -0.4], [32, 52.6, 0.5], [-30, 57, 0.2]
        ],
        // Renvoie vrai quand une volée de pigeons s’envole
        maj(t, dt, { joueur, gens }) {
            let envol = false;
            for (let i = 0; i < NO; i++) {
                const o = oiseaux[i];
                const dx = o.x - joueur.x, dz = o.z - joueur.z, d = Math.hypot(dx, dz);
                if (!o.vol && d < 5) {
                    o.vol = 0.001;
                    o.vx = dx / (d || 1) * entre(2.5, 4.5) + entre(-1, 1);
                    o.vz = dz / (d || 1) * entre(2.5, 4.5) + entre(-1, 1);
                    o.yaw = Math.atan2(o.vx, o.vz);
                    envol = true;
                }
                if (o.vol) {
                    o.vol += dt;
                    if (o.vol < 3) { o.x += o.vx * dt; o.z += o.vz * dt; o.y += (3.4 - o.vol) * dt * 1.6; }
                    else if (Math.hypot(joueur.x - o.nid.x, joueur.z - o.nid.z) > 9 && !gens.some((a) => Math.hypot(a.x - o.nid.x, a.z - o.nid.z) < 3)) {
                        Object.assign(o, { x: o.nid.x, z: o.nid.z, y: 0, vol: 0 });
                    }
                } else {
                    o.phase += dt;
                    if (Math.sin(o.phase * 0.7) > 0.6) { o.x += Math.sin(o.yaw) * dt * 0.25; o.z += Math.cos(o.yaw) * dt * 0.25; }
                    else if (rng() < dt * 0.4) o.yaw += entre(-1.5, 1.5);
                }
                const parti = o.vol >= 3;
                bloc.position.set(o.x, parti ? -3 : o.y, o.z);
                bloc.rotation.set(!o.vol && Math.sin(o.phase * 5) > 0.7 ? 0.45 : 0, o.yaw, 0);
                bloc.scale.setScalar(1);
                bloc.updateMatrix();
                pigeons.setMatrixAt(i, bloc.matrix);
                bloc.position.y += 0.18;
                bloc.rotation.set(0, o.yaw, o.vol ? Math.sin(t * 24 + i) * 0.55 : 0);
                bloc.scale.setScalar(o.vol ? 1 : 0.01);
                bloc.updateMatrix();
                ailes.setMatrixAt(i, bloc.matrix);
            }
            pigeons.instanceMatrix.needsUpdate = ailes.instanceMatrix.needsUpdate = true;

            // La barrière se lève quand on approche du portail
            const proche = gens.some((a) => Math.abs(a.x - 1) < 9 && Math.abs(a.z - 22.8) < 8);
            levee += ((proche ? 1 : 0) - levee) * Math.min(1, dt * 2.5);
            barriere.rotation.z = -levee * 1.4;

            cameras.forEach((c, i) => { c.rotation.y = Math.sin(t * 0.5 + i * 2.4) * 1.1; });

            const p = geoDrapeau.attributes.position;
            for (let i = 0; i < p.count; i++) {
                const x = repos[i * 3];
                p.setZ(i, Math.sin(x * 2.6 - t * 5) * 0.16 * (x / 2.4));
            }
            p.needsUpdate = true;
            geoDrapeau.computeVertexNormals();
            return envol;
        }
    };
}
