# Réalisation

- Liste des plans : face caméra (cadre, lumière de fenêtre, micro-cravate), plans de coupe, captures d'écran à enregistrer.
- Habillage de série : générique de 3 s, bandeaux de titre, chapitres à l'écran, transitions en volet — produits par le studio vidéo `design/studio/` (scènes JSON, standard v3).
- Montage : couper tout ce qui n'apprend rien ; un changement de plan toutes les 5 à 8 s ; sous-titres incrustés pour les Shorts, fichier de sous-titres pour la vidéo longue.
- Shorts : 3 ou 4 extraits de 20 à 45 s, chacun avec son accroche et sa conclusion, recadrés 9:16.
- Mise en ligne : `node scripts/growth/youtube.mjs televerser --fichier … --titre … --description … --miniature …` téléverse en PRIVÉ ; Max relit et publie.
