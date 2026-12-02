window.MEMEDZ_DATA = {
  hoverQuotes: [
    "Prêt à tester ta culture meme ? 🔥",
    "Clique si t'oses... 💀",
    "10 vidéos, 0 pitié ! 😂",
    "Wesh clique déjà ! 🇩🇿",
    "Attention : fous rires garantis 🚨",
    "Ton cerveau est-il certifié DZ ? 🧠",
    "BA333 ! Lance la partie ! ⚡",
    "No cap, tu vas perdre à la 3ème 🤡"
  ],

  hoverStickers: [
    "😂", "💀", "🔥", "🇩🇿", "🤡", "⚡", "👑", "💥",
    "WESH?!", "SAHHA!", "NANI?!", "BA333!", "CHOUF!", "NO CAP", "YEMMA!"
  ],

  correctMessages: [
    { title: "SAHHA ! 🔥", sub: "T'as le vrai flair DZ !" },
    { title: "BINGO ! 💯", sub: "Cerveau certifié 100% Meme !" },
    { title: "LÉGENDE ! 👑", sub: "Tu l'as vu venir à 10 km !" },
    { title: "T'ES CHAUD ! ⚡", sub: "Rien ne t'arrête aujourd'hui !" },
    { title: "GÉNIE DU NET ! 🧠", sub: "Respect éternel, frère !" },
    { title: "MASTERCLASS ! 🎯", sub: "Direct dans la lucarne !" }
  ],

  wrongMessages: [
    { title: "AÏE AÏE AÏE ! 💀", sub: "La claquette mentale vient de passer..." },
    { title: "HCHOUMA ! 😂", sub: "C'était presque ça... enfin non." },
    { title: "RATÉ ! 🤡", sub: "Le Wi-Fi de ton cerveau a coupé !" },
    { title: "OUCH ! 💥", sub: "Même le chat l'avait deviné !" },
    { title: "PAS DU TOUT ! 💨", sub: "On efface et on fait comme si de rien..." },
    { title: "CATASTROPHE ! 🚨", sub: "Retourne réviser tes memes !" }
  ],

  endTiers: [
    {
      min: 0,
      max: 2,
      rank: "TOURISTE DU NET 🧳",
      emoji: "🤡",
      animMode: "chaos",
      title: "Allô ? T'as Internet chez toi ?",
      message: "T'as réussi l'exploit de presque tout rater ! On t'envoie une box fibre et un stage intensif de memes DZ en urgence. Courage champion(ne) 💀😂"
    },
    {
      min: 3,
      max: 4,
      rank: "PING 999 MS 📶",
      emoji: "🐢",
      animMode: "wobble",
      title: "Ça charge encore...",
      message: "Ton radar à memes lag un peu ! Redémarre le modem, bois un bon café bien serré et retente ta chance — tu peux faire beaucoup mieux ! ☕😅"
    },
    {
      min: 5,
      max: 6,
      rank: "APPRENTI MEMEUR 🕶️",
      emoji: "😎",
      animMode: "party",
      title: "Pas mal du tout !",
      message: "T'as la moyenne officielle du quartier ! Encore deux ou trois scrolls nocturnes à 3h du matin et tu passes en Ligue des Champions des memes ! 🔥"
    },
    {
      min: 7,
      max: 8,
      rank: "BOSS DU QUARTIER 🦅",
      emoji: "🔥",
      animMode: "fireworks",
      title: "SAHHA ! Gros niveau !",
      message: "Franchement respect ! T'as le timing comique dans le sang. Encore un petit effort et on t'installe une statue sur la place du village ! 🇩🇿⚡"
    },
    {
      min: 9,
      max: 10,
      rank: "LÉGENDE ABSOLUE DZ 👑",
      emoji: "👑",
      animMode: "legend",
      title: "INCROYABLE ! MAÎTRE SUPRÊME !",
      message: "Arrêtez tout ! On a trouvé le PDG officiel de memeDZ ! T'as deviné chaque punchline avant même qu'elle existe. Chapeau bas, légende vivante ! 🏆🎉"
    }
  ],

  packs: [
    {
      id: "pack-dz-classics",
      name: "Spécial DZ & Quotidien",
      badge: "🇩🇿 CLASSIQUE",
      description: "10 situations cultes 100% DZ : la daronne, le café, le foot, le clandé et la fibre !",
      videos: [
        {
          id: "dz-01",
          title: "Le Verre Cassé à la Maison",
          tag: "MAISON DZ",
          duration: 6.5,
          pauseAt: 3.4,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toi (en panique)",
          setupText: "« Yemma... j'ai cassé un verre dans la cuisine... »",
          setupSpeech: "Yemma, j'ai cassé un verre dans la cuisine",
          punchlineSpeaker: "Yemma (regard laser)",
          punchlineText: "« BOUUGE PAS ! J'ARRIVE AVEC LA CLAQUETTE ! »",
          punchlineSpeech: "Bouge pas, j'arrive avec la claquette !",
          choices: [
            "T'inquiète mon fils, c'est pas grave !",
            "BOUGE PAS ! J'ARRIVE AVEC LA CLAQUETTE !",
            "Achète-en un autre sur Internet.",
            "C'est le chat qui l'a fait, non ?"
          ],
          correctIndex: 1,
          scene: {
            type: "kitchen",
            bg1: "#2A1228",
            bg2: "#6B1D3B",
            accent: "#FF3B6B",
            charRole: "yemma",
            prop: "slipper",
            setupMood: "suspense",
            punchMood: "rage"
          }
        },
        {
          id: "dz-02",
          title: "Le Café du Quartier",
          tag: "EL QAHWA",
          duration: 6.2,
          pauseAt: 3.2,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Client optimiste",
          setupText: "« Serveur ! Un express bien serré... et le code Wi-Fi SVP ? »",
          setupSpeech: "Serveur, un express bien serré et le code wifi s'il vous plait ?",
          punchlineSpeaker: "Le Serveur (blasé)",
          punchlineText: "« Le Wi-Fi est en panne depuis 2014, frère ! »",
          punchlineSpeech: "Le wifi est en panne depuis deux mille quatorze frère !",
          choices: [
            "Le Wi-Fi est en panne depuis 2014, frère !",
            "On a la fibre 10 Gigabits gratuite !",
            "Le mot de passe c'est 'bonjour123'.",
            "Tiens, prends mon partage de connexion !"
          ],
          correctIndex: 0,
          scene: {
            type: "cafe",
            bg1: "#1D140E",
            bg2: "#54341F",
            accent: "#FFB800",
            charRole: "waiter",
            prop: "coffee",
            setupMood: "chill",
            punchMood: "deadpan"
          }
        },
        {
          id: "dz-03",
          title: "94ème Minute — Coup Franc",
          tag: "FOOT DZ",
          duration: 7.0,
          pauseAt: 3.7,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Commentateur en sueur",
          setupText: "« 94ème minute ! Coup franc à 25 mètres, il prend son élan... »",
          setupSpeech: "Quatre-vingt-quatorzième minute, coup franc, il prend son élan...",
          punchlineSpeaker: "Tout le quartier en même temps",
          punchlineText: "« OH YA RABI ! ONE TWO THREE VIVA L'ALGÉRIE ! »",
          punchlineSpeech: "Oh ya rabi ! One two three viva l'Algérie !",
          choices: [
            "Belle passe en retrait vers le gardien.",
            "Match nul, rentrons dormir calmement.",
            "OH YA RABI ! ONE TWO THREE VIVA L'ALGÉRIE !",
            "L'arbitre a oublié son sifflet !"
          ],
          correctIndex: 2,
          scene: {
            type: "stadium",
            bg1: "#072617",
            bg2: "#0E6B3E",
            accent: "#00F58C",
            charRole: "fan",
            prop: "ball",
            setupMood: "hype",
            punchMood: "party"
          }
        },
        {
          id: "dz-04",
          title: "Le Contrôle Surprise du Lundi",
          tag: "LYCÉE",
          duration: 6.0,
          pauseAt: 3.1,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Le Prof (sourire machiavélique)",
          setupText: "« Fermez les cahiers ! Sortez une feuille double... »",
          setupSpeech: "Fermez les cahiers, sortez une feuille double !",
          punchlineSpeaker: "L'élève au fond de la classe",
          punchlineText: "« Monsieur, j'ai oublié mon cerveau à la maison ! »",
          punchlineSpeech: "Monsieur, j'ai oublié mon cerveau à la maison !",
          choices: [
            "Chouette, j'ai révisé toute la nuit !",
            "Pouvez-vous rajouter 3 exercices bonus ?",
            "C'est mon moment préféré de la semaine.",
            "Monsieur, j'ai oublié mon cerveau à la maison !"
          ],
          correctIndex: 3,
          scene: {
            type: "classroom",
            bg1: "#0E1F2F",
            bg2: "#1D445E",
            accent: "#00D4FF",
            charRole: "student",
            prop: "paper",
            setupMood: "shock",
            punchMood: "cry"
          }
        },
        {
          id: "dz-05",
          title: "Le Taxi Clandestin (Clandé)",
          tag: "TRANSPORT",
          duration: 6.8,
          pauseAt: 3.5,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Passager écrasé contre la vitre",
          setupText: "« Chauffeur, on est déjà 6 dans la Clio là ! »",
          setupSpeech: "Chauffeur, on est déjà six dans la Clio là !",
          punchlineSpeaker: "Le Chauffeur (imperturbable)",
          punchlineText: "« Serrez-vous un peu, y'a encore la place pour 2 ! »",
          punchlineSpeech: "Serrez-vous un peu, y'a encore la place pour deux !",
          choices: [
            "Vous avez raison, la sécurité avant tout.",
            "Serrez-vous un peu, y'a encore la place pour 2 !",
            "Je vais commander un deuxième taxi pour vous.",
            "On va mettre la clim à fond et s'étendre."
          ],
          correctIndex: 1,
          scene: {
            type: "road",
            bg1: "#1D1B30",
            bg2: "#3B2F63",
            accent: "#FFD600",
            charRole: "driver",
            prop: "wheel",
            setupMood: "squeeze",
            punchMood: "smug"
          }
        },
        {
          id: "dz-06",
          title: "Le Boss Final à 1 PV",
          tag: "GAMING DZ",
          duration: 5.8,
          pauseAt: 3.0,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Gamer à 2h du matin",
          setupText: "« Il reste 1 PV au boss ! Victoire dans 3... 2... PING 9999 MS ! »",
          setupSpeech: "Il reste un point de vie au boss ! Victoire dans trois, deux... ping neuf mille !",
          punchlineSpeaker: "Le Gamer (en larmes)",
          punchlineText: "« REDÉMARRE LE MODEM ! QUI TÉLÉCHARGE UN FILM ?! »",
          punchlineSpeech: "Redémarre le modem ! Qui télécharge un film ?!",
          choices: [
            "REDÉMARRE LE MODEM ! QUI TÉLÉCHARGE UN FILM ?!",
            "Pas grave, je vais lire un livre calme.",
            "Merci Internet pour cette pause méditation.",
            "J'adore perdre sur un écran figé !"
          ],
          correctIndex: 0,
          scene: {
            type: "gaming",
            bg1: "#120A2E",
            bg2: "#3B0D5C",
            accent: "#B84DFF",
            charRole: "gamer",
            prop: "router",
            setupMood: "hype",
            punchMood: "rage"
          }
        },
        {
          id: "dz-07",
          title: "Le Pote « J'arrive dans 5 minutes »",
          tag: "AMITIÉ",
          duration: 6.2,
          pauseAt: 3.2,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toi (après 45 min d'attente)",
          setupText: "« Allô frère, tu m'as dit 5 minutes il y a une heure ! T'es où ?! »",
          setupSpeech: "Allô frère, tu m'as dit cinq minutes il y a une heure ! T'es où ?",
          punchlineSpeaker: "Ton pote (bruit d'eau derrière)",
          punchlineText: "« J'enfile mes chaussettes, j'arrive dans 2 minutes ! »",
          punchlineSpeech: "J'enfile mes chaussettes, j'arrive dans deux minutes !",
          choices: [
            "Je suis devant ta porte depuis 20 minutes.",
            "Désolé, je suis vraiment en retard de 45 min.",
            "J'enfile mes chaussettes, j'arrive dans 2 minutes !",
            "J'ai pris un hélicoptère, j'atterris !"
          ],
          correctIndex: 2,
          scene: {
            type: "phone",
            bg1: "#0B2430",
            bg2: "#165066",
            accent: "#00F5D4",
            charRole: "friend",
            prop: "phone",
            setupMood: "annoyed",
            punchMood: "smug"
          }
        },
        {
          id: "dz-08",
          title: "L'Expert en Pastèque",
          tag: "ÉTÉ DZ",
          duration: 6.4,
          pauseAt: 3.3,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Le vendeur (tape 2 fois sur la pastèque)",
          setupText: "« *TOC TOC* ... Écoute ce son scientifique, mon ami... »",
          setupSpeech: "Toc toc ! Écoute ce son scientifique mon ami...",
          punchlineSpeaker: "Le Vendeur (100% confiant)",
          punchlineText: "« ROUGE COMME LE FEU ! SI ELLE EST BLANCHE, RAMÈNE-LA ! »",
          punchlineSpeech: "Rouge comme le feu ! Si elle est blanche, ramène-la !",
          choices: [
            "Franchement elle a l'air un peu fade.",
            "Prends plutôt des pommes aujourd'hui.",
            "Aucune idée, c'est un coup de poker.",
            "ROUGE COMME LE FEU ! SI ELLE EST BLANCHE, RAMÈNE-LA !"
          ],
          correctIndex: 3,
          scene: {
            type: "market",
            bg1: "#291408",
            bg2: "#703812",
            accent: "#FF5E3A",
            charRole: "vendor",
            prop: "melon",
            setupMood: "chill",
            punchMood: "party"
          }
        },
        {
          id: "dz-09",
          title: "Le DJ du Mariage",
          tag: "SOIRÉE",
          duration: 6.5,
          pauseAt: 3.4,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toute la salle en transe",
          setupText: "« Le drop arrive, tout le monde saute... et PAF plus de son ! »",
          setupSpeech: "Le drop arrive, tout le monde saute et paf, plus de son !",
          punchlineSpeaker: "Le Cousin au micro",
          punchlineText: "« QUI A DÉBRANCHÉ LA PRISE POUR CHARGER SON TÉLÉPHONE ?! »",
          punchlineSpeech: "Qui a débranché la prise pour charger son téléphone ?!",
          choices: [
            "C'est l'heure de la musique classique douce.",
            "QUI A DÉBRANCHÉ LA PRISE POUR CHARGER SON TÉLÉPHONE ?!",
            "Merci à tous, la fête est terminée à 21h.",
            "Le DJ est parti faire un footing."
          ],
          correctIndex: 1,
          scene: {
            type: "party",
            bg1: "#240933",
            bg2: "#69126B",
            accent: "#FF2E93",
            charRole: "dj",
            prop: "plug",
            setupMood: "hype",
            punchMood: "shock"
          }
        },
        {
          id: "dz-10",
          title: "Le Réveil de 7h00",
          tag: "MATIN",
          duration: 5.8,
          pauseAt: 2.9,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toi (yeux collés à 7h00)",
          setupText: "« Allez, je ferme les yeux juste 5 petites minutes... »",
          setupSpeech: "Allez, je ferme les yeux juste cinq petites minutes...",
          punchlineSpeaker: "L'Horloge (traîtresse)",
          punchlineText: "« SURPRISE ! IL EST 11H45 ET T'AS RATÉ TON COURS ! »",
          punchlineSpeech: "Surprise ! Il est onze heures quarante-cinq et t'as raté ton cours !",
          choices: [
            "SURPRISE ! IL EST 11H45 ET T'AS RATÉ TON COURS !",
            "Bravo, il est 7h05, tu es pile à l'heure !",
            "C'est samedi, rendors-toi paisiblement.",
            "Ton prof t'a offert un croissant !"
          ],
          correctIndex: 0,
          scene: {
            type: "bedroom",
            bg1: "#0B1026",
            bg2: "#26336B",
            accent: "#FF6B6B",
            charRole: "sleeper",
            prop: "alarm",
            setupMood: "chill",
            punchMood: "shock"
          }
        }
      ]
    },
    {
      id: "pack-internet-chaos",
      name: "Chaos & Légendes du Net",
      badge: "💀 BONUS",
      description: "10 situations absurdes et universelles d'Internet pour les vrais vétérans du scroll !",
      videos: [
        {
          id: "net-01",
          title: "Le Chat & le Verre d'Eau",
          tag: "ANIMAUX",
          duration: 5.5,
          pauseAt: 2.8,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toi (en le suppliant)",
          setupText: "« Minou... touche PAS au verre sur le bord de la table... »",
          setupSpeech: "Minou, ne touche pas au verre sur le bord de la table...",
          punchlineSpeaker: "Le Chat (te regarde dans les yeux)",
          punchlineText: "« *POUSSE LE VERRE* — ET TU VAS FAIRE QUOI ?! »",
          punchlineSpeech: "Pousse le verre ! Et tu vas faire quoi ?",
          choices: [
            "Le chat range gentiment le verre dans l'évier.",
            "*POUSSE LE VERRE* — ET TU VAS FAIRE QUOI ?!",
            "Le chat s'excuse et passe la serpillière.",
            "Le chat boit proprement avec une paille."
          ],
          correctIndex: 1,
          scene: {
            type: "kitchen",
            bg1: "#1B1933",
            bg2: "#3E3266",
            accent: "#FF9F1C",
            charRole: "cat",
            prop: "glass",
            setupMood: "suspense",
            punchMood: "smug"
          }
        },
        {
          id: "net-02",
          title: "Le Gamer : « Dernière Game »",
          tag: "NOCTURNE",
          duration: 6.2,
          pauseAt: 3.2,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "L'escouade à 00h30",
          setupText: "« Allez les gars, on gagne celle-là et on va tous dormir ! »",
          setupSpeech: "Allez les gars, on gagne celle-là et on va tous dormir !",
          punchlineSpeaker: "Le Soleil à 6h12 du matin",
          punchlineText: "« ON PEUT PAS FINIR SUR UNE DÉFAITE, RELANCE ! »",
          punchlineSpeech: "On peut pas finir sur une défaite, relance !",
          choices: [
            "ON PEUT PAS FINIR SUR UNE DÉFAITE, RELANCE !",
            "Bonne nuit tout le monde, il est 00h45 !",
            "On a gagné facilement en 4 minutes.",
            "J'éteins le PC pour dormir 9 heures."
          ],
          correctIndex: 0,
          scene: {
            type: "gaming",
            bg1: "#0B162C",
            bg2: "#1C3B6E",
            accent: "#00F5D4",
            charRole: "gamer",
            prop: "alarm",
            setupMood: "hype",
            punchMood: "cry"
          }
        },
        {
          id: "net-03",
          title: "La Réunion de « 5 Minutes »",
          tag: "BUREAU",
          duration: 6.0,
          pauseAt: 3.1,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Le Manager souriant",
          setupText: "« Promis les amis, c'est un petit point rapide de 5 minutes ! »",
          setupSpeech: "Promis les amis, c'est un petit point rapide de cinq minutes !",
          punchlineSpeaker: "2 heures et 48 slides plus tard",
          punchlineText: "« ET MAINTENANT PASSONS À LA SLIDE 12 SUR 94 ! »",
          punchlineSpeech: "Et maintenant passons à la slide douze sur quatre-vingt-quatorze !",
          choices: [
            "Super, fini en 3 minutes chrono !",
            "On aurait pu régler ça par e-mail, au revoir !",
            "ET MAINTENANT PASSONS À LA SLIDE 12 SUR 94 !",
            "Pause pizza offerte pour toute l'équipe !"
          ],
          correctIndex: 2,
          scene: {
            type: "classroom",
            bg1: "#171D26",
            bg2: "#2F3D52",
            accent: "#FFD600",
            charRole: "student",
            prop: "paper",
            setupMood: "chill",
            punchMood: "deadpan"
          }
        },
        {
          id: "net-04",
          title: "Le Frigo à 1h du Matin",
          tag: "FAIM",
          duration: 5.5,
          pauseAt: 2.8,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toi (devant un frigo vide)",
          setupText: "« J'ai déjà ouvert le frigo 7 fois... et si je vérifiais une 8ème fois ? »",
          setupSpeech: "J'ai déjà ouvert le frigo sept fois, et si je vérifiais une huitième fois ?",
          punchlineSpeaker: "Le Frigo (toujours vide)",
          punchlineText: "« TOUJOURS RIEN ! BAISSE TES STANDARDS ET MANGE DU PAIN ! »",
          punchlineSpeech: "Toujours rien ! Baisse tes standards et mange du pain !",
          choices: [
            "Un buffet 5 étoiles vient d'apparaître !",
            "Un chef étoilé cuisine dedans.",
            "Trois pizzas chaudes ont poussé toutes seules !",
            "TOUJOURS RIEN ! BAISSE TES STANDARDS ET MANGE DU PAIN !"
          ],
          correctIndex: 3,
          scene: {
            type: "kitchen",
            bg1: "#0B242B",
            bg2: "#195261",
            accent: "#00D4FF",
            charRole: "sleeper",
            prop: "coffee",
            setupMood: "suspense",
            punchMood: "deadpan"
          }
        },
        {
          id: "net-05",
          title: "Le Raccourci du Pote",
          tag: "GPS",
          duration: 6.5,
          pauseAt: 3.4,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Ton pote co-pilote",
          setupText: "« Coupe le GPS frère ! Je connais un raccourci de génie ! »",
          setupSpeech: "Coupe le GPS frère, je connais un raccourci de génie !",
          punchlineSpeaker: "20 minutes plus tard dans un champ",
          punchlineText: "« BON... LES CHÈVRES ONT L'AIR SYMPA ICI NON ? »",
          punchlineSpeech: "Bon, les chèvres ont l'air sympa ici non ?",
          choices: [
            "On est arrivés 15 minutes en avance !",
            "BON... LES CHÈVRES ONT L'AIR SYMPA ICI NON ?",
            "Quelle autoroute toute neuve et fluide !",
            "Le GPS vient de s'excuser devant ton talent."
          ],
          correctIndex: 1,
          scene: {
            type: "road",
            bg1: "#142614",
            bg2: "#2C592C",
            accent: "#00F58C",
            charRole: "driver",
            prop: "wheel",
            setupMood: "smug",
            punchMood: "shock"
          }
        },
        {
          id: "net-06",
          title: "Le Nom Complet",
          tag: "DANGER",
          duration: 5.5,
          pauseAt: 2.8,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Voix dans le couloir",
          setupText: "« Quand on t'appelle pas par ton surnom mais par PRÉNOM + NOM... »",
          setupSpeech: "Quand on t'appelle par ton prénom plus ton nom complet...",
          punchlineSpeaker: "Ton cerveau en mode survie",
          punchlineText: "« ADIEU MONDE CRUEL ! C'ÉTAIT UN PLAISIR ! »",
          punchlineSpeech: "Adieu monde cruel, c'était un plaisir !",
          choices: [
            "ADIEU MONDE CRUEL ! C'ÉTAIT UN PLAISIR !",
            "On va sûrement m'offrir un cadeau surprise !",
            "C'est juste pour me féliciter de ma chambre.",
            "Rien à craindre, je suis innocent à 100%."
          ],
          correctIndex: 0,
          scene: {
            type: "bedroom",
            bg1: "#2B080E",
            bg2: "#6E1322",
            accent: "#FF2E5B",
            charRole: "yemma",
            prop: "slipper",
            setupMood: "suspense",
            punchMood: "rage"
          }
        },
        {
          id: "net-07",
          title: "L'Addition au Resto",
          tag: "POTES",
          duration: 6.4,
          pauseAt: 3.3,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Le serveur pose la facture",
          setupText: "« Voici l'addition messieurs ! Qui règle la table ? »",
          setupSpeech: "Voici l'addition messieurs, qui règle la table ?",
          punchlineSpeaker: "Ton pote (lacet imaginaire)",
          punchlineText: "« OUPS ! J'AI LAISSÉ MON PORTEFEUILLE DANS L'AUTRE PANTALON ! »",
          punchlineSpeech: "Oups, j'ai laissé mon portefeuille dans l'autre pantalon !",
          choices: [
            "Laissez, c'est moi qui invite tout le monde !",
            "J'ai la monnaie exacte prête depuis 10 min.",
            "OUPS ! J'AI LAISSÉ MON PORTEFEUILLE DANS L'AUTRE PANTALON !",
            "Je paie même le dessert de la table voisine !"
          ],
          correctIndex: 2,
          scene: {
            type: "cafe",
            bg1: "#26180A",
            bg2: "#593818",
            accent: "#FFB800",
            charRole: "friend",
            prop: "coffee",
            setupMood: "suspense",
            punchMood: "smug"
          }
        },
        {
          id: "net-08",
          title: "Le Livreur Fantôme",
          tag: "COLIS",
          duration: 6.0,
          pauseAt: 3.1,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Toi (attendu toute la journée)",
          setupText: "« Je suis collé à la fenêtre depuis 8h du matin pour mon colis... »",
          setupSpeech: "Je suis collé à la fenêtre depuis huit heures du matin pour mon colis...",
          punchlineSpeaker: "Notification SMS instantanée",
          punchlineText: "« CLIENT ABSENT ! VOTRE COLIS EST À 42 KM D'ICI ! »",
          punchlineSpeech: "Client absent ! Votre colis est à quarante-deux kilomètres d'ici !",
          choices: [
            "Le livreur sonne gentiment et attend 5 min.",
            "Livraison en avance avec un sourire !",
            "Colis déposé avec soin dans ta main.",
            "CLIENT ABSENT ! VOTRE COLIS EST À 42 KM D'ICI !"
          ],
          correctIndex: 3,
          scene: {
            type: "phone",
            bg1: "#18122B",
            bg2: "#392A66",
            accent: "#FF4D8D",
            charRole: "vendor",
            prop: "phone",
            setupMood: "chill",
            punchMood: "rage"
          }
        },
        {
          id: "net-09",
          title: "Le Plan « Sûr à 100% »",
          tag: "BUSINESS",
          duration: 6.6,
          pauseAt: 3.4,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Ton pote entrepreneur",
          setupText: "« Écoute-moi bien : tu mets 1000 DA aujourd'hui, demain t'es riche ! »",
          setupSpeech: "Écoute-moi bien, tu mets mille dinars aujourd'hui, demain t'es riche !",
          punchlineSpeaker: "Toi (lucidité maximale)",
          punchlineText: "« FRÈRE, T'AS MÊME PAS DE QUOI PAYER TON CAFÉ ! »",
          punchlineSpeech: "Frère, t'as même pas de quoi payer ton café !",
          choices: [
            "Tiens, prends toutes mes économies de suite !",
            "FRÈRE, T'AS MÊME PAS DE QUOI PAYER TON CAFÉ !",
            "C'est clairement le prochain Steve Jobs.",
            "Signons le contrat sans rien lire !"
          ],
          correctIndex: 1,
          scene: {
            type: "market",
            bg1: "#0E211E",
            bg2: "#1D4D45",
            accent: "#00F58C",
            charRole: "waiter",
            prop: "melon",
            setupMood: "hype",
            punchMood: "deadpan"
          }
        },
        {
          id: "net-10",
          title: "La Batterie à 1%",
          tag: "SURVIE",
          duration: 5.8,
          pauseAt: 2.9,
          videoUrl: "",
          posterUrl: "",
          setupSpeaker: "Ton téléphone à 1%",
          setupText: "« Tu cherches ton chargeur en courant comme dans un film d'action... »",
          setupSpeech: "Tu cherches ton chargeur en courant comme dans un film d'action...",
          punchlineSpeaker: "Le Téléphone (juste avant la prise)",
          punchlineText: "« *BLOOP* — EXTINCTION ! T'ÉTAIS À 2 CENTIMÈTRES ! »",
          punchlineSpeech: "Bloop ! Extinction ! T'étais à deux centimètres !",
          choices: [
            "*BLOOP* — EXTINCTION ! T'ÉTAIS À 2 CENTIMÈTRES !",
            "Le 1% a tenu miraculeusement pendant 4 heures !",
            "La batterie s'est rechargée toute seule par magie.",
            "Un chargeur sans fil est tombé du ciel."
          ],
          correctIndex: 0,
          scene: {
            type: "party",
            bg1: "#210B1F",
            bg2: "#541645",
            accent: "#FF3B6B",
            charRole: "dj",
            prop: "plug",
            setupMood: "suspense",
            punchMood: "cry"
          }
        }
      ]
    }
  ]
};
