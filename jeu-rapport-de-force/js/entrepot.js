// L’entrepôt logistique : rayonnages, convoyeur de colis, quai, filmeuse et chariot qui roule.

import * as THREE from 'three';
import { Lot } from './monde.js';
import { JAUNE, ACIER, SOMBRE, INOX, chantier, peindreSol, feuille } from './batir.js';

export const ENTREPOT = { x0: 12, x1: 54, z0: 66, z1: 104 };

export function construireEntrepot(scene, monde, rng, coupe) {
    const lieu = chantier(scene, monde, rng, coupe);
    const { decor, lueurs, haut, animes, solide, entre, ecriteau, paroi } = lieu;

    // ----- Sol -----
    const toile = peindreSol(ENTREPOT, 1024, 928, ({ g, aplat, trait, hachures, mot }) => {
        aplat(12, 54, 66, 104, '#6f747a');
        for (let i = 0; i < 14000; i++) {
            g.fillStyle = ['#777c82', '#676b71', '#80858b', '#62666c'][Math.floor(rng() * 4)];
            g.fillRect(rng() * 1024, rng() * 928, 1 + rng() * 3, 1 + rng() * 3);
        }
        // Couloir des chariots et cheminement piéton
        aplat(12, 54, 81.4, 86, 'rgba(190,160,60,0.22)');
        trait([[12, 81.4], [54, 81.4]]);
        trait([[12, 86], [54, 86]]);
        aplat(30.5, 33.5, 66, 81.4, 'rgba(60,110,90,0.55)');
        trait([[30.5, 66], [30.5, 81.4]], '#e8e6dc');
        trait([[33.5, 66], [33.5, 81.4]], '#e8e6dc');
        mot('CHARIOTS', 27, 83.7, 2);
        for (const [x, z] of [[49.5, 79], [49.5, 100]]) hachures(x - 3.5, x + 4.5, z - 2.2, z + 2.2, 0.35);
        mot('QUAI 1', 49.5, 79, 1.6);
        mot('QUAI 2', 49.5, 100, 1.6);
        hachures(17.6, 23, 94.6, 99.6, 0.3);
    });
    const sol = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 38),
        new THREE.MeshStandardMaterial({ map: toile, color: 0xc6c6c4, roughness: 0.55, metalness: 0.08 }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(33, 0.016, 85);
    sol.receiveShadow = true;
    scene.add(sol);

    // ----- Murs, verrières, charpente, lampes -----
    paroi('x', 66, 12, 18); paroi('x', 66, 30, 34); paroi('x', 66, 46, 54);
    paroi('x', 66, 18, 30, 4.9); paroi('x', 66, 34, 46, 4.9);
    paroi('z', 12, 66, 80); paroi('z', 12, 92, 104); paroi('z', 12, 80, 92, 4.9);
    paroi('z', 54, 66, 76); paroi('z', 54, 100, 104); paroi('z', 54, 76, 100, 4.9);
    paroi('x', 104, 12, 54);
    lieu.charpente(12, 54, [68, 77, 86, 95, 102], [19, 33, 47]);
    const lampes = [];
    for (const x of [19.5, 33, 45]) for (const z of [73, 85, 97]) lampes.push([x, z]);
    lieu.lampes(lampes);
    ecriteau('CADENCE : 140 COLIS / H', 50, 3.1, 66.22, { fond: '#24508f', taille: 0.4 });
    ecriteau('ZÉRO RETARD', 15, 3.1, 66.22, { fond: '#8a1f26', taille: 0.4 });
    ecriteau('LOGISTIQUE', 32, 5.9, 65.7, { fond: '#20232b', couleur: '#52ff9a', taille: 0.66, rot: Math.PI });

    // ----- Rayonnages : le haut s’efface devant la caméra -----
    const cartons = ['#a9804f', '#8f6a40', '#b9925e', '#c49c66'];
    function rayonnage(x, z0, z1) {
        const long = z1 - z0, milieu = (z0 + z1) / 2;
        for (let z = z0; z <= z1 + 0.01; z += long / 4) {
            for (const dx of [-0.8, 0.8]) {
                decor.boite(x + dx, 1.1, z, 0.1, 2.2, 0.1, '#2b4c7e');
                haut.boite(x + dx, 3.2, z, 0.1, 2, 0.1, '#2b4c7e');
            }
        }
        for (const y of [0.14, 1.45, 2.75, 4]) {
            const lot = y > 2.2 ? haut : decor;
            lot.boite(x, y, milieu, 1.7, 0.1, long, '#d9741f');
            for (let z = z0 + 0.6; z < z1 - 0.3; z += entre(0.9, 1.3)) {
                if (rng() < 0.18) continue;
                const h = entre(0.45, 0.95);
                lot.boite(x + entre(-0.15, 0.15), y + 0.05 + h / 2, z, entre(1, 1.4), h, entre(0.65, 0.9), cartons[Math.floor(rng() * 4)], entre(-0.08, 0.08));
            }
        }
        solide(x - 0.95, x + 0.95, z0 - 0.1, z1 + 0.1);
    }
    rayonnage(15, 68, 78);
    rayonnage(23.5, 68, 78);
    rayonnage(40, 68, 78);
    ecriteau('ALLÉE A', 19.2, 2.9, 78.4, {});
    ecriteau('ALLÉE B', 27.6, 2.9, 78.4, {});
    ecriteau('ALLÉE C', 44, 2.9, 78.4, {});

    // ----- La préparation de commandes : le convoyeur et sa cadence -----
    const T = { x0: 22, x1: 40, z: 89.6 };
    const tm = (T.x0 + T.x1) / 2, tl = T.x1 - T.x0;
    decor.boite(tm, 0.8, T.z, tl, 0.1, 1.1, SOMBRE);
    for (let x = T.x0 + 0.2; x < T.x1; x += 0.45) decor.cylindre(x, 0.87, T.z, 0.05, 0.05, 1, INOX, 6);
    const rouleaux = decor.geos.slice(-Math.ceil((tl - 0.2) / 0.45));
    for (const g of rouleaux) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); g.rotateX(Math.PI / 2); g.translate(c.x, c.y, c.z); }
    for (const dz of [-0.6, 0.6]) decor.boite(tm, 0.95, T.z + dz, tl, 0.1, 0.08, JAUNE);
    for (let x = T.x0 + 0.5; x < T.x1; x += 3) for (const dz of [-0.45, 0.45]) decor.boite(x, 0.4, T.z + dz, 0.12, 0.8, 0.12, ACIER);
    for (const x of [25.5, 30.8, 36]) {
        decor.boite(x, 1.0, T.z - 0.95, 0.75, 0.06, 0.5, '#7b5b3a');
        lueurs.boite(x + 0.2, 1.2, T.z - 0.95, 0.22, 0.3, 0.03, new THREE.Color(0.4, 1.6, 2.4));
    }
    decor.cylindre(37.6, 1.6, T.z + 0.9, 0.06, 0.06, 3.2, ACIER, 6);
    ecriteau('140 COLIS / H', 37.6, 3.1, T.z + 0.9, { fond: '#111418', couleur: '#ff5a4a', taille: 0.42 });
    ecriteau('PRÉPARATION', 25, 2.6, T.z + 0.7, {});
    solide(T.x0 - 0.2, T.x1 + 0.2, T.z - 0.6, T.z + 0.75);
    const NC = 9;
    const carton = new THREE.BoxGeometry(0.62, 0.46, 0.6);
    const colis = new THREE.InstancedMesh(carton, new THREE.MeshStandardMaterial({ roughness: 0.85 }), NC);
    const teinte = new THREE.Color();
    for (let i = 0; i < NC; i++) colis.setColorAt(i, teinte.set(cartons[i % 4]));
    colis.castShadow = true;
    colis.frustumCulled = false;
    animes.add(colis);

    // ----- Le quai : transpalette, palettes prêtes, heure du départ -----
    function palette(x, z, niveaux) {
        decor.boite(x, 0.09, z, 1.3, 0.16, 1.2, '#9a7445');
        for (let k = 0; k < niveaux; k++) decor.boite(x + entre(-0.05, 0.05), 0.42 + k * 0.5, z, 1.15, 0.46, 1.05, cartons[(k + 1) % 4], entre(-0.06, 0.06));
        solide(x - 0.7, x + 0.7, z - 0.65, z + 0.65);
    }
    palette(46.8, 96.4, 3); palette(48.6, 96.8, 2); palette(51.6, 75, 2); palette(51.8, 100.8, 3); palette(16, 101.5, 2);
    decor.boite(43.4, 0.16, 95.6, 1.5, 0.12, 0.75, '#c5121f');
    decor.boite(42.6, 0.75, 95.6, 0.08, 1.2, 0.08, '#c5121f');
    decor.boite(42.5, 1.35, 95.6, 0.1, 0.08, 0.5, SOMBRE);
    decor.cylindre(53.2, 1.6, 88, 0.05, 0.05, 3.2, ACIER, 6);
    ecriteau('DÉPART 06:00', 53, 3.1, 88, { fond: '#111418', couleur: '#ffcc33', taille: 0.4, rot: -Math.PI / 2 });

    // ----- La filmeuse, et la prime qui n’est pas pour tout le monde -----
    const F = { x: 20.3, z: 97 };
    decor.cylindre(F.x, 0.14, F.z, 1.15, 1.15, 0.18, ACIER, 24);
    decor.boite(F.x - 1.5, 1.4, F.z, 0.35, 2.8, 0.5, JAUNE);
    decor.boite(F.x - 1.25, 1.5, F.z, 0.2, 0.5, 0.3, SOMBRE);
    const plateau = new THREE.Group();
    const lotP = new Lot();
    lotP.boite(0, 0.09, 0, 1.3, 0.16, 1.2, '#9a7445');
    for (let k = 0; k < 4; k++) lotP.boite(0, 0.4 + k * 0.42, 0, 1.1, 0.4, 1, cartons[k]);
    const pile = lotP.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    const film = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.2, 1.06), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.22, roughness: 0.15, depthWrite: false }));
    film.position.y = 0.82;
    plateau.add(pile, film);
    plateau.position.set(F.x, 0.22, F.z);
    animes.add(plateau);
    solide(F.x - 1.7, F.x + 1.2, F.z - 1.2, F.z + 1.2);
    decor.cylindre(17.2, 0.9, 93.4, 0.05, 0.05, 1.8, ACIER, 6);
    const prime = feuille('PRIME : CDI SEULS', { w: 0.9, h: 1.15 });
    prime.position.set(17.2, 2.1, 93.46);
    scene.add(prime);
    ecriteau('EMBALLAGE', F.x, 3.1, F.z - 1.3, {});

    // Extincteurs et bureau du chef de quai
    for (const [x, z] of [[12.5, 79], [12.5, 93], [53.5, 75.5]]) decor.cylindre(x, 0.9, z, 0.14, 0.14, 0.6, '#c5121f', 10);
    decor.boite(14.2, 0.8, 101.6, 2.4, 0.1, 1.1, '#8f6a40');
    decor.boite(13.4, 1.15, 101.6, 0.08, 0.55, 0.8, SOMBRE);
    lueurs.boite(13.46, 1.15, 101.6, 0.02, 0.46, 0.7, new THREE.Color(0.3, 1.1, 1.8));
    solide(12.9, 15.5, 101, 102.2);

    // ----- Le chariot qui fait ses allers-retours -----
    const lotC = new Lot();
    lotC.boite(0, 0.8, 0, 1.3, 0.9, 1.9, JAUNE); lotC.boite(0, 2.05, -0.25, 1.2, 0.09, 1.2, SOMBRE);
    for (const dx of [-0.55, 0.55]) for (const dz of [-0.8, 0.3]) lotC.boite(dx, 1.6, dz, 0.07, 0.95, 0.07, SOMBRE);
    lotC.boite(0, 1.35, 1.05, 0.95, 2.4, 0.1, '#3a3d44'); lotC.boite(0, 0.18, 1.55, 0.85, 0.08, 1, '#3a3d44');
    lotC.boite(0, 0.26, 1.55, 0.9, 0.08, 0.9, '#9a7445'); lotC.boite(0, 0.66, 1.55, 0.8, 0.7, 0.75, cartons[1]);
    lotC.boite(0, 1.55, -0.3, 0.45, 0.55, 0.3, '#3b4254'); lotC.boite(0, 1.98, -0.28, 0.28, 0.28, 0.28, '#d9a47c');
    for (const dx of [-0.7, 0.7]) for (const dz of [-0.6, 0.6]) lotC.boite(dx, 0.33, dz, 0.24, 0.66, 0.66, '#131418');
    const chariot = new THREE.Group();
    chariot.add(lotC.maillage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 })));
    const feu = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.4, 0.1) }));
    feu.position.set(0, 2.2, -0.25);
    chariot.add(feu);
    animes.add(chariot);

    const regler = lieu.terminer();

    let x = 20, sens = 1, angle = Math.PI / 2, attente = 0, tapis = 0, tour = 0, prochainBip = 2, recul = 0;
    const matrice = new THREE.Matrix4();

    return {
        postesAnonymes: [
            [25.5, 88.1, 0], [35.9, 88.1, 0], [39, 88.1, 0], [17.2, 73, -Math.PI / 2], [26, 72, -Math.PI / 2],
            [43, 74, -Math.PI / 2], [47.5, 94.8, 0], [23, 97.5, -Math.PI / 2], [14.9, 100.2, 0], [50, 77.4, Math.PI / 2]
        ],
        regler,
        // Renvoie les bruits du moment : bip du scanner, avertisseur du chariot
        maj(t, dt, { arret, gens }) {
            const bruit = { bip: false, recul: false };
            if (!arret) {
                tapis += dt * 1.15;
                tour += dt * 1.5;
                prochainBip -= dt;
                if (prochainBip <= 0) { prochainBip = 1.2 + rng() * 2.6; bruit.bip = true; }
            }
            for (let i = 0; i < NC; i++) {
                const px = T.x0 + 0.4 + ((tapis + i * (tl - 0.8) / NC) % (tl - 0.8));
                colis.setMatrixAt(i, matrice.makeTranslation(px, 1.15, T.z));
            }
            colis.instanceMatrix.needsUpdate = true;
            plateau.rotation.y = tour;

            // Le chariot s’arrête dès que quelqu’un est devant lui
            const devant = gens.some((a) => Math.abs(a.z - 83.7) < 2 && (a.x - x) * sens > 0 && (a.x - x) * sens < 4.2 || Math.hypot(a.x - x, a.z - 83.7) < 1.8);
            const visee = sens > 0 ? Math.PI / 2 : -Math.PI / 2;
            const ecart = Math.atan2(Math.sin(visee - angle), Math.cos(visee - angle));
            angle += Math.sign(ecart) * Math.min(Math.abs(ecart), dt * 2);
            if (!arret && !devant && Math.abs(ecart) < 0.05) {
                if (attente > 0) attente -= dt;
                else {
                    x += sens * dt * 3;
                    if (x > 44 || x < 18) { x = THREE.MathUtils.clamp(x, 18, 44); sens = -sens; attente = 1.5; }
                }
            } else if (!arret && Math.abs(ecart) >= 0.05) {
                recul -= dt;
                if (recul <= 0) { recul = 0.55; bruit.recul = true; }
            }
            chariot.position.set(x, 0, 83.7);
            chariot.rotation.y = angle;
            feu.visible = !arret && Math.sin(t * 9) > -0.2;
            bruit.x = x;
            return bruit;
        }
    };
}
