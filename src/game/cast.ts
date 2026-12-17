export type Identity = { name: string; line: string };

export const CAST: Identity[] = [
  { name: "Maya", line: "She still has your jacket." },
  { name: "James", line: "He waved last Tuesday." },
  { name: "Priya", line: "Dinner was supposed to be tonight." },
  { name: "Omar", line: "He was walking you home." },
  { name: "Lena", line: "Her laugh used to fill the kitchen." },
  { name: "Chris", line: "He saved you a seat." },
  { name: "Noor", line: "She texted you this morning." },
  { name: "Andre", line: "You still have his charger." },
  { name: "Hana", line: "She made the playlist." },
  { name: "Theo", line: "He was twenty-two." },
  { name: "Sam", line: "You promised to call." },
  { name: "Imani", line: "She held the door." },
  { name: "Felix", line: "He brought the good coffee." },
  { name: "Rosa", line: "Her kid draws you as a hero." },
  { name: "Jonah", line: "You stood in his wedding." },
  { name: "Aiko", line: "She remembered your birthday." },
  { name: "Dev", line: "He waited up." },
  { name: "Elena", line: "You owe her the end of a story." },
  { name: "Marcus", line: "He would have forgiven you." },
  { name: "Yara", line: "She told you to run." },
  { name: "Ben", line: "You shared the last cigarette." },
  { name: "Sofia", line: "Her keys are still in your bowl." },
  { name: "Nate", line: "He let you crash on the couch." },
  { name: "Leila", line: "You were going to meet her mother." },
  { name: "Hugo", line: "He fixed your bike." },
  { name: "Amira", line: "She saved you the corner slice." },
  { name: "Patrick", line: "You were in the middle of a joke." },
  { name: "Chioma", line: "She knows your real laugh." },
  { name: "Ezra", line: "He walked your dog when you were sick." },
  { name: "June", line: "She said she'd be right behind you." },
];

const NEIGHBORS: Identity[] = [
  { name: "A neighbor", line: "You held the lift for them once." },
  { name: "From upstairs", line: "They lived two floors up." },
  { name: "The stairwell", line: "They nodded every morning." },
  { name: "Through the wall", line: "Their music came through the plaster." },
  { name: "Someone", line: "You never learned their name." },
  { name: "The corner", line: "You don't know which kitchen was theirs." },
];

export function takeIdentity(index: number): Identity {
  if (index < CAST.length) return CAST[index]!;
  return NEIGHBORS[(index - CAST.length) % NEIGHBORS.length]!;
}

export function verdict(kills: number, time: number, lastName: string) {
  if (kills === 0 && time >= 180) return "Morning, and your hands are clean.";
  if (kills === 0 && time >= 60) return "A full minute. You still know every name.";
  if (kills === 0) return "You didn't put one friend down.";
  if (kills === 1) return `${lastName || "They"} is gone. You'll keep that.`;
  if (kills < 5) return `${kills} friends. You were trying to miss.`;
  return `${kills} friends. The gun was better at this than you were.`;
}
