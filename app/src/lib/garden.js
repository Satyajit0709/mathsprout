// The garden is worked out from the player's correct answers and best streak, so it is never saved itself.
export const GROW = 5; // correct answers for each flower
export const KINDS = [
  { name: 'daisy', n: 10, petal: '#fff', mid: '#ffc22e', w: 4.5 }, { name: 'tulip', petal: '#f2506b' },
  { name: 'sunflower', n: 14, petal: '#ffb400', mid: '#7a4419', w: 4, r: 9 }, { name: 'cornflower', n: 9, petal: '#3f7cf0', mid: '#233a8f', w: 5 },
  { name: 'poppy', n: 5, petal: '#ee4631', mid: '#33202a', w: 9 }, { name: 'cosmos flower', n: 8, petal: '#f07fbf', mid: '#ffd54a', w: 6 },
  { name: 'violet', n: 5, petal: '#8553ea', mid: '#ffe27a', w: 8 }, { name: 'marigold', n: 12, petal: '#ff8a1f', mid: '#c9540a', w: 6 },
];
export const kindOf = i => KINDS[i % KINDS.length];
export const VISITORS = [
  { streak: 3, name: 'ladybird' },
  { streak: 5, name: 'butterfly' },
  { streak: 10, name: 'bee' },
];
