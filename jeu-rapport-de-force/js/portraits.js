// La conversation en scène, à l'écran : un visage dessiné par le code, qui s'ouvre ou se ferme,
// les bulles, et dans les paroles les mots que l'on peut toucher.

const SVG = 'http://www.w3.org/2000/svg';
const MOTS = /\{(\w+)\|([^}]*)\}/g;

// L'allure de chacun·e. Personnages inventés.
const ALLURES = {
    samira: { fond: '#2b3a55', peau: '#c78c66', cheveux: '#231712', haut: '#3d6d8a', coiffe: 'longs' },
    bruno: { fond: '#4a2f2a', peau: '#e2ab88', cheveux: '#8a5a32', haut: '#4f5560', coiffe: 'soudeur' },
    karim: { fond: '#2f4438', peau: '#b27b55', cheveux: '#16110f', haut: '#66705a', coiffe: 'courts' }
};

// L'émotion en un coup d'œil, du plus fermé au plus ouvert : chacun·e la sienne
const EMOTIONS = {
    samira: ['😤', '😟', '🙂', '😊'],
    bruno: ['😡', '😠', '😐', '🙂'],
    karim: ['🙄', '🤨', '🤔', '🙂']
};

// Du plus fermé au plus ouvert : sourcils (inclinaison, hauteur), bouche (courbe), yeux plissés
const EXPRESSIONS = [
    { pli: 4, haut: 0, bouche: -6, plisse: true },
    { pli: 1.5, haut: 0, bouche: -2, plisse: false },
    { pli: -1, haut: -1, bouche: 3, plisse: false },
    { pli: -2, haut: -2.5, bouche: 8, plisse: false }
];

function trait(parent, balise, attributs) {
    const n = document.createElementNS(SVG, balise);
    for (const [cle, v] of Object.entries(attributs)) n.setAttribute(cle, v);
    parent.append(n);
    return n;
}

export function visage(qui, humeur, titre) {
    const a = ALLURES[qui] || ALLURES.karim, e = EXPRESSIONS[humeur];
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 100 112');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', titre);
    const p = (d, fill, plus = {}) => trait(svg, 'path', { d, fill, ...plus });
    const ligne = (d, couleur = '#2a1a14', largeur = 2.4) => p(d, 'none', { stroke: couleur, 'stroke-width': largeur, 'stroke-linecap': 'round' });

    trait(svg, 'rect', { x: 0, y: 0, width: 100, height: 112, rx: 14, fill: a.fond });
    if (a.coiffe === 'longs') p('M22 48C18 12 82 12 78 48L82 88Q66 96 66 70H34Q34 96 18 88Z', a.cheveux);
    p('M12 112C14 86 30 80 50 80S86 86 88 112Z', a.haut);
    trait(svg, 'rect', { x: 42, y: 66, width: 16, height: 18, rx: 6, fill: a.peau });
    trait(svg, 'ellipse', { cx: 50, cy: 48, rx: 24, ry: 28, fill: a.peau });
    for (const x of [26, 74]) trait(svg, 'circle', { cx: x, cy: 50, r: 4.5, fill: a.peau });

    if (a.coiffe === 'longs') p('M25 46C22 16 70 10 76 42C62 38 52 32 46 26C42 36 34 42 25 46Z', a.cheveux);
    else if (a.coiffe === 'courts') p('M26 42C22 14 78 14 74 42C70 30 60 27 50 27S30 30 26 42Z', a.cheveux);
    else {
        p('M26 40C28 22 72 22 74 40Z', a.cheveux);
        // La visière de soudure, relevée
        p('M24 32C20 0 80 0 76 32L70 30C66 20 34 20 30 30Z', '#20232b');
        trait(svg, 'rect', { x: 38, y: 9, width: 24, height: 10, rx: 3, fill: '#5fb3c9' });
    }

    // Barbes
    if (a.coiffe === 'soudeur') p('M28 56C30 82 70 82 72 56C68 66 60 64 50 64S32 66 28 56Z', a.cheveux);
    if (a.coiffe === 'courts') p('M30 58C34 80 66 80 70 58C66 72 34 72 30 58Z', a.cheveux, { opacity: 0.45 });

    // Les yeux de Bruno piquent
    if (qui === 'bruno') for (const x of [40, 60]) trait(svg, 'ellipse', { cx: x, cy: 48, rx: 7.5, ry: 5, fill: '#d0453c', opacity: 0.35 });
    for (const x of [40, 60]) {
        if (e.plisse) ligne(`M${x - 4} 48.5H${x + 4}`, '#1d120d', 2.6);
        else {
            trait(svg, 'circle', { cx: x, cy: 48, r: 3.1, fill: '#1d120d' });
            trait(svg, 'circle', { cx: x + 1.1, cy: 46.9, r: 1, fill: '#fff' });
        }
    }
    // Sourcils : le bout intérieur descend quand on se ferme
    const y = 40 + e.haut;
    ligne(`M33 ${y - e.pli}L46 ${y + e.pli}`);
    ligne(`M67 ${y - e.pli}L54 ${y + e.pli}`);
    ligne('M50 52Q47 58 51 59', '#8a5a45', 1.8);
    ligne(`M41 67Q50 ${67 + e.bouche} 59 67`, '#6b2a26', 3);

    // Les bras croisés tant qu'on se tient sur la défensive
    if (humeur <= 1) {
        ligne('M20 108Q42 92 70 100', a.haut, 11);
        ligne('M80 108Q58 92 30 101', a.haut, 11);
        ligne('M20 108Q42 92 70 100', 'rgba(0,0,0,0.28)', 1.5);
        ligne('M80 108Q58 92 30 101', 'rgba(0,0,0,0.28)', 1.5);
        for (const [x, cy] of [[71, 100], [29, 101]]) trait(svg, 'circle', { cx: x, cy, r: 5, fill: a.peau });
    }
    return svg;
}

