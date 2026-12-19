# Home Studio · SEQNCE

Tableau de bord personnel d'Alex (PC), style rétro 70s.

- `index.html` : la page (météo Open-Meteo, Espace Pro, Instagram, LinkedIn).
- Boutons « Projets » et « Tournage » (en-tête) : missions par client et étape (dérush → livré), check-list avant tournage qui s'ouvre seule la veille et le jour d'un tournage de l'agenda (lu via Espace Pro) et se remet à zéro après.
- Bouton « 🎬 Tournage » : fenêtre plein écran avec le dossier de tournage façon planche (brief, outline par scène, plans en colonnes avec croquis, look & feel, matériel), modèles Storyboard et Shotlist, galerie de modèles, et lien vers la check-list. « + Nouveau dossier » : Claude (`claude-sonnet-5-5`, code dans `tournage/`) remplit la planche à partir d'un court formulaire, avec uniquement les LUT et le matériel déclarés, et une référence Eyecandy par plan (liens vers eyecannndy.com, aucune image copiée). Dossiers enregistrés dans le navigateur du PC ; la clé API Claude se colle dans « ⚙ Claude » et reste dans ce navigateur.
- `data/today.json` et `data/stats.json` : écrits chaque matin par une tâche planifiée Claude à partir de Metricool (publications du jour, abonnés Instagram @seqnce_studio et YouTube).
- Les clés (Espace Pro, Instagram) restent dans le navigateur du PC (Réglages), jamais dans ce dépôt.
- `dashboard/` : le dashboard Bordeaux crème (copie de l'artifact Claude « Home Studio · dashboard »), installable comme appli Windows. La génération des dossiers utilise la clé Claude collée dans « ⚙ Claude » du hub.

En ligne : https://alexandrepey.github.io/home-studio/ · dashboard : https://alexandrepey.github.io/home-studio/dashboard/
