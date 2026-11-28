export const STEP = 1 / 120;
export const PIXELS_PER_METRE = 30;
export const MAX_LIVES = 3;
export const PLAYER = {
  home: 278, min: 205, max: 454,
  gravity: 1260, jump: 590, speed: 290,
  width: 39, stand: 64, crouch: 28,
};

export const LEVELS = [
  {
    name: 'The Farmyard', finish: 'The barn door is open.', metres: 180,
    pace: 278, bell: 12, spacing: [405, 530],
    order: ['fence', 'hay', 'scarecrow', 'fence', 'hay', 'scarecrow'],
    sky: ['#f4ca83', '#ffe8ac', '#fff0c0'],
    hills: ['#e5a268', '#bd7657', '#8f6344'], track: ['#bc764b', '#804638', '#38262a'],
  },
  {
    name: 'The Old Barn', finish: 'One room left. Follow the blue light.', metres: 210,
    pace: 335, bell: 10, spacing: [390, 515],
    order: ['hay', 'scarecrow', 'knife', 'fence', 'scarecrow', 'oven', 'hay'],
    sky: ['#675377', '#ce7b76', '#ffb17f'],
    hills: ['#9e6278', '#744b65', '#533b56'], track: ['#9e5e50', '#5e3741', '#2b2332'],
  },
  {
    name: 'The Kitchen', finish: 'The forest gate is just ahead.', metres: 244,
    pace: 397, bell: 9, spacing: [410, 505],
    order: ['oven', 'knife', 'scarecrow', 'knife', 'oven', 'scarecrow', 'knife'],
    sky: ['#171d34', '#293246', '#493746'],
    hills: ['#514050', '#3c3348', '#29283b'], track: ['#785359', '#422e40', '#1e2030'],
  },
];

export const HAZARDS = {
  fence: { width: 68, height: 52 },
  hay: { width: 74, height: 60 },
  scarecrow: { width: 63, height: 68, lift: 39 },
  knife: { width: 50, height: 81 },
  oven: { width: 94, height: 72 },
};
