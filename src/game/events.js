export const EVT = {
  PHASE: 'phase',               // host -> all: move to a new phase
  ROUND: 'round',               // host -> all: this round's role data
  TURN: 'turn',                 // host -> all: clue list / whose turn
  CLUE: 'clue',                 // player -> host: "my clue is..."
  VOTE: 'vote',                 // player -> host: "my vote is..."
  READY: 'ready',               // player -> host: "ready to vote"
  GUESS: 'guess',               // Mole -> host: "the word is..."
  ACCEPT: 'rules:accept',       // player -> host: "I accept"
  RULES_UPDATE: 'rules:update', // host -> all: who has accepted so far
  CLOSED: 'closed',
}