# OMNIBRUSH V0.5 — Fiche de bêta humaine

À remettre avec la **V0.5**, une fois les corrections P0 et les tests techniques validés. Ce protocole mesure l'utilisabilité ; il ne présuppose pas que les tâches réussiront.

## Pour le modérateur

- Recruter 6–10 personnes par cycle : artistes 2D (Photoshop/Krita), artistes 3D (ZBrush), texturing (Painter) et environnement/foliage ; inclure des novices en procédural et des habitués. Les résultats qualitatifs ne sont pas représentatifs de toute l'industrie.
- Session individuelle de 35–55 min. Installer la version et vérifier la possibilité d'exporter, sans démontrer le workflow principal. Ne pas intervenir sauf blocage ; noter toute aide donnée.
- Demander le consentement avant de capturer l'écran, la voix ou les fichiers. Utiliser uniquement des images autorisées. Aucun envoi automatique de télémétrie.
- Faire les tâches dans l'ordre U01, U03, U04, U07 puis choisir parmi les tâches métier selon le profil. Ne proposer U05, U06 ou U09 que si les fonctions correspondantes ont effectivement été livrées.
- Pendant la tâche, noter temps de réflexion, temps d'attente moteur, clics, hésitations, erreurs, degré d'aide et résultat. Après chaque tâche, poser la SEQ : « Globalement, cette tâche était-elle facile ou difficile ? » (1 très difficile, 7 très facile).
- Après la première vague, corriger S0/S1 et retester sur de nouvelles personnes.

## Pour le participant

Nous testons le logiciel et non vos compétences. Pensez à voix haute. Utilisez vos habitudes et dites si vous ne trouvez pas une action. Vous pouvez arrêter à tout moment. Si vous êtes bloqué, expliquez ce que vous cherchez avant de demander de l'aide.

Identifiant anonyme :  
Date / build :  
OS, RAM, CPU, taille écran, navigateur :  
Souris / stylet :  
Métier / logiciels et versions :  
Expérience DCC et outils procéduraux (débutant, habitué, expert) :  

### Tâches (sans mode d'emploi)

| ID | Mission | Résultat demandé |
|---|---|---|
| U01 | Crée une empreinte de vis à six pans avec un léger adoucissement et exporte-la. | Image carrée 1024 px, utilisable comme alpha. Chronométrer du premier affichage au téléchargement, personnalisation et essai du trait inclus. Cible inférieure à 300 secondes sans aide. |
| U02 | Crée une empreinte d'usure irrégulière pour une plaque métallique. | Composition reconnaissable ; texture fine et une fissure distincte. |
| U03 | Reprends une feuille et déforme sa courbure. Déplace ensuite la feuille, change l'ordre de deux effets, compare et annule une modification. | Forme et poignées cohérentes ; récupération de l'état attendu. |
| U04 | Crée deux formes superposées, change leur ordre et masque temporairement un calque, puis reviens au résultat complet. | Composite final conforme, aucune perte. |
| U05 | Crée plusieurs variantes d'une même empreinte en conservant sa forme générale. | Trois variantes distinctes reproductibles. |
| U06 | Fabrique une pointe d'encre sèche et essaie-la comme une succession d'empreintes sur un trait courbé. | Motif exploitable, identification d'une répétition ou de trous gênants. |
| U07 | Sauvegarde un projet au milieu du travail, ferme l'application puis rouvre ton projet et continue, sans perdre les modifications. | Recette récupérée et éditable. |
| U08 | Crée une alpha de pores, écailles ou ornement et utilise-la sur ton modèle 3D habituel. | Import conforme dans Painter ou ZBrush et relief attendu. Pour 2D, utiliser Photoshop/Krita sur une image de test. |
| U09 | À partir d'une image que tu as le droit d'utiliser, produis une empreinte recadrée puis exporte-la. | Alpha propre, éditable et importable. |

### Journal du modérateur

| ID | Finie sans aide / avec aide / non | Temps actif | Attente | Clics | Erreur(s)/hésitations | SEQ 1–7 | Fichier résultat |
|---|---|---|---|---|---|---|---|
| U01 | | | | | | | |
| U02 | | | | | | | |
| U03 | | | | | | | |
| U04 | | | | | | | |
| U05 | | | | | | | |
| U06 | | | | | | | |
| U07 | | | | | | | |
| U08 | | | | | | | |
| U09 | | | | | | | |

Pour U08 : logiciel/version, profil d'export, format, dimensions, profondeur, polarité, étapes d'import, anomalie éventuelle, capture avec consentement.

### Débriefing du participant

1. Quel serait ton prochain usage concret d'Omnibrush ?
2. Qu'est-ce qui t'a ralenti ou fait hésiter ?
3. Qu'est-ce qui te ferait abandonner cet outil ?
4. Quel réglage t'a manqué ? Peux-tu décrire le résultat que tu cherchais plutôt que le nom de la feature ?
5. As-tu confiance en la sauvegarde et l'export ? Pourquoi ?
6. Si tu pouvais conserver une seule fonction, laquelle ?

## Fiche anomalie (une par problème)

- ID / build / date :
- Gravité : S0 perte, crash, fichier invalide ; S1 tâche bloquée ; S2 erreur récupérable/lenteur ; S3 préférence.
- Fréquence :
- Projet/recette, seed et fichier minimal (avec autorisation) :
- Étapes exactes :
- Attendu :
- Observé :
- Console, capture, export contrôlé :
- Contournement :
- Critère d'acceptation :
- Statut / vérifié sur build :

## Feu vert provisoire avant bêta élargie

Aucun S0 ou P0 non résolu ; U01 réussi sans aide par au moins 80 % des volontaires (7/8 si huit participants), U03/U07 sans perte pour tous ; U02/U06 résultat acceptable ≥75 % des participants concernés et SEQ médiane ≥5/7. Valider physiquement au moins un import dans chacun des logiciels visés (Photoshop, Painter, ZBrush) avant d'en promettre la compatibilité effective. Ce sont des cibles produit, non des résultats ou des normes. Adapter après le pilote et consigner les décisions.
