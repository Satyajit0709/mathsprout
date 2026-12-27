// Words, settings and examples. Change these to change what students see.
import { MINUS } from './numbers.js';

export const POINTS = 10;
// What Pip says before a round. The first line for each tab is shown first.
export const TIPS = {
  add: ['Make a ten first! For 8 + 7, think 8 + 2 is 10, then 5 more is 15.', 'Say the running total in your head, not the numbers.', 'Adding 9? Add 10, then take 1 back.'],
  sub: [`Go down to ten first! For 16 ${MINUS} 8, think 16 ${MINUS} 6 is 10, then 2 less is 8.`, 'See a minus sign? Take that one away.', 'Taking away 9? Take away 10, then add 1 back.'],
  see: ['7 and 3 are best friends. Together they always make 10!', 'Know the friends of 10 and big sums get easy.'],
};
export const PRAISE = ['Brilliant!', 'You did it!', 'Super sharp!', 'Wow, spot on!', 'Your brain is blooming!'];
export const GIGGLES = ['Hee hee, that tickles!', 'Boing!', 'I am rooting for you!', 'Water me with right answers!'];
const speeds = [0.5, 0.75, 1, 1.5, 2, 3, 4, 5].map(s => [s, `${s} s`]);
export const FIELDS = {
  add: [
    { key: 'digits', title: 'Size of numbers', wide: true, list: [[1, '1 digit', '7 + 5'], [2, '2 digits', '34 + 28'], [3, '3 digits', '256 + 137'], [4, '4 digits', '4120 + 1385']] },
    { key: 'count', title: 'How many numbers', list: [3, 4, 5, 6, 8, 10, 15, 20].map(n => [n, String(n)]) },
    { key: 'speed', title: 'Seconds for each number', list: speeds },
  ],
  sub: [
    { key: 'digits', title: 'Size of numbers', wide: true, list: [[1, '1 digit', `9 ${MINUS} 4`], [2, '2 digits', `62 ${MINUS} 35`], [3, '3 digits', `530 ${MINUS} 245`], [4, '4 digits', `7200 ${MINUS} 1850`]] },
    { key: 'mix', title: 'Type of sum', wide: true, list: [[1, 'Plus and minus', `7 + 8 ${MINUS} 9`], [0, 'Only minus', `16 ${MINUS} 8`]] },
    { key: 'count', title: 'How many numbers', list: [2, 3, 4, 5, 6, 8, 10, 15].map(n => [n, String(n)]) },
    { key: 'speed', title: 'Seconds for each number', list: speeds },
  ],
};
export const PREFS = { size: 'normal', sound: true, add: { digits: 1, count: 8, speed: 2 }, sub: { digits: 1, mix: 1, count: 8, speed: 2 } };

export const EXAMPLES = [
  ['Add up to 20', [[8, '+', 8], [8, '+', 5], [9, '+', 6], [4, '+', 3]]],
  ['Take away from 20 or less', [[16, '-', 8], [13, '-', 6], [15, '-', 9], [20, '-', 7]]],
  ['Carry and borrow', [[28, '+', 15], [47, '+', 36], [42, '-', 17], [60, '-', 24]]],
  ['Hundreds', [[156, '+', 78], [475, '+', 250], [324, '-', 158], [300, '-', 145]]],
];
