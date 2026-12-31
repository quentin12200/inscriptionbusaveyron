// La conversation en scène, à l'écran : un visage dessiné par le code, qui s'ouvre ou se ferme,
// les bulles, et dans les paroles les mots que l'on peut toucher.

const SVG = 'http://www.w3.org/2000/svg';
const MOTS = /\{(\w+)\|([^}]*)\}/g;

// L'allure de chacun·e. Personnages inventés.
const ALLURES = {
    // Les sympathisant·es repéré·es
    sympa_elle0: { fond: '#2b3f52', peau: '#e8b896', cheveux: '#5c2e1c', haut: '#3f6f8f', coiffe: 'longs' },
    sympa_elle1: { fond: '#3f2f3f', peau: '#a96f4c', cheveux: '#161010', haut: '#c2703a', coiffe: 'boucles' },
    sympa_elle2: { fond: '#2f453b', peau: '#f0c4a6', cheveux: '#b9822f', haut: '#7a3f66', coiffe: 'carre', lunettes: true },
    sympa_il0: { fond: '#3a3550', peau: '#dba784', cheveux: '#2e2119', haut: '#3d7a5a', coiffe: 'courts' },
    sympa_il1: { fond: '#46342a', peau: '#8f5e40', cheveux: '#100b09', haut: '#9a9fae', coiffe: 'courts', barbe: true },
    sympa_il2: { fond: '#283a44', peau: '#eec0a0', cheveux: '#a08a70', haut: '#8a3b46', coiffe: 'degarni', lunettes: true },
    samira: { fond: '#2b3a55', peau: '#c78c66', cheveux: '#231712', haut: '#3d6d8a', coiffe: 'longs' },
    bruno: { fond: '#4a2f2a', peau: '#e2ab88', cheveux: '#8a5a32', haut: '#4f5560', coiffe: 'soudeur' },
    karim: { fond: '#2f4438', peau: '#b27b55', cheveux: '#16110f', haut: '#66705a', coiffe: 'courts', barbe: true },
    elodie: { fond: '#35304f', peau: '#eec2a0', cheveux: '#b9793b', haut: '#d8d8dc', coiffe: 'chignon', lunettes: true },
    lucas: { fond: '#24414a', peau: '#e8b894', cheveux: '#3a2a1c', haut: '#d07a2b', coiffe: 'meches' },
    nadia: { fond: '#47303f', peau: '#b9825c', cheveux: '#1c1310', haut: '#e5e2da', coiffe: 'boucles', masque: true },
    jeanmarc: { fond: '#33363d', peau: '#dca886', cheveux: '#b9b6b0', haut: '#c9a227', coiffe: 'degarni', barbe: true },
    ines: { fond: '#2b4152', peau: '#f0c6a6', cheveux: '#6a3b23', haut: '#5b7fb0', coiffe: 'longs' },
    fatou: { fond: '#3d3550', peau: '#7a4b30', cheveux: '#120c0a', haut: '#3f8f86', coiffe: 'foulard' },
    thomas: { fond: '#2a3346', peau: '#e4b290', cheveux: '#4a3524', haut: '#2f4f74', coiffe: 'courts', barbe: true, cernes: true },
    aurelie: { fond: '#41382a', peau: '#e9bd9b', cheveux: '#2e1f17', haut: '#7b5a86', coiffe: 'carre' },
    said: { fond: '#232c3f', peau: '#a5704c', cheveux: '#100c0a', haut: '#1f2430', coiffe: 'casquette' },
    marc: { fond: '#46332b', peau: '#d9a582', cheveux: '#5a4a3a', haut: '#8a3b32', coiffe: 'casquette', barbe: true },
    julie: { fond: '#2d4636', peau: '#eec1a2', cheveux: '#d1a356', haut: '#d07a2b', coiffe: 'chignon' },
    kevin: { fond: '#3a3a44', peau: '#c99069', cheveux: '#241a14', haut: '#565a66', coiffe: 'meches' },
    claire: { fond: '#2c3b4d', peau: '#f1c8aa', cheveux: '#4b2e22', haut: '#44485c', coiffe: 'carre', lunettes: true },
    olivier: { fond: '#3b3430', peau: '#e6b595', cheveux: '#8d8880', haut: '#6c7f99', coiffe: 'degarni', lunettes: true },
    leila: { fond: '#4a2c3a', peau: '#bd855f', cheveux: '#180f0c', haut: '#a8324a', coiffe: 'boucles' },
    hugo: { fond: '#3f3a2a', peau: '#e3ab86', cheveux: '#a9532a', haut: '#c4412f', coiffe: 'casquette' },
    sandrine: { fond: '#264449', peau: '#8d5a3b', cheveux: '#140e0b', haut: '#7fc4bd', coiffe: 'chignon', cernes: true },
    mehdi: { fond: '#2f3b2c', peau: '#bb8560', cheveux: '#17110d', haut: '#2e7d4f', coiffe: 'meches', barbe: true },
    paul: { fond: '#343048', peau: '#ecc3a3', cheveux: '#77706a', haut: '#8b6b45', coiffe: 'courts', lunettes: true, barbe: true },
    yvette: { fond: '#46303c', peau: '#eab99a', cheveux: '#d8d5d0', haut: '#5e4b8b', coiffe: 'carre', lunettes: true }
};

