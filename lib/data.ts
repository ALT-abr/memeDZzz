export interface MemeVideo {
  id: string;
  title: string;
  tag: string;
  videoUrl: string;
  startTime: number;
  pauseAt: number;
  endTime: number;
  previewTime: number;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface MemePack {
  id: string;
  name: string;
  badge: string;
  description: string;
  videos: MemeVideo[];
}

export interface FeedbackMessage {
  title: string;
  sub: string;
}

export interface EndTier {
  min: number;
  max: number;
  rank: string;
  emoji: string;
  animMode: "chaos" | "wobble" | "party" | "fireworks" | "legend";
  title: string;
  message: string;
}

export interface GameHistoryEntry {
  id: number;
  date: string;
  packId: string;
  packName: string;
  score: number;
  total: number;
  rank: string;
  emoji: string;
}

export const MEMEDZ_DATA = {
  hoverQuotes: [
    "Prêt à tester ta culture meme ? 🔥",
    "Clique si t'oses... 💀",
    "10 vidéos, 0 pitié ! 😂",
    "Wesh clique déjà ! 🇩🇿",
    "Attention : fous rires garantis 🚨",
    "Ton cerveau est-il certifié DZ ? 🧠",
    "BA333 ! Lance la partie ! ⚡",
    "No cap, tu vas perdre à la 3ème 🤡",
  ],

  hoverStickers: [
    "😂",
    "💀",
    "🔥",
    "🇩🇿",
    "🤡",
    "⚡",
    "👑",
    "💥",
    "WESH?!",
    "SAHHA!",
    "NANI?!",
    "BA333!",
    "CHOUF!",
    "NO CAP",
    "YEMMA!",
  ],

  correctMessages: [
    { title: "SAHHA ! 🔥", sub: "T'as le vrai flair DZ !" },
    { title: "BINGO ! 💯", sub: "Cerveau certifié 100% Meme !" },
    { title: "LÉGENDE ! 👑", sub: "Tu l'as vu venir à 10 km !" },
    { title: "T'ES CHAUD ! ⚡", sub: "Rien ne t'arrête aujourd'hui !" },
    { title: "GÉNIE DU NET ! 🧠", sub: "Respect éternel, frère !" },
    { title: "MASTERCLASS ! 🎯", sub: "Direct dans la lucarne !" },
  ] as FeedbackMessage[],

  wrongMessages: [
    {
      title: "AÏE AÏE AÏE ! 💀",
      sub: "La claquette mentale vient de passer...",
    },
    { title: "HCHOUMA ! 😂", sub: "C'était presque ça... enfin non." },
    { title: "RATÉ ! 🤡", sub: "Le Wi-Fi de ton cerveau a coupé !" },
    { title: "OUCH ! 💥", sub: "Même le chat l'avait deviné !" },
    {
      title: "PAS DU TOUT ! 💨",
      sub: "On efface et on fait comme si de rien...",
    },
    { title: "CATASTROPHE ! 🚨", sub: "Retourne réviser tes memes !" },
  ] as FeedbackMessage[],

  endTiers: [
    {
      min: 0,
      max: 2,
      rank: "TOURISTE DU NET 🧳",
      emoji: "🤡",
      animMode: "chaos",
      title: "Allô ? T'as Internet chez toi ?",
      message:
        "T'as réussi l'exploit de presque tout rater ! On t'envoie une box fibre et un stage intensif de memes DZ en urgence. Courage champion(ne) 💀😂",
    },
    {
      min: 3,
      max: 4,
      rank: "PING 999 MS 📶",
      emoji: "🐢",
      animMode: "wobble",
      title: "Ça charge encore...",
      message:
        "Ton radar à memes lag un peu ! Redémarre le modem, bois un bon café bien serré et retente ta chance — tu peux faire beaucoup mieux ! ☕😅",
    },
    {
      min: 5,
      max: 6,
      rank: "APPRENTI MEMEUR 🕶️",
      emoji: "😎",
      animMode: "party",
      title: "Pas mal du tout !",
      message:
        "T'as la moyenne officielle du quartier ! Encore deux ou trois scrolls nocturnes à 3h du matin et tu passes en Ligue des Champions des memes ! 🔥",
    },
    {
      min: 7,
      max: 8,
      rank: "BOSS DU QUARTIER 🦅",
      emoji: "🔥",
      animMode: "fireworks",
      title: "SAHHA ! Gros niveau !",
      message:
        "Franchement respect ! T'as le timing comique dans le sang. Encore un petit effort et on t'installe une statue sur la place du village ! 🇩🇿⚡",
    },
    {
      min: 9,
      max: 10,
      rank: "LÉGENDE ABSOLUE DZ 👑",
      emoji: "👑",
      animMode: "legend",
      title: "INCROYABLE ! MAÎTRE SUPRÊME !",
      message:
        "Arrêtez tout ! On a trouvé le PDG officiel de memeDZ ! T'as deviné chaque punchline avant même qu'elle existe. Chapeau bas, légende vivante ! 🏆🎉",
    },
  ] as EndTier[],

  packs: [
    {
      id: "pack-legends-reel",
      name: "Légendes des Memes",
      badge: "🔥 CLASSIQUES RÉELS",
      description:
        "10 vraies vidéos memes cultes : Over 9000, Why Are You Running, 9 + 10, Emotional Damage, John Cena et plus !",
      videos: [
        {
          id: "real-01",
          title: "What's 9 + 10 ?",
          tag: "VINE CULTE",
          videoUrl: "/videos/01-9-plus-10.mp4",
          startTime: 0,
          pauseAt: 3.65,
          endTime: 6.3,
          previewTime: 1.4,
          choices: ["19 !", "21 !", "910 !", "J'SAIS PAS !"],
          correctIndex: 1,
        },
        {
          id: "real-02",
          title: "La Course Poursuite",
          tag: "NOLLYWOOD",
          videoUrl: "/videos/02-why-are-you-running.mp4",
          startTime: 0,
          pauseAt: 3.7,
          endTime: 6.55,
          previewTime: 1.5,
          choices: [
            "WHY ARE YOU RUNNING?!",
            "WAIT FOR ME!",
            "STOP THE CAR!",
            "WHERE IS MY BAG?!",
          ],
          correctIndex: 0,
        },
        {
          id: "real-03",
          title: "Scouter de Vegeta",
          tag: "ANIME CULTE",
          videoUrl: "/videos/08-over-9000.mp4",
          startTime: 3.8,
          pauseAt: 8.55,
          endTime: 12.8,
          previewTime: 5.5,
          choices: [
            "IT'S ONLY 100!",
            "THINK SMARTER!",
            "IT'S OVER 9000!",
            "RUN AWAY NOW!",
          ],
          correctIndex: 2,
        },
        {
          id: "real-04",
          title: "Le Coup de Claquette",
          tag: "VIRAL",
          videoUrl: "/videos/06-emotional-damage.mp4",
          startTime: 0,
          pauseAt: 1.4,
          endTime: 3.5,
          previewTime: 0.45,
          choices: [
            "CRITICAL HIT!",
            "GAME OVER!",
            "BIG FAILURE!",
            "EMOTIONAL DAMAGE!",
          ],
          correctIndex: 3,
        },
        {
          id: "real-05",
          title: "Le Troupeau d'Oies",
          tag: "VINE CULTE",
          videoUrl: "/videos/03-all-those-chickens.mp4",
          startTime: 0,
          pauseAt: 2.85,
          endTime: 6.9,
          previewTime: 0.8,
          choices: [
            "LOOK AT ALL THOSE DUCKS!",
            "LOOK AT ALL THOSE CHICKENS!",
            "LOOK AT ALL THOSE BIRDS!",
            "THEY ARE ATTACKING US!",
          ],
          correctIndex: 1,
        },
        {
          id: "real-06",
          title: "Le Discours de Leonidas",
          tag: "CINÉMA",
          videoUrl: "/videos/07-this-is-sparta.mp4",
          startTime: 0,
          pauseAt: 1.8,
          endTime: 7.5,
          previewTime: 0.6,
          choices: [
            "THIS IS SPARTA!",
            "THIS IS MADNESS!",
            "GET OUT OF HERE!",
            "WELCOME TO GREECE!",
          ],
          correctIndex: 0,
        },
        {
          id: "real-07",
          title: "Le Chanteur du Jardin",
          tag: "MEME SONG",
          videoUrl: "/videos/10-why-always-lying.mp4",
          startTime: 0,
          pauseAt: 2.2,
          endTime: 8.8,
          previewTime: 0.9,
          choices: [
            "TELL ME THE TRUTH!",
            "I DON'T BELIEVE YOU!",
            "WHY YOU ALWAYS LYING?",
            "STOP TALKING NOW!",
          ],
          correctIndex: 2,
        },
        {
          id: "real-08",
          title: "Mercredi dans le Miroir",
          tag: "SPIDER-MEME",
          videoUrl: "/videos/04-wednesday-my-dudes.mp4",
          startTime: 0,
          pauseAt: 2.35,
          endTime: 5.9,
          previewTime: 0.7,
          choices: [
            "LET'S PARTY!",
            "HAPPY WEEKEND!",
            "TIME TO SLEEP!",
            "AAAAAAAAAAAAH!",
          ],
          correctIndex: 3,
        },
        {
          id: "real-09",
          title: "La Chute sur le Parking",
          tag: "VINE",
          videoUrl: "/videos/05-need-some-milk.mp4",
          startTime: 0,
          pauseAt: 3.55,
          endTime: 5.6,
          previewTime: 1.0,
          choices: [
            "CALL AN AMBULANCE!",
            "HE NEED SOME MILK!",
            "GET HIM SOME WATER!",
            "ARE YOU OKAY BRO?!",
          ],
          correctIndex: 1,
        },
        {
          id: "real-10",
          title: "L'Entrée Légendaire WWE",
          tag: "CATCH",
          videoUrl: "/videos/11-john-cena.mp4",
          startTime: 0,
          pauseAt: 1.5,
          endTime: 6.4,
          previewTime: 0.35,
          choices: [
            "JOHN CENA!! 🎺",
            "THE ROCK!!",
            "UNDERTAKER!!",
            "RANDY ORTON!!",
          ],
          correctIndex: 0,
        },
      ],
    },
    {
      id: "pack-viral-chaos",
      name: "Chaos & Classiques du Net",
      badge: "💀 BONUS RÉEL",
      description:
        "10 vraies vidéos cultes du net : Our Table Is Broken, Charlie Bit My Finger, Sweet Brown, Gandalf, What Are Those & Rick Roll !",
      videos: [
        {
          id: "bonus-01",
          title: "La Tour de Briques",
          tag: "CATASTROPHE",
          videoUrl: "/videos/12-our-table-broken.mp4",
          startTime: 11.8,
          pauseAt: 16.4,
          endTime: 21.8,
          previewTime: 12.2,
          choices: [
            "MOM IS GONNA KILL US!",
            "OUR TABLE! IT'S BROKEN!",
            "WHO DID THAT?!",
            "IT'S FINE, DON'T WORRY!",
          ],
          correctIndex: 1,
        },
        {
          id: "bonus-02",
          title: "L'Interview de Sweet Brown",
          tag: "TV CULTE",
          videoUrl: "/videos/17-aint-nobody-got-time.mp4",
          startTime: 13.5,
          pauseAt: 18.6,
          endTime: 20.8,
          previewTime: 14.5,
          choices: [
            "CALL THE FIRE DEPARTMENT!",
            "I NEED MY COLD POP!",
            "AIN'T NOBODY GOT TIME FOR THAT!",
            "OH LORD JESUS IT'S HOT!",
          ],
          correctIndex: 2,
        },
        {
          id: "bonus-03",
          title: "Les Deux Frères sur le Canapé",
          tag: "YOUTUBE 2007",
          videoUrl: "/videos/16-charlie-finger.mp4",
          startTime: 26.5,
          pauseAt: 31.8,
          endTime: 35.8,
          previewTime: 27.5,
          choices: [
            "CHARLIE, THAT REALLY HURT!",
            "CHARLIE, STOP LAUGHING!",
            "MUMMY HELP ME PLEASE!",
            "GIVE ME BACK MY FINGER!",
          ],
          correctIndex: 0,
        },
        {
          id: "bonus-04",
          title: "Jurassic Park Sneakers",
          tag: "VINE CULTE",
          videoUrl: "/videos/14-what-are-those.mp4",
          startTime: 0,
          pauseAt: 2.3,
          endTime: 6.5,
          previewTime: 0.7,
          choices: [
            "LOOK AT THAT DINO!",
            "NICE SHOES BRO!",
            "RUN FOR YOUR LIFE!",
            "WHAT ARE THOSE?!",
          ],
          correctIndex: 3,
        },
        {
          id: "bonus-05",
          title: "Gandalf sur le Pont",
          tag: "LOTR MEME",
          videoUrl: "/videos/13-you-shall-not-pass.mp4",
          startTime: 2.8,
          pauseAt: 4.5,
          endTime: 9.8,
          previewTime: 3.3,
          choices: [
            "FLY YOU FOOLS!",
            "YOU SHALL NOT PASS!",
            "GO BACK TO SHADOW!",
            "NONE SHALL ENTER!",
          ],
          correctIndex: 1,
        },
        {
          id: "bonus-06",
          title: "Le Piège Ultime du Web",
          tag: "RICKROLL",
          videoUrl: "/videos/15-rick-roll.mp4",
          startTime: 0,
          pauseAt: 2.2,
          endTime: 7.6,
          previewTime: 0.5,
          choices: [
            "NEVER GONNA GIVE YOU UP!",
            "TAKE ON ME!",
            "ALL STAR SMASH MOUTH!",
            "DARUDE SANDSTORM!",
          ],
          correctIndex: 0,
        },
        {
          id: "bonus-07",
          title: "Le Générique de la Honte",
          tag: "FAIL",
          videoUrl: "/videos/20-robert-weide.mp4",
          startTime: 0,
          pauseAt: 0.9,
          endTime: 6.5,
          previewTime: 0.4,
          choices: [
            "TO BE CONTINUED...",
            "WE'LL BE RIGHT BACK!",
            "DIRECTED BY ROBERT B. WEIDE",
            "MISSION FAILED!",
          ],
          correctIndex: 2,
        },
        {
          id: "bonus-08",
          title: "La Calculatrice Humaine",
          tag: "CLASSIQUE",
          videoUrl: "/videos/01-9-plus-10.mp4",
          startTime: 0,
          pauseAt: 3.65,
          endTime: 6.3,
          previewTime: 1.4,
          choices: ["19 !", "90 !", "109 !", "21 !"],
          correctIndex: 3,
        },
        {
          id: "bonus-09",
          title: "Le Pouvoir de Goku",
          tag: "DBZ",
          videoUrl: "/videos/08-over-9000.mp4",
          startTime: 3.8,
          pauseAt: 8.55,
          endTime: 12.8,
          previewTime: 5.5,
          choices: [
            "IT'S OVER 9000!",
            "IT'S OVER 900!",
            "MY SCOUTER BROKE!",
            "HE IS TOO STRONG!",
          ],
          correctIndex: 0,
        },
        {
          id: "bonus-10",
          title: "Choc Psychologique",
          tag: "BONUS",
          videoUrl: "/videos/06-emotional-damage.mp4",
          startTime: 0,
          pauseAt: 1.4,
          endTime: 3.5,
          previewTime: 0.45,
          choices: [
            "PHYSICAL DAMAGE!",
            "EMOTIONAL DAMAGE!",
            "TOTAL DISASTER!",
            "WHAT DA HAIL?!",
          ],
          correctIndex: 1,
        },
      ],
    },
  ] as MemePack[],
};
