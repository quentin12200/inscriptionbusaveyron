/**
 * Boutons de partage du compte à rebours sur les réseaux sociaux
 * Le message reprend le nombre de jours restants avant le 1er décembre
 */
document.addEventListener('DOMContentLoaded', function() {
    // On partage toujours la page d'inscription
    // « ?v=4 » oblige les réseaux à recharger l'aperçu (même numéro que og:url dans index.html)
    const url = 'https://inscriptioncgtbusaveyron.vercel.app/?v=4';

    // Date du calendrier à Paris, en nombre de jours, pour compter « demain » et « aujourd'hui »
    function jourAParis(instant) {
        const morceaux = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(instant).split('-');
        return Date.UTC(+morceaux[0], +morceaux[1] - 1, +morceaux[2]) / 86400000;
    }

    function message(cible) {
        const jours = jourAParis(cible) - jourAParis(Date.now());
        let accroche;
        if (jours >= 2) accroche = '⏳ J-' + jours + ' avant la mobilisation du mardi 1er décembre !';
        else if (jours === 1) accroche = '⏳ C\'est demain : mobilisation le mardi 1er décembre !';
        else if (jours === 0) accroche = '📣 C\'est aujourd\'hui : tous mobilisés le 1er décembre !';
        else return 'Retrouve les bus CGT Aveyron pour les mobilisations :';
        return accroche + ' ✊ Manifestation à Rodez, 14h30, Mail de Bourran. ' +
            'Départs collectifs (bus et covoiturage) depuis Decazeville, Saint-Affrique et Villefranche-de-Rouergue :';
    }

    document.querySelectorAll('.partage').forEach(function(bloc) {
        const cible = new Date(bloc.dataset.cible).getTime();
        const confirmation = bloc.querySelector('.partage-confirmation');
        const natif = bloc.querySelector('.partage-natif');

        // Bouton « Partager » du téléphone (Messenger, Instagram, SMS…) quand il existe
        if (navigator.share) natif.hidden = false;

        function liens() {
            const texte = message(cible);
            const t = encodeURIComponent(texte);
            const u = encodeURIComponent(url);
            return {
                facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
                whatsapp: 'https://wa.me/?text=' + t + '%20' + u,
                x: 'https://x.com/intent/post?text=' + t + '&url=' + u,
                telegram: 'https://t.me/share/url?url=' + u + '&text=' + t,
                email: 'mailto:?subject=' + encodeURIComponent('Mobilisation du 1er décembre : départs collectifs CGT Aveyron') +
                    '&body=' + t + '%0A%0A' + u,
                texte: texte
            };
        }

        function confirmer(texte) {
            confirmation.textContent = texte;
            confirmation.classList.add('visible');
            clearTimeout(confirmer.minuterie);
            confirmer.minuterie = setTimeout(function() {
                confirmation.classList.remove('visible');
            }, 2500);
        }

        bloc.querySelectorAll('[data-reseau]').forEach(function(bouton) {
            bouton.addEventListener('click', function(e) {
                const reseau = bouton.dataset.reseau;
                const l = liens();
                if (reseau === 'natif') {
                    navigator.share({ title: document.title, text: l.texte, url: url }).catch(function() {});
                } else if (reseau === 'copier') {
                    const contenu = l.texte + ' ' + url;
                    const ok = function() { confirmer('Message copié ! Colle-le où tu veux.'); };
                    if (navigator.clipboard) {
                        navigator.clipboard.writeText(contenu).then(ok, function() { window.prompt('Copie ce message :', contenu); });
                    } else {
                        window.prompt('Copie ce message :', contenu);
                    }
                } else {
                    // Lien calculé au moment du clic pour avoir le bon nombre de jours
                    bouton.href = l[reseau];
                    if (reseau === 'facebook') {
                        e.preventDefault();
                        window.open(bouton.href, 'partage-facebook', 'width=600,height=500');
                    }
                }
            });
        });
    });
});
