# V0.5 • Journal de validation et limites connues

## Résultats

- Suite de référence passée sur la V0.4 puis sur la V0.5. Les 60 recettes originales ont conservé leurs indices. Les fichiers JSON du dossier recipes ont été régénérés pour la version 2 du moteur. 60/60 identiques aux recettes intégrées à 128, 39/39 recettes historiques rendues en mode ancien à 128 identiques à la V0.3. Les fichiers de la V0.4 fournie sont restés intacts.
- 286/286 tests masquer ou désactiver comparés au retrait. L’érosion de Damaged Plate reste neutre à 96 px par arrondi. 317 valeurs alternatives sondées, résultats dans probe.json. Les trois alertes de probe.cjs sont expliquées ci-dessous. Le script teste aussi un bitmap synthétique de 1 px.
- 60 rendus à 512, 60 à 2048 et quatre à 4096 sans valeur hors plage. Relevés sur la révision moteur avant extension bitmap et raccords, inactifs sur les recettes de référence. Les huit recettes Studio supplémentaires ont été testées à 512. Voir *.jsonl. Le chargement du banc via new Function diffère de eval dans l’audit. Aucune conclusion de gain matériel ou de performance universelle. Temps hors dialogue, encodage et accès disque.
- Vérification Pillow indépendante sur les rampes PNG8, PNG16 et TIFF16 dans les deux polarités. Les niveaux correspondent exactement. Import PNG16 sur une rampe complète de 65 536 valeurs et rejet d’un fichier CRC corrompu via verify.cjs. ZIP Studio contrôlé par unzip.
- Chrome via serveur local, puis HTML autonome servi par HTTP. Hex Bolt, touche de curseur 0,390 → 0,391, état modifié, restauration du brouillon, essai du trait, profil ZBrush, téléchargement TIFF 2048. Blocage entre les deux dialogues corrigé et retesté. Recette Rake, essai, Photoshop, inversion et limitation de taille, téléchargement ZIP. L’évènement de téléchargement a été observé. Les contrôles de contenu portent sur les fichiers générés par les mêmes encodeurs sous Node.
- En attente de vérification sur poste utilisateur, surtout double-clic file:// Windows, tailles d’écran extrêmes, stylet physique, navigation 100 % clavier, imports dans les DCC, stress de 100 mutations et observations humaines. Aucun délai d’apprentissage humain mesuré.

## Suivi du registre et changements

| Tickets | État, interventions et contrôles restants |
|---|---|
| 01 | Édition isolée de la source. Vérifier les gestes, le zoom et la sortie du mode avec les participants. |
| 02, 03, 21, 22 | Surface triangulée et profils dentés, nuance de touffe et subdivision selon la résolution. Zéro pixel noir enclavé sur Hazel et Oak Leaf à 256, 512 et 2048. Les bords de feuilles n’ont pas encore de suréchantillonnage dédié. |
| 04 | Deux translations adjacentes opposées se compensent dans la pile, vérifié par verify.cjs. Deux rasters déjà découpés perdent toujours leur contenu hors cadre, d’où l’alerte de la sonde brute. Transformations mixtes et étapes intermédiaires encore limitées au cadre. |
| 05 | Contrôle directionnel subpixel, erreur moyenne à 45° et 1e-6 inférieure à 1e-5. Transition vers le grand rayon à vérifier visuellement. |
| 06, 07, 18 | Graines globales, contrôles ID, profil, champs et duplication de source. Sondes d’entrée invalides passées. Pas de réparation automatique de projets ambigus. |
| 08, 09 | Sélection après suppression et réorganisation, annulation depuis sliders. Valider les longues sessions et l’édition des champs numériques. |
| 10–12 | Rejet des réponses obsolètes, surveillance du worker de prévisualisation, vignettes asynchrones. Reste à tester les coupures de workers et à prioriser uniquement les cartes visibles. |
| 13 | Morphologie par file monotone et approximation du grand flou en trois passes séparables. Rendus mesurés, consommation mémoire de sessions longues à profiler. |
| 14–16 | Progression finale après les effets, annulation, profils, récupération, confirmation et aperçu de fichier. Tester les annulations rapides et les quotas. Save indique une demande de téléchargement, le navigateur ne confirme pas l’écriture effective. |
| 17, 19, 20 | Conventions existantes conservées. Miroir double sans original produit trois réflexions. Multiply sur fond noir donne zéro et un avertissement dans Layers. L’angle du polygone vise la normale au côté. Ces deux conventions expliquent les deux autres alertes des sondes. |
| 23, 24 | Finition globale éditable, cadrage, histogramme et avertissement de bord ou d’uniformité sur aperçu. |
| 25 | Sélection de preset atténuée après modification. L’identité de la vignette dépend encore du nom. |

## Périmètre du pilote

- Quick expose jusqu’à six paramètres directs du calque actif. Layers conserve la pile. L’interface principale est EN/FR avec certains noms et messages techniques en anglais. Le redimensionnement libre des panneaux et les macros multi-calques restent à faire.
- Le test de trait utilise les empreintes à la résolution de prévisualisation, en blanc sur noir. Relief est un éclairage fixe. Repeat répète le résultat 3 × 3. Finish > Blend tile edges effectue un mélange progressif par décalage d’une demi-période. Il peut créer des doubles motifs. Les générateurs et filtres ne sont pas tous intrinsèquement périodiques.
- Image layer accepte PNG 8, PNG16 gris non entrelacé et JPEG, pour 4 mégapixels cumulés. La position et les échelles recadrent dans le carré. Les données sont incorporées au JSON. La mémoire et la latence augmentent avec les grandes images. Test JPEG et sélecteur système à compléter.
- Six variations de graine sur les recettes aléatoires. Le stockage local conserve les copies. Les tags, favoris, verrous par paramètre et l’export simultané d’une série de variantes restent à développer. Le ZIP individuel regroupe la recette et son alpha.
- Les objectifs UX et le seuil de cinq minutes seront évalués pendant le pilote. Voir protocole joint. Aucun résultat de test humain n’est supposé.