function el(balise, classe, texte) {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
}

// Les paroles, avec les mots à relever
function paroles(cible, texte, mots, surMot) {
    let fin = 0;
    for (const m of texte.matchAll(MOTS)) {
        cible.append(texte.slice(fin, m.index));
        const id = mots[m[1]];
        if (id) {
            const b = el('button', 'mot', m[2]);
            b.type = 'button';
            b.dataset.mot = id;
            b.addEventListener('click', () => { b.classList.add('pris'); surMot(id); });
            cible.append(b);
        } else cible.append(m[2]);
        fin = m.index + m[0].length;
    }
    cible.append(texte.slice(fin));
}

export function dessinerScene(zone, scene, { avant, surMot }) {
    zone.replaceChildren();
    const tete = el('div', 'tete');
    const cadre = el('div', 'visage');
    // Le chef qui approche met tout le monde sur ses gardes
    const emotion = el('span', 'emotion', scene.ligne?.startsWith('👔') ? '😬' : (EMOTIONS[scene.qui] || EMOTIONS.karim)[scene.humeur]);
    emotion.setAttribute('aria-hidden', 'true');
    cadre.append(emotion, visage(scene.qui, scene.humeur, `${scene.nom}, ${scene.dispose}`));
    const infos = el('div', 'infos');
    if (!scene.fil.length) infos.append(el('p', 'lieu', scene.lieu));
    infos.append(el('p', 'caractere', scene.caractere));

    const humeur = el('p', 'dispo');
    humeur.append(`${scene.elle ? 'Elle' : 'Il'} est ${scene.dispose}`);
    const jauge = el('span', 'ouverture');
    for (let i = 0; i < 4; i++) jauge.append(el('i', i <= scene.humeur ? 'plein' : ''));
    humeur.append(jauge);
    infos.append(humeur);
    // La personne bouge : on le voit tout de suite
    const sens = avant && avant.qui === scene.qui ? Math.sign(scene.humeur - avant.humeur) : 0;
    if (sens) {
        const qui = scene.elle ? 'Elle' : 'Il';
        infos.append(el('p', `bouge ${sens > 0 ? 'ouvre' : 'ferme'}`, sens > 0 ? `▲ ${qui} s’ouvre` : `▼ ${qui} se ferme`));
        cadre.classList.add(sens > 0 ? 'ouvre' : 'ferme');
        emotion.classList.add('change');
    }
    if (scene.pause !== null) {
        const temps = el('p', 'temps', 'Le temps qu’il reste ');
        for (let i = 0; i < scene.pauseMax; i++) temps.append(el('span', i < scene.pause ? '' : 'passe', '☕'));
        infos.append(temps);
    }
    tete.append(cadre, infos);

    const fil = el('div', 'fil');
    for (const m of scene.fil) {
        const b = el('p', `replique ${m.moi ? 'moi' : 'eux'} passee`);
        b.textContent = m.t;
        fil.append(b);
    }
    zone.append(tete, fil);
    if (scene.ligne) {
        // Ce qui n’est pas une parole (le chef qui approche, la sonnerie) se lit comme un récit
        const vive = el('p', `replique eux vive${scene.ligne.startsWith('«') ? '' : ' narration'}`);
        paroles(vive, scene.ligne, scene.mots, surMot);
        fil.append(vive);
        if (vive.querySelector('.mot')) zone.append(el('p', 'astuce', 'Touche un mot souligné pour rebondir dessus.'));
    }
}
