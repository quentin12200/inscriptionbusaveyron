// Trouver son chemin entre les murs : on clique, Rémi contourne. Une grille et l’algorithme A*.
// « libre(x, z) » dit si l’on peut se tenir à cet endroit.

const PAS = 0.75;
const MAX = 40000; // cases explorées avant de renoncer

const VOISINES = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

// Peut-on aller tout droit d’un point à l’autre ?
export function enLigne(a, b, libre) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
    for (let i = 1; i <= n; i++) {
        if (!libre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false;
    }
    return true;
}

// Les points à suivre pour aller au but, ou au plus près de lui ; une liste vide si l’on ne peut pas bouger
export function chercherChemin(depart, but, libre) {
    if (libre(but.x, but.z) && enLigne(depart, but, libre)) return [{ x: but.x, z: but.z }];
    const vues = new Map();
    const tas = [];
    const pousser = (n) => {
        let i = tas.push(n) - 1;
        while (i > 0 && tas[(i - 1) >> 1].f > n.f) { tas[i] = tas[(i - 1) >> 1]; i = (i - 1) >> 1; }
        tas[i] = n;
    };
    const tirer = () => {
        const haut = tas[0], n = tas.pop();
        if (!tas.length) return haut;
        let i = 0;
        for (;;) {
            let k = 2 * i + 1;
            if (k >= tas.length) break;
            if (k + 1 < tas.length && tas[k + 1].f < tas[k].f) k++;
            if (tas[k].f >= n.f) break;
            tas[i] = tas[k]; i = k;
        }
        tas[i] = n;
        return haut;
    };
    const reste = (x, z) => Math.hypot(but.x - x, but.z - z);
    const premier = { i: 0, k: 0, x: depart.x, z: depart.z, g: 0, f: reste(depart.x, depart.z), avant: null };
    let proche = premier;
    vues.set('0,0', 0);
    pousser(premier);
    for (let n = 0; tas.length && n < MAX; n++) {
        const c = tirer();
        if (reste(c.x, c.z) < reste(proche.x, proche.z)) proche = c;
        if (reste(c.x, c.z) <= PAS) break;
        for (const [di, dk, cout] of VOISINES) {
            const i = c.i + di, k = c.k + dk, cle = `${i},${k}`, g = c.g + cout * PAS;
            if (vues.has(cle) && vues.get(cle) <= g) continue;
            const x = depart.x + i * PAS, z = depart.z + k * PAS;
            // En biais, on ne coupe pas le coin d’un mur
            if (!libre(x, z) || (di && dk && (!libre(x, c.z) || !libre(c.x, z)))) continue;
            vues.set(cle, g);
            pousser({ i, k, x, z, g, f: g + reste(x, z), avant: c });
        }
    }
    const points = [];
    for (let c = proche; c.avant; c = c.avant) points.unshift({ x: c.x, z: c.z });
    if (points.length && libre(but.x, but.z) && enLigne(points[points.length - 1], but, libre)) points.push({ x: but.x, z: but.z });
    // On ne garde que les virages utiles
    const droit = [];
    let ici = depart;
    for (let i = 0; i < points.length; i++) {
        if (i === points.length - 1 || !enLigne(ici, points[i + 1], libre)) { droit.push(points[i]); ici = points[i]; }
    }
    return droit;
}
