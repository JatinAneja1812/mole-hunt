export const RULEBOOK = [
   {
    icon: '🎯',
    title: 'Find the Mole',
    text: 'Someone in this room is hiding a secret: they have no idea what the word is. Everyone else knows it. Drop clever clues, spot the bluffer, and don\'t get caught.',
    points: [
      'Crew: prove you know the word without giving it away.',
      'Mole: listen closely, bluff your way through, and stay unseen.',
      'Three rounds, three different Moles, and every second counts.',
    ],
  },
  {
    icon: '👥',
    title: 'Players and rounds',
    text: 'Four to six friends, one room, everyone on their own phone.',
    points: [
      'The game lasts 3 rounds.',
      'Each round has one Mole, picked at random.',
      'Nobody is the Mole twice, so every player gets a turn at lying.',
    ],
  },
  {
    icon: '🕵️',
    title: 'Your secret role',
    text: 'Your phone shows your role privately each round.',
    points: [
      'Crew: you see the category and the secret word.',
      'Mole: you see only the category.',
      'Shield your screen and keep a poker face.',
    ],
  },
  {
    icon: '🗣️',
    title: 'Give a clue',
    text: 'Say one word out loud. Make it clear enough for your team, but vague enough to fool the Mole.',
    points: [
      'Players are numbered in the order they joined.',
      'You get 20 seconds on your turn.',
      'Say your clue out loud, then type the same one word and press Send & pass.',
      'Everyone sees each clue next to the player who gave it.',
      'If time runs out, your clue shows as "—" for everyone to see.',
    ],
  },
  {
    icon: '🚫',
    title: 'Clue rules',
    points: [
      'One word only.',
      'No repeating a word that has already been used this round, by you or anyone else.',
      'Crew: you cannot type the secret word itself.',
      'Mole: give a clue that sounds like you know the word.',
    ],
  },
  {
    icon: '⏱️',
    title: 'How a round flows',
    text: 'It moves fast, so stay sharp.',
    points: [
      'Reveal your role: 5 sec',
      'Clue lap 1: 10 sec each',
      'Clue lap 2: 10 sec each',
      'Discuss, accuse and defend: 35 sec',
      'Vote for the Mole: 10 sec',
      'Drum roll and reveal: 3 sec',
      'Mole\'s last chance: type the secret word, 10 sec',
    ],
  },
  {
    icon: '🗳️',
    title: 'Vote and reveal',
    text: 'Tap who you think the Mole is, then wait for the drum roll.',
    points: [
      'Green glow: you found the Mole.',
      'Red border: wrong pick, and the real Mole is revealed.',
      'If anyone found the Mole, the Mole gets one chance to type the secret word.',
    ],
  },
  {
    icon: '🔢',
    title: 'Scoring',
    text: 'Everyone has a Mole score and a Crew score. They are never added together.',
    points: [
      'Vote for the real Mole: +1 for you.',
      'Nobody finds the Mole: Mole +2, and the round ends.',
      'Someone finds the Mole: the Mole must type the secret word.',
      'Word typed right: Mole +1, no Crew bonus.',
      'Word wrong or too slow: Mole 0, and every Crew member gets +1.',
    ],
  },
  {
    icon: '🏆',
    title: 'Two winners',
    text: 'After round 3, the game crowns a Best Mole and a Best Crew.',
    points: [
      'Best Mole: highest Mole score. If tied, fewer votes against wins.',
      'Best Crew: highest average Crew points per Crew round, so everyone is treated fairly. If tied, more correct votes wins.',
    ],
  },
]