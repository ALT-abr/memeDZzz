=========================================
  memeDZ — Ajouter tes propres vidéos !
=========================================

memeDZ fonctionne immédiatement avec 20 vidéos animées intégrées (2 packs de 10 vidéos).
Tu peux aussi utiliser tes propres clips MP4 ou WebM (durée 3 à 10 secondes max) :

1. Place tes fichiers vidéo dans ce dossier (ex : videos/meme01.mp4)
   et éventuellement une image d'aperçu (ex : videos/meme01.jpg).
2. Ouvre le fichier js/data.js.
3. Dans l'objet de la vidéo correspondante, renseigne :
     videoUrl: "videos/meme01.mp4",
     posterUrl: "videos/meme01.jpg", // optionnel
     duration: 6.5,                  // durée totale en secondes (entre 3 et 10)
     pauseAt: 3.4,                   // moment exact (en secondes) où la vidéo se met en pause
     choices: ["Choix A", "Choix B", "Choix C", "Choix D"],
     correctIndex: 1                 // index de la bonne réponse (0, 1, 2 ou 3)

Si videoUrl est vide ou introuvable, memeDZ bascule automatiquement sur sa vidéo
animée intégrée (Canvas HD + son) pour que le jeu ne plante jamais !