// L'émotion en un coup d'œil, du plus fermé au plus ouvert : chacun·e la sienne
const EMOTIONS = {
    sympa_elle0: ['😕', '🤔', '🙂', '😊'], sympa_elle1: ['😒', '😐', '🙂', '😄'], sympa_elle2: ['😟', '🤨', '🙂', '😊'],
    sympa_il0: ['😕', '🤔', '🙂', '😄'], sympa_il1: ['😒', '🤨', '🙂', '😊'], sympa_il2: ['😟', '😐', '🙂', '😊'],
    samira: ['😤', '😟', '🙂', '😊'],
    bruno: ['😡', '😠', '😐', '🙂'],
    karim: ['🙄', '🤨', '🤔', '🙂'],
    elodie: ['😒', '🤨', '🧐', '🙂'],
    lucas: ['🙃', '😶', '🤔', '🙂'],
    nadia: ['😡', '😣', '😐', '🙂'],
    jeanmarc: ['😞', '😔', '🤔', '🙂'],
    ines: ['😢', '😟', '😯', '🙂'],
    fatou: ['😒', '😑', '🙂', '😊'],
    thomas: ['😫', '😴', '😐', '🙂'],
    aurelie: ['🙄', '😕', '🤔', '🙂'],
    said: ['😨', '😰', '😟', '🙂'],
    marc: ['😤', '😑', '😯', '🙂'],
    julie: ['😠', '😓', '🤔', '😊'],
    kevin: ['😒', '😕', '🤔', '🙂'],
    claire: ['😶', '😟', '😯', '🙂'],
    olivier: ['😬', '😰', '🤔', '🙂'],
    leila: ['😠', '😣', '🙂', '😊'],
    hugo: ['😒', '😕', '🙂', '😄'],
    sandrine: ['😞', '😩', '😐', '🙂'],
    mehdi: ['😠', '🤨', '🤔', '🙂'],
    paul: ['😑', '😕', '🤔', '🙂'],
    yvette: ['😤', '🤨', '🧐', '😊']
};

// Du plus fermé au plus ouvert : sourcils (inclinaison, hauteur), bouche (courbe), yeux plissés
const EXPRESSIONS = [
    { pli: 4, haut: 0, bouche: -6, plisse: true },
    { pli: 1.5, haut: 0, bouche: -2, plisse: false },
    { pli: -1, haut: -1, bouche: 3, plisse: false },
    { pli: -2, haut: -2.5, bouche: 8, plisse: false }
];

// Certain·es ne se fâchent pas : ils s'inquiètent, ou se replient
const PEINES = new Set(['ines', 'said', 'jeanmarc', 'thomas', 'claire', 'olivier', 'lucas', 'sandrine']);
const PEINE = [{ pli: -3.5, haut: 0, bouche: -6, plisse: false }, { pli: -2.5, haut: 0, bouche: -3, plisse: false }];

function trait(parent, balise, attributs) {
    const n = document.createElementNS(SVG, balise);
    for (const [cle, v] of Object.entries(attributs)) n.setAttribute(cle, v);
    parent.append(n);
    return n;
}

