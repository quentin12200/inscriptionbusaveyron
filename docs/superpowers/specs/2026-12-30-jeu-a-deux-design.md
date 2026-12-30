# Jouer à deux : un·e camarade invité·e dans la partie

## Pourquoi
Le jeu sert à la formation à la syndicalisation. À deux, on voit que le syndicat n'est pas l'affaire d'une seule personne.

## Ce qui est décidé
- Au départ, l'hôte choisit « Jouer à deux » et envoie un lien. Une seule personne invitée.
- L'invité·e est un·e syndiqué·e de base de Korvane : un prénom, un service. Sa carte compte.
- Il ou elle parle aux collègues, répond aux demandes des syndiqué·es, fait campagne dans les services.
- Démocratie : une assemblée (et la signature d'un accord) ne se tient que si les deux sont d'accord. Chacun peut la proposer ; qui la propose l'anime.
- Qui prend la tête d'une section : un nom proposé, l'autre accepte ou non. Seules les personnes du service sont proposées.
- Le bureau du syndicat (secrétaire général·e, politique financière) se choisit de la même façon, un poste après l'autre.
- Les autres actions (tracts, collecte, manifestation, campagne) se lancent chez l'hôte.
- Version de test seulement, jusqu'à validation.

## Comment
- La partie reste chez l'hôte. L'autre appareil demande, l'hôte applique les règles (`duo.js`, sans écran) et renvoie des fenêtres faites de texte seul.
- `reseau.js` : PeerJS 1.5.5 (service public gratuit, sans clé), chargé depuis jsDelivr avec son empreinte, uniquement quand on joue à deux.
- `hote.js` et `invite.js` : les deux rôles à l'écran.
- La même personne abordée des deux côtés ne compte qu'une fois.

## Approches envisagées
1. **Retenue** : liaison directe entre les deux appareils, l'hôte fait foi. Rien à héberger.
2. Un serveur de jeu : plus fiable sur mobile, mais un service à héberger et à payer.
3. Passer l'appareil à tour de rôle : aucun réseau, mais on ne joue pas vraiment ensemble.

## Limites connues
- L'hôte doit garder son jeu à l'écran : en arrière-plan, un téléphone suspend la page.
- La liaison peut échouer sur certains réseaux mobiles.
- Le service de mise en relation et les relais voient les adresses IP. Aucun compte, aucun cookie.
- Qui détient le lien peut prendre la place tant qu'elle est libre.

## Étendu à quatre joueurs (demande du 30/12/2026)
- Un seul lien, jusqu'à trois invité·es. Un prénom déjà pris reçoit un numéro.
- Assemblées et noms : la majorité de celles et ceux qui jouent ; qui propose vote pour. À deux, il faut donc les deux ; à quatre, trois voix.
- Une place libérée se reprend sans nouvelle carte.
- Les messages écrits vont aux joueurs voisins.

## Hors de cette version
Plus de quatre joueurs, rôles d'élu·e ou de chef, vue union locale à plusieurs.
