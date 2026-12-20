# Omnibrush V0.5a

Créez des empreintes en niveaux de gris pour la peinture numérique et la sculpture. Les réglages restent modifiables dans le fichier projet.

## ▶ Lancer Omnibrush

1. Sur GitHub, choisissez **Code → Download ZIP** ou téléchargez l’archive de la version.
2. Faites **Extraire tout**. Ouvrez le dossier extrait.
3. Double-cliquez sur **Omnibrush.html**. Si votre système vous demande une application, choisissez un navigateur récent pour ordinateur.

Tout est intégré au fichier HTML. Vous pouvez le déplacer seul. Aucun compte, serveur ou gestionnaire de paquets à installer. L’aperçu du code sur GitHub ne lance pas l’application.

Pour passer au français, ouvrez **Settings → Language → Français**.

## Votre première empreinte en cinq minutes

1. **Choisissez une base.** Dans Presets, recherchez Hex Bolt et cliquez sur la vis. Pour partir de zéro, utilisez New puis Primitives. Cliquer sur une primitive ajoute un calque au projet.
2. **Personnalisez-la.** Dans Quick, modifiez la longueur de la fente. Sélectionnez le calque Polygon dans la liste pour régler la forme de la tête. Ctrl+Z ou Cmd+Z annule la dernière modification.
3. **Organisez les calques.** Dans Layers, déplacez une ligne jusqu’au trait coloré ou utilisez les flèches. L’œil masque le calque. La liste à côté du nom change son mode de fusion. Le bouton ••• ouvre ses commandes. Dans la pile, les modificateurs s’appliquent du haut vers le bas.
4. **Adoucissez les contours.** Dans Finish, ajoutez Blur. Vérifiez le relief dans Relief puis revenez à Alpha. Pour éditer une plante, Curve montre la source seule. Move rétablit le rendu complet.
5. **Essayez le brush.** Dans Test stroke, cliquez sur Clear et tracez une courbe. Ajustez Size, Spacing et Flow. Ces réglages servent à la simulation. Seule l’empreinte est exportée.
6. **Exportez.** Choisissez Export, le logiciel cible et la résolution. Vérifiez la polarité. Cochez ZIP with recipe pour récupérer l’image et le projet éditable ensemble.

| Destination | Réglage initial | Dans le logiciel cible |
|---|---|---|
| Photoshop | PNG 8 bits inversé | Ouvrez l’image et définissez une forme prédéfinie. Le blanc correspond au fond. |
| Substance Painter | PNG 16 bits | Importez comme Alpha et testez sur un matériau. |
| ZBrush | TIFF gris 16 bits | Importez depuis Alpha puis testez le relief avec ZAdd ou ZSub. |

### Garder votre travail

**Save** télécharge une recette .omnibrush.json. **Open** la rouvre. Vérifiez le téléchargement avant de fermer la page. **My brushes** conserve des copies dans le navigateur. Un brouillon peut être proposé à la réouverture. Le stockage local dépend du navigateur et peut disparaître en navigation privée ou après nettoyage. Sauvegardez vos projets importants sur disque.

Si le rendu est noir, vérifiez la visibilité et l’opacité des calques. Essayez Maximum sur le premier calque visible. Si le rendu ralentit, baissez Preview à 256 px. La résolution d’export reste indépendante.

## English quick start

Extract the ZIP, then double-click **Omnibrush.html** in the extracted folder. Use a recent desktop browser. No installation required. Pick a preset, adjust Quick controls, arrange Layers, then open Test stroke. Export an alpha and enable ZIP with recipe to keep an editable copy. Save downloads a project file. Open loads it again. Keep important projects on disk.

## Contenu

- [examples](examples/) contient huit exemples PNG utilisables directement.
- [docs](docs/) regroupe les notes de version, les tests et le protocole pour les artistes.
- [developer](developer/) contient les sources, les recettes et les tests automatisés. Ce dossier est facultatif pour utiliser l’application.
# Omnibrush_Tool