export function visage(qui, humeur, titre) {
    const a = ALLURES[qui] || ALLURES.karim, e = (PEINES.has(qui) && PEINE[humeur]) || EXPRESSIONS[humeur];
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 100 112');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', titre);
    const p = (d, fill, plus = {}) => trait(svg, 'path', { d, fill, ...plus });
    const ligne = (d, couleur = '#2a1a14', largeur = 2.4) => p(d, 'none', { stroke: couleur, 'stroke-width': largeur, 'stroke-linecap': 'round' });

    trait(svg, 'rect', { x: 0, y: 0, width: 100, height: 112, rx: 14, fill: a.fond });
    // Ce qui tombe derrière les épaules
    if (a.coiffe === 'longs') p('M22 48C18 12 82 12 78 48L82 88Q66 96 66 70H34Q34 96 18 88Z', a.cheveux);
    if (a.coiffe === 'carre') p('M22 48C18 12 82 12 78 48L80 68Q68 74 66 62H34Q32 74 20 68Z', a.cheveux);
    if (a.coiffe === 'boucles') for (const [x, y, r] of [[26, 36, 13], [38, 22, 13], [56, 20, 13], [72, 32, 13], [23, 54, 12], [77, 52, 12], [26, 70, 9], [74, 70, 9]]) trait(svg, 'circle', { cx: x, cy: y, r, fill: a.cheveux });
    if (a.coiffe === 'chignon') trait(svg, 'circle', { cx: 50, cy: 14, r: 11, fill: a.cheveux });
    if (a.coiffe === 'foulard') p('M24 50C16 4 84 4 76 50L78 66Q50 40 22 66Z', '#d9a441');
    p('M12 112C14 86 30 80 50 80S86 86 88 112Z', a.haut);
    trait(svg, 'rect', { x: 42, y: 66, width: 16, height: 18, rx: 6, fill: a.peau });
    trait(svg, 'ellipse', { cx: 50, cy: 48, rx: 24, ry: 28, fill: a.peau });
    for (const x of [26, 74]) trait(svg, 'circle', { cx: x, cy: 50, r: 4.5, fill: a.peau });

    // Le dessus de la tête
    if (a.coiffe === 'longs' || a.coiffe === 'carre') p('M25 46C22 16 70 10 76 42C62 38 52 32 46 26C42 36 34 42 25 46Z', a.cheveux);
    else if (a.coiffe === 'courts') p('M26 42C22 14 78 14 74 42C70 30 60 27 50 27S30 30 26 42Z', a.cheveux);
    else if (a.coiffe === 'meches') p('M26 44C18 14 74 8 76 40L68 30L62 36L56 28L46 36L42 30L34 40Z', a.cheveux);
    else if (a.coiffe === 'chignon') p('M26 44C20 14 80 14 74 44C66 28 34 28 26 44Z', a.cheveux);
    else if (a.coiffe === 'boucles') for (const [x, y] of [[33, 27], [44, 23], [56, 23], [67, 28]]) trait(svg, 'circle', { cx: x, cy: y, r: 8, fill: a.cheveux });
    else if (a.coiffe === 'foulard') p('M25 42C22 14 78 14 75 42C66 26 34 26 25 42Z', '#d9a441');
    else if (a.coiffe === 'degarni') {
        p('M26 46C22 32 28 24 34 22C30 32 30 38 28 48Z', a.cheveux);
        p('M74 46C78 32 72 24 66 22C70 32 70 38 72 48Z', a.cheveux);
    } else if (a.coiffe === 'casquette') {
        p('M25 36C25 10 75 10 75 36Z', '#1c2540');
        p('M24 36H82Q84 42 74 42L24 40Z', '#141b30');
    } else {
        p('M26 40C28 22 72 22 74 40Z', a.cheveux);
        // La visière de soudure, relevée
        p('M24 32C20 0 80 0 76 32L70 30C66 20 34 20 30 30Z', '#20232b');
        trait(svg, 'rect', { x: 38, y: 9, width: 24, height: 10, rx: 3, fill: '#5fb3c9' });
    }

    // Barbes
    if (a.coiffe === 'soudeur') p('M28 56C30 82 70 82 72 56C68 66 60 64 50 64S32 66 28 56Z', a.cheveux);
    if (a.barbe) p('M30 58C34 80 66 80 70 58C66 72 34 72 30 58Z', a.cheveux, { opacity: 0.45 });
    // Le masque de peinture, baissé autour du cou
    if (a.masque) {
        ligne('M36 74Q50 92 64 74', '#3a3f4a', 2);
        trait(svg, 'rect', { x: 39, y: 80, width: 22, height: 13, rx: 6, fill: '#8a919e' });
        for (const x of [40, 60]) trait(svg, 'circle', { cx: x, cy: 87, r: 5, fill: '#5d6370' });
    }

    // Les yeux de Bruno piquent
    if (qui === 'bruno') for (const x of [40, 60]) trait(svg, 'ellipse', { cx: x, cy: 48, rx: 7.5, ry: 5, fill: '#d0453c', opacity: 0.35 });
    for (const x of [40, 60]) {
        if (e.plisse) ligne(`M${x - 4} 48.5H${x + 4}`, '#1d120d', 2.6);
        else {
            trait(svg, 'circle', { cx: x, cy: 48, r: 3.1, fill: '#1d120d' });
            trait(svg, 'circle', { cx: x + 1.1, cy: 46.9, r: 1, fill: '#fff' });
        }
    }
    if (a.cernes) for (const x of [40, 60]) ligne(`M${x - 4} 54Q${x} 56 ${x + 4} 54`, 'rgba(90,50,60,0.55)', 1.6);
    if (a.lunettes) {
        for (const x of [40, 60]) trait(svg, 'rect', { x: x - 8, y: 42.5, width: 16, height: 11, rx: 4, fill: 'none', stroke: '#2b2d36', 'stroke-width': 1.6 });
        ligne('M48 47H52', '#2b2d36', 1.6);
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
