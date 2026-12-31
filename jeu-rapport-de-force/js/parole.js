// Se parler quand on joue à plusieurs : côte à côte, des messages écrits, affichés en bulle
// au-dessus de la tête. Rien n’est gardé ni enregistré : les mots vont d’un appareil à l’autre.

const PORTEE = 5;       // mètres : « à côté »
const LONGUEUR = 120;
const RAPIDES = ['Salut camarade !', 'On y va ensemble ?', 'Tu en penses quoi ?', 'D’accord avec toi', 'Pas d’accord, on en discute', 'Attends-moi'];

// Ce qui vient de l’autre appareil n’est qu’un texte court, jamais autre chose
export const nettoyerParole = (t) => String(t ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LONGUEUR);

export function creerParole({ ui, foule, etat, autres, envoyer, bulle, placer, placerBouton }) {
    const $ = (id) => document.getElementById(id);
    const bouton = $('b-parler'), boite = $('parole'), champ = $('p-texte');
    const dites = new Map(); // un prénom (« » : moi) → { e, vie }

    const ecart = (a) => Math.hypot(a.ag.x - foule.joueur.x, a.ag.z - foule.joueur.z);
    const voisins = () => autres().filter((a) => ecart(a) < PORTEE).sort((a, b) => ecart(a) - ecart(b));
    const titre = (v) => (v.length > 1 ? 'Parler aux camarades' : `Parler à ${v[0].nom}`);

    function montrer(qui, texte) {
        dites.get(qui)?.e.remove();
        const e = bulle('parole');
        e.textContent = texte;
        dites.set(qui, { e, vie: 7 });
    }

    function fermer() {
        if (boite.hidden) return;
        boite.hidden = true;
        champ.value = '';
        champ.blur();
    }

    function ouvrir() {
        const v = voisins();
        if (!v.length || ui.bloque || etat.pause) return;
        $('p-titre').textContent = titre(v);
        boite.hidden = false;
        // Sur un ordinateur on écrit tout de suite ; sur téléphone le clavier attend qu’on le demande
        if (!document.body.classList.contains('tactile')) champ.focus();
    }

    function dire(brut) {
        const texte = nettoyerParole(brut);
        if (!texte) return;
        if (!autres().some((a) => ecart(a) <= PORTEE + 3)) ui.message('Trop loin pour vous entendre : rapprochez-vous.');
        else { envoyer(texte); montrer('', texte); }
        fermer();
    }

    $('p-rapides').replaceChildren(...RAPIDES.map((r) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = r;
        b.addEventListener('click', () => dire(r));
        return b;
    }));
    $('p-form').addEventListener('submit', (e) => { e.preventDefault(); dire(champ.value); });
    $('p-fermer').addEventListener('click', fermer);
    bouton.addEventListener('click', () => { bouton.blur(); ouvrir(); });
    // Écrire ne doit ni faire marcher ni déclencher les raccourcis
    boite.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.code === 'Escape') fermer(); });

    return {
        ouvrir,
        entendre(brut, de) {
            const texte = nettoyerParole(brut), liste = autres();
            const a = liste.find((x) => x.nom === de) || liste[0];
            if (!texte || !a) return;
            montrer(a.nom, texte);
            // En plus de la bulle : lisible même si une fenêtre est ouverte
            ui.message(`🗨️ ${a.nom} : ${texte}`, 'parole');
        },
        maj(dt) {
            const v = voisins();
            const possible = v.length > 0 && !ui.bloque && !etat.pause && etat.lance;
            if (possible) bouton.textContent = `🗨️ ${titre(v)}`;
            bouton.hidden = !possible || !boite.hidden;
            placerBouton(bouton, possible ? v[0].ag : null);
            if (!boite.hidden && (ui.bloque || etat.pause)) fermer();
            for (const [qui, d] of dites) {
                d.vie -= dt;
                const tete = qui ? autres().find((a) => a.nom === qui)?.ag : foule.joueur;
                if (d.vie <= 0 || !tete) { d.e.remove(); dites.delete(qui); continue; }
                // La mienne un cran plus haut : côte à côte, les deux se lisent
                placer(d.e, tete.x, qui ? 3 : 4, tete.z);
            }
        }
    };
}
