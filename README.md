# Death March - Générateur de contrats

Écrit un contrat de monstre complet : l'annonce à montrer aux joueurs et la fiche secrète du MJ.

## Installation
Dans **Modules additionnels → Installer un module**, coller l'URL du manifeste :

```text
https://github.com/SlymZCore/dm-contrats/releases/latest/download/module.json
```

1. Relance le monde, puis active « Death March - Générateur de contrats ».
2. Onglet Journaux : bouton « Contrat de monstre ». Ou clic droit sur un monstre dans l'onglet Acteurs : « Écrire un contrat ».
3. En macro : `game.modules.get("dm-contrats").api.open()`

## Utilisation
- Tout est tiré au hasard, ou choisi : monstre, type de contrat (la liste dépend du monstre), demandeur, paiement, retournement, nom du monstre, lieu.
- Beaucoup de demandeurs ignorent ce qui les menace : l'annonce parle alors d'une « bête » ou d'une « créature ». La fiche du MJ montre toujours le vrai monstre, avec son portrait. « Nom du monstre dans l'annonce » permet d'imposer l'un ou l'autre.
- **Montrer aux joueurs** ouvre l'affiche chez eux et leur laisse le journal en lecture.
- **Enregistrer au journal** crée l'annonce (dossier « Contrats ») et la fiche secrète (dossier « Contrats (secrets du MJ) »), invisibles des joueurs.
- **Punaiser sur la scène** utilise les parchemins du système, qui n'affichent que le texte : le dessin n'y figure pas.

## À savoir
- Au hasard : environ 1 contrat sur 8 cache un retournement, et 1 demandeur sur 5 paie mal ou pas du tout.
- La prime part de la valeur « bounty » de la fiche du monstre, selon les moyens du demandeur.
- Le dessin part des illustrations détourées du système, sinon de l'image de la fiche. Il représente le monstre annoncé, jamais le vrai.
- Le tirage au hasard ignore les humanoïdes et les monstres sans prime ; ils restent disponibles dans la liste.
- L'écriture manuscrite dépend des polices installées chez chaque joueur (Segoe Print, Ink Free…).
- Comme pour tout journal Foundry, un joueur qui fouille la console du navigateur peut retrouver un document caché.

Tests : `node --test "tests/*.test.mjs"`
