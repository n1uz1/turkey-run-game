import { LEVELS, MAX_LIVES, PLAYER } from './config.js';

const INK = '#38262d';
const CREAM = '#fff0c7';
const TOTAL_METRES = LEVELS.reduce((sum, level) => sum + level.metres, 0);
const paths = new Map();

function shape(ctx, description, fill, stroke, weight = 1) {
  if (!paths.has(description)) paths.set(description, new Path2D(description));
  const path = paths.get(description);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke(path);
  }
}

function box(ctx, x, y, w, h, radius, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

function oval(ctx, x, y, rx, ry, fill, stroke, weight = 1, tilt = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2, color, weight = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function vertical(ctx, y, bottom, colors) {
  const gradient = ctx.createLinearGradient(0, y, 0, bottom);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

function glow(ctx, x, y, radius, color, edge = 'transparent') {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, edge);
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function repeat(width, spacing, offset, draw) {
  const start = -(offset % spacing + spacing) % spacing;
  const first = Math.round((start + offset) / spacing);
  for (let x = start - spacing, i = first - 1; x < width + spacing; x += spacing, i++) draw(x, i);
}

function hash(index) {
  const value = Math.sin(index * 91.173 + 19.71) * 43758.5453;
  return value - Math.floor(value);
}

function star(ctx, x, y, size, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, 'M0 -1 Q.15 -.15 1 0 Q.15 .15 0 1 Q-.15 .15 -1 0 Q-.15 -.15 0 -1Z', fill);
  ctx.restore();
}

function pine(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, 'M-3 0V-13H-20L-11 -29H-16L-6 -47H-10L0 -68 11 -46H7L18 -28H13L25 -13H4V0Z', color);
  ctx.restore();
}

function tree(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  oval(ctx, -23, -95, 48, 41, '#ad6447');
  oval(ctx, 28, -97, 45, 38, '#9a543d');
  oval(ctx, -3, -122, 49, 37, '#c2814c');
  oval(ctx, -21, -125, 34, 23, '#de9854');
  oval(ctx, 28, -114, 28, 19, '#d08b4b');
  shape(ctx, 'M-14 0L-10 -70 -41 -96 -13 -84 5 -82 33 -103 13 -72 11 0Z', '#89563b');
  ctx.restore();
}

function cloud(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, 'M0 0Q14 -17 40 -16Q53 -47 88 -42Q112 -42 128 -24Q153 -28 170 -12Q190 -12 208 0Q106 6 0 0Z', '#fff6cd9c');
  ctx.restore();
}

function barn(ctx, x, y, scale, dusk) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shape(ctx, 'M0 0V-157L31 -205 155 -244 241 -205 322 -165V0Z', dusk ? '#634150' : '#9c5745');
  shape(ctx, 'M235 0V-209L322 -165V0Z', dusk ? '#492f43' : '#774332');
  for (let i = 13; i < 320; i += 15) {
    const top = i < 156 ? -185 - i * 0.28 : -234 + (i - 156) * 0.45;
    line(ctx, i, top, i, -2, '#4b2c3436', 2);
  }
  shape(ctx, 'M-15 -149L23 -213 157 -258 249 -217 335 -171 252 -184 155 -242 31 -201Z', '#4c303b');
  shape(ctx, 'M-3 -151L32 -201 155 -242 250 -184', null, '#efb77d', 5);
  box(ctx, 119, -117, 61, 117, 2, '#5c3b39', '#cd946c', 4);
  shape(ctx, 'M122 -113L175 -57 122 -3M177 -113L124 -57 177 -3', null, '#c9946f', 3);
  box(ctx, 134, -185, 35, 39, 4, dusk ? '#84b6ad' : '#5d4538', '#f2bc81', 4);
  line(ctx, 151, -185, 151, -146, '#f2bc81', 3);
  line(ctx, 136, -165, 168, -165, '#f2bc81', 3);
  ctx.restore();
}

function outdoor(ctx, width, ground, zoom, travel, level, title) {
  const dusk = level === LEVELS[1];
  const sunX = width * (title ? 0.73 : 0.79);
  const sunY = ground * (title ? 0.43 : 0.34);
  glow(ctx, sunX, sunY, 260 * zoom, dusk ? '#ffb678a0' : '#736b4d7d');
  oval(ctx, sunX, sunY, 75 * zoom, 75 * zoom, dusk ? '#ffa879' : '#ffd591');
  oval(ctx, sunX, sunY, 65 * zoom, 65 * zoom, dusk ? '#ffd394' : '#fff0b5');
  repeat(width, 490 * zoom, travel * 0.11 + 54 * zoom,
    (x, i) => cloud(ctx, x, ground * (0.33 + 0.23 * hash(i)), zoom * (0.75 + hash(i + 42) * 0.53)));

  level.hills.forEach((color, layer) => {
    ctx.beginPath();
    ctx.moveTo(0, ground);
    for (let x = 0; x <= width + 24; x += 24) {
      const scroll = x + travel * (0.13 + layer * 0.13);
      const y = ground - (143 - layer * 44 + Math.sin(scroll / (184 * zoom) + layer) * (38 - layer * 4)
        + Math.sin(scroll / (92 * zoom) + layer * 1.8) * 16) * zoom;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, ground);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
  repeat(width, 136 * zoom, travel * 0.31 + 75 * zoom, (x, i) => {
    pine(ctx, x, ground - 49 * zoom, (0.56 + hash(i) * 0.85) * zoom, dusk ? '#6d4d61' : '#9d5e44');
  });
  repeat(width, 875 * zoom, travel * 0.52 + (title ? 220 : 635) * zoom,
    (x) => barn(ctx, x, ground - 21 * zoom, zoom, dusk));
  repeat(width, 345 * zoom, travel * 0.63 + 180 * zoom,
    (x, i) => tree(ctx, x, ground - 28 * zoom, zoom * (0.65 + hash(i + 16) * 0.61)));

  for (const offset of [36, 66]) {
    line(ctx, 0, ground - offset * zoom, width, ground - offset * zoom, dusk ? '#97636a' : '#c58b58', 9 * zoom);
    line(ctx, 0, ground - (offset + 3) * zoom, width, ground - (offset + 3) * zoom, '#ffd19158', 2 * zoom);
  }
  repeat(width, 108 * zoom, travel * 0.82 + 37 * zoom, (x, i) => {
    ctx.save();
    ctx.translate(x, ground);
    ctx.scale(zoom, zoom);
    shape(ctx, 'M-7 -9V-85L0 -96 8 -85V-9Z', dusk ? '#ad7680' : '#d5a06d', '#754b4050', 2);
    oval(ctx, 1, -59, 1.5, 2, '#74473990');
    oval(ctx, 1, -33, 1.5, 2, '#74473990');
    shape(ctx, 'M-26 -2L-35 -13 -24 -8 -19 -22 -16 -7 -6 -12 -10 -2Z', i % 2 ? '#815f4a' : '#9a744d');
    ctx.restore();
  });
}

function windowScene(ctx, x, ground, zoom) {
  ctx.save();
  ctx.translate(x, ground);
  ctx.scale(zoom, zoom);
  const view = vertical(ctx, -395, -142, ['#25384d', '#315a6b', '#57938a']);
  box(ctx, -92, -393, 184, 257, [66, 66, 60, 60], view, '#151725', 14);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-83, -385, 166, 239, [56, 56, 50, 50]);
  ctx.clip();
  oval(ctx, 33, -325, 24, 24, '#cff4d9');
  for (let i = 0; i < 6; i++) oval(ctx, -71 + hash(i + 95) * 140, -356 + hash(i + 100) * 70, 1.3, 1.3, '#c5ece3');
  pine(ctx, -46, -142, 1.45, '#234252');
  pine(ctx, 33, -144, 2.12, '#234252');
  ctx.restore();
  line(ctx, 0, -387, 0, -143, '#202031', 8);
  line(ctx, -85, -256, 85, -256, '#202031', 8);
  box(ctx, -97, -147, 194, 10, 3, '#644f58');
  ctx.restore();
}

function kitchen(ctx, width, ground, zoom, travel, hills) {
  const wall = ground - 317 * zoom;
  ctx.fillStyle = hills[0];
  ctx.fillRect(0, wall, width, ground - wall);
  ctx.fillStyle = '#b77e722a';
  ctx.fillRect(0, wall, width, 3 * zoom);
  for (let row = 0; row < 6; row++) {
    repeat(width, 98 * zoom, travel * 0.34 + row % 2 * 49 * zoom, (x, i) => {
      const y = wall + row * 62 * zoom;
      if (y + 58 * zoom > ground) return;
      box(ctx, x + 2 * zoom, y + 3 * zoom, 94 * zoom, 56 * zoom, 2 * zoom,
        hash(i + row * 13) > 0.48 ? '#26233339' : '#b4847810', '#30283640', 2 * zoom);
    });
  }
  repeat(width, 730 * zoom, travel * 0.52 + 47 * zoom, (x) => {
    ctx.fillStyle = hills[2];
    ctx.fillRect(x + 8 * zoom, 0, 20 * zoom, ground - 64 * zoom);
    windowScene(ctx, x + 500 * zoom, ground, zoom);
    ctx.save();
    ctx.translate(x + 245 * zoom, ground);
    ctx.scale(zoom, zoom);
    glow(ctx, 0, -270, 175, '#d17b554e');
    line(ctx, -138, -402, 136, -402, '#ad786e', 5);
    [-104, -24, 65].forEach((pan, i) => {
      const size = 28 + i * 4;
      box(ctx, pan - 4, -389 - i * 5, 8, 39 + i * 5, 3, '#9c685e', '#2d2331', 3);
      oval(ctx, pan, -327, size, size + 2, '#814d4d', '#29212e', 5);
      oval(ctx, pan, -327, size - 6, size - 4, null, '#d88c66', 3);
    });
    box(ctx, -192, -146, 327, 152, 3, '#483345', '#2a2331', 5);
    for (let i = 0; i < 3; i++) {
      box(ctx, -172 + i * 91, -123, 81, 124, 6, '#634454', '#332534', 4);
      line(ctx, -149 + i * 91, -105, -118 + i * 91, -105, '#ae786d', 4);
    }
    box(ctx, -210, -164, 370, 19, 4, '#9a6c61', '#2c2331', 5);
    for (let i = 0; i < 5; i++) {
      const h = 30 + i % 3 * 9;
      box(ctx, -155 + i * 50, -161 - h, 34, h, 5, i % 2 ? '#645064' : '#91645e', '#3c2937', 3);
      box(ctx, -157 + i * 50, -164 - h, 38, 7, 2, '#ad8478');
    }
    ctx.restore();
  });
}

function track(ctx, width, height, ground, zoom, travel, colors, night) {
  ctx.fillStyle = vertical(ctx, ground, height, colors);
  ctx.fillRect(0, ground, width, height - ground);
  line(ctx, 0, ground + 1, width, ground + 1, night ? '#b88683' : '#efbd83', 4 * zoom);
  line(ctx, 0, ground + 8 * zoom, width, ground + 8 * zoom, night ? '#2b2331' : '#a45f43', 3 * zoom);
  for (let row = 0; row < 6; row++) {
    const y = ground + (32 + row * 25) * zoom;
    if (y >= height) break;
    repeat(width, (night ? 110 : 85) * zoom, travel + row * 43 * zoom, (x, i) => {
      if (night) {
        line(ctx, x, y - 18 * zoom, x + 15 * zoom, y + 7 * zoom, '#291f333d', 2 * zoom);
        line(ctx, x, y + 7 * zoom, x + 110 * zoom, y + 7 * zoom, '#c0887724', 1);
      } else {
        oval(ctx, x, y + hash(i + row) * 13 * zoom, (4 + 14 * hash(i * 17)) * zoom, (1 + hash(i)) * zoom, '#623d352c');
        oval(ctx, x + 37 * zoom, y + 9 * zoom, 2.3 * zoom, 1 * zoom, '#e3ab7044');
      }
    });
  }
}

const FEATHERS = [
  [-110, -50, -81], [-91, -79, -61], [-65, -110, -45],
  [-35, -126, -27], [1, -134, -12], [32, -132, 7],
];

function turkey(ctx, x, y, size, stride, duck = false, airborne = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size * (duck ? 0.55 : 1));
  ctx.translate(-4, -2);
  const run = Math.sin(stride) * (airborne ? 8 : 17);
  for (const [hip, swing, color] of [[-5, -run, '#d98c45'], [29, run, '#f5ac59']]) {
    const knee = hip + swing * .48 - 6;
    const foot = hip + swing;
    ctx.beginPath();
    ctx.moveTo(hip, -39);
    ctx.lineTo(knee, -15);
    ctx.lineTo(foot, -1);
    ctx.lineTo(foot + 17, -3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.stroke();
  }
  for (const [dx, dy, angle] of FEATHERS) {
    ctx.save();
    ctx.translate(dx + 21, dy - 26);
    ctx.rotate(angle * Math.PI / 180 + Math.sin(stride * 0.38) * .027);
    shape(ctx, 'M-3 83C-26 69 -39 25 -39 -11C-39 -41 -26 -59 -3 -60C22 -61 37 -45 38 -15C40 24 27 64 8 83Z', '#5f303b', INK, 4);
    shape(ctx, 'M-34 0Q-6 16 34 4L31 23Q-2 32 -30 19Z', '#edaa58');
    shape(ctx, 'M-30 19Q-2 32 31 23L25 39Q-2 45 -24 34Z', '#bb5841');
    shape(ctx, 'M2 11L4 -39', null, '#cc805b77', 3.5);
    ctx.restore();
  }
  shape(ctx, 'M-64 -71C-57 -103 -24 -123 14 -117C30 -114 50 -98 57 -109C65 -125 54 -144 61 -159C66 -179 87 -188 101 -177C118 -165 119 -145 111 -130C106 -120 105 -103 106 -88C107 -49 81 -28 41 -23C-3 -15 -66 -27 -64 -71Z', '#984a39', INK, 6);
  shape(ctx, 'M37 -35C72 -48 92 -68 91 -94C90 -110 78 -114 72 -129C89 -120 98 -108 99 -86C99 -56 75 -36 37 -35Z', '#ad543b');
  shape(ctx, 'M-58 -66C-34 -113 25 -114 50 -84C65 -63 55 -44 34 -39C2 -28 -48 -41 -58 -66Z', '#bb6841', INK, 6);
  shape(ctx, 'M-46 -63Q-14 -64 19 -82', null, '#efa160', 4.5);
  shape(ctx, 'M-35 -52Q-5 -49 32 -64', null, '#8f4436', 3.5);
  oval(ctx, 87, -157, 26, 29, '#f4bb7a', INK, 5.5, .15);
  shape(ctx, 'M69 -176L59 -185L74 -184L85 -193L90 -182L99 -180Z', '#db644b', INK, 4.5);
  oval(ctx, 91, -162, 12.5, 15, CREAM, null, 1, .18);
  oval(ctx, 96, -161, 7, 9, '#30232c', null, 1, .12);
  oval(ctx, 98, -165, 2.4, 2.4, '#fff8e7');
  shape(ctx, 'M105 -160L135 -151L109 -143Z', '#ffcf66', INK, 4.5);
  shape(ctx, 'M103 -148C111 -146 115 -131 114 -125C110 -115 101 -119 99 -127C96 -136 98 -145 103 -148Z', '#cc4b3f', INK, 4);
  ctx.restore();
}

function farmer(ctx, x, y, size, stride, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const swing = Math.sin(stride) * 14;
  if (night) glow(ctx, 49, -37, 78, '#ed994d70');
  for (const [hip, swingOffset, trouser] of [[-8, -swing, '#3f6461'], [11, swing, '#507571']]) {
    ctx.save();
    ctx.translate(hip, -64);
    ctx.rotate(swingOffset / 55);
    shape(ctx, 'M-11 0H14L10 44 19 53Q24 58 17 61H-9L-12 54Z', trouser, INK, 4);
    shape(ctx, 'M-10 50L10 48L21 53V61H-14Z', '#593d36', INK, 4);
    ctx.restore();
  }
  shape(ctx, 'M-26 -55L-20 -101 -7 -118 26 -111 40 -89 28 -61 18 -51Z', '#a65b45', INK, 4);
  shape(ctx, 'M-14 -109L-5 -104 -8 -86 18 -81 26 -103 33 -98 23 -58 -24 -65Z', '#426763', INK, 3.5);
  box(ctx, -9, -82, 24, 14, 3, '#628581', '#365754', 2);
  oval(ctx, -7, -89, 2.8, 3.1, '#f3bf77');
  oval(ctx, 28, -83, 10, 22, '#ac6249', INK, 4, -.55);
  oval(ctx, 40, -65, 9, 9, '#d29a6e', INK, 3);
  oval(ctx, 10, -123, 22, 23, '#d59c6f', INK, 4);
  shape(ctx, 'M-9 -119Q-2 -110 8 -114L17 -115 31 -118Q27 -98 10 -100Q-7 -102 -9 -119Z', '#5e3d37', INK, 3);
  oval(ctx, -9, -122, 6, 8, '#dca376', INK, 2.8);
  oval(ctx, 25, -126, 2.2, 3.1, INK);
  oval(ctx, 32, -119, 7, 4.6, '#c78463', INK, 2.5);
  shape(ctx, 'M-17 -144L-8 -164 19 -170 36 -160 37 -140Z', '#dea662', INK, 4.5);
  oval(ctx, 10, -143, 46, 7, '#f1bc73', INK, 4, .13);
  if (night) {
    oval(ctx, 47, -57, 8, 9, null, '#422930', 3);
    box(ctx, 39, -54, 19, 32, 2, '#ffe39a', INK, 4);
    line(ctx, 46, -50, 46, -26, '#d9914a', 2);
    line(ctx, 52, -50, 52, -26, '#d9914a', 2);
  }
  ctx.restore();
}

function pumpkin(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, 'M-4 -44L1 -60 10 -63 8 -44Z', '#636447', INK, 4);
  oval(ctx, -13, -19, 27, 20, '#b45a39', INK, 4);
  oval(ctx, 16, -19, 26, 20, '#ba623c', INK, 4);
  oval(ctx, 0, -20, 23, 22, '#dc8147', INK, 4);
  shape(ctx, 'M-10 -33Q-19 -20 -12 -10', null, '#f6ab61', 3);
  ctx.restore();
}

function hazard(ctx, item, x, ground, zoom, time) {
  ctx.save();
  ctx.translate(x, ground);
  ctx.scale(zoom, zoom);
  if (item.hit) ctx.globalAlpha = .52;
  switch (item.kind) {
    case 'fence':
      for (const y of [-43, -31, -19, -7]) box(ctx, -2, y, 72, 7, 2, '#a26846', INK, 2.6);
      for (const post of [1, 53]) {
        ctx.save();
        ctx.translate(post, 0);
        shape(ctx, 'M0 0V-44L7 -54 14 -44V0Z', '#d4a06b', INK, 3);
        oval(ctx, 7, -35, 1.6, 1.7, '#744b3c');
        oval(ctx, 7, -14, 1.6, 1.7, '#744b3c');
        ctx.restore();
      }
      break;
    case 'hay':
      box(ctx, 0, -55, 74, 54, 13, '#be8849', INK, 4);
      for (let i = 0; i < 9; i++) line(ctx, 7 + hash(i) * 6, -49 + i * 5, 42, -49 + i * 5, i % 2 ? '#f2c777' : '#9c6839', 2);
      oval(ctx, 51, -29, 25, 31, '#e4af57', INK, 3.5);
      for (let i = 0; i < 4; i++) oval(ctx, 51, -29, 18 - i * 4, 22 - i * 4.5, null, '#ae773d', 1.8);
      shape(ctx, 'M25 -55Q11 -32 21 -2', null, '#704835', 3.5);
      break;
    case 'scarecrow':
      box(ctx, 30, -111, 6, 111, 2, '#8f654a', '#593c39', 2);
      shape(ctx, 'M-10 -64L0 -74 43 -77 69 -61 63 -47 46 -56 48 -39 11 -41 11 -56 1 -47Z', '#5a7b75', INK, 3.5);
      shape(ctx, 'M13 -69L40 -72 31 -58Z', '#a95240', INK, 2);
      oval(ctx, 28, -87, 14, 16, '#dbac73', INK, 3);
      shape(ctx, 'M8 -93L15 -100 18 -110 37 -110 42 -101 49 -95Q33 -89 8 -93Z', '#b17054', INK, 3);
      shape(ctx, 'M19 -88L24 -85M34 -86L38 -89M21 -79L29 -75 36 -81M-7 -61L-17 -57M-5 -57L-14 -50M64 -59L73 -54M65 -55L73 -48', null, INK, 2);
      break;
    case 'knife':
      ctx.translate(29, -57);
      ctx.rotate(.22);
      shape(ctx, 'M-16 -7H16V31Q13 50 -14 59L-18 52Z', '#b2ccd0', INK, 4);
      shape(ctx, 'M-14 51Q7 43 11 27L13 -3H16V32Q13 50 -13 56Z', '#fff1ca');
      box(ctx, -15, -37, 30, 36, 5, '#a2654d', INK, 4);
      oval(ctx, 0, -26, 2.8, 2.8, '#f8c88a');
      oval(ctx, 0, -13, 2.8, 2.8, '#f8c88a');
      break;
    case 'oven':
      glow(ctx, 47, -35, 74, '#f28d4b39');
      box(ctx, 5, -10, 14, 13, 3, '#53333e', INK, 3);
      box(ctx, 74, -10, 14, 13, 3, '#53333e', INK, 3);
      box(ctx, 0, -72, 94, 70, 9, '#a26255', INK, 4);
      box(ctx, -1, -76, 96, 16, 4, '#b27b63', INK, 3);
      for (const knob of [13, 45, 77]) oval(ctx, knob, -68, 3.4, 3.4, '#f6cb85', INK, 1.5);
      box(ctx, 11, -54, 72, 43, 6, '#603440', '#462836', 4);
      box(ctx, 17, -49, 60, 34, 3, vertical(ctx, -49, -15, ['#6b353a', '#c55a44', '#f8a653']));
      line(ctx, 19, -54, 74, -54, '#eac191', 3);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(23 + 15 * i, -15);
        ctx.scale(1, .77 + .23 * Math.sin(time * 11 + i * 6));
        shape(ctx, 'M-7 0L0 -19 7 0Z', i % 2 ? '#ffe9a5' : '#ffbd73');
        ctx.restore();
      }
      break;
  }
  ctx.restore();
}

function pickup(ctx, item, x, ground, zoom, time) {
  ctx.save();
  ctx.translate(x, ground + item.y * zoom + Math.sin(time * 5 + item.x * .03) * 3 * zoom);
  ctx.scale(zoom, zoom);
  if (item.kind === 'feather') {
    glow(ctx, 0, 0, 22, '#9fe8df72');
    shape(ctx, 'M-9 12Q-15 0 -1 -12Q12 -20 13 -9Q13 4 -2 10L-11 15Z', '#a0d8d9', INK, 2.5);
    shape(ctx, 'M-10 13L8 -10M-4 6L-6 -1M1 1L7 0', null, '#4e838d', 1.4);
  } else {
    glow(ctx, 0, 0, 22, '#ffca6774');
    shape(ctx, 'M-8 9Q-15 2 -8 -8Q-2 -19 7 -14Q15 -10 9 3L4 10Z', '#f6c460', INK, 2.6);
    for (const [kx, ky] of [[-4,-5],[1,-9],[5,-4],[-2,0],[2,3]]) oval(ctx, kx, ky, 2, 2.7, '#ffed9d');
    shape(ctx, 'M-7 11L-12 4 -11 -2 -3 5 7 1 3 11 -4 16Z', '#7fa46e', INK, 2.4);
  }
  ctx.restore();
}

function halo(ctx, x, y, radius, time, night = false) {
  glow(ctx, x, y, radius * 1.5, night ? '#48b6ae69' : '#fff1a482');
  oval(ctx, x, y, radius, radius, night ? '#3f8e8b12' : '#fff0b928', night ? '#82d9c896' : '#fff2beac', 2);
  ctx.save();
  ctx.setLineDash([3, 6]);
  oval(ctx, x, y, radius * 1.08, radius * 1.08, null, night ? '#a9e7c780' : '#ffefbeb5', 1.4);
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const angle = i * 1.05 + time * .07;
    star(ctx, x + Math.cos(angle) * radius * 1.06, y + Math.sin(angle) * radius * 1.03, 3 + hash(i) * 4, '#fff0b5');
  }
}

function gate(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  glow(ctx, 0, -69, 132, '#42b3b477');
  box(ctx, -57, -134, 114, 140, [36, 36, 4, 4], '#18323c', '#508786', 7);
  glow(ctx, 0, -55, 64, '#3cb6af66');
  pine(ctx, -27, -8, 1.28, '#28666b');
  pine(ctx, 24, -8, .98, '#398887');
  box(ctx, -69, -98, 10, 104, 2, '#397576', '#25424b', 3);
  box(ctx, 59, -98, 10, 104, 2, '#397576', '#25424b', 3);
  box(ctx, -44, -115, 88, 20, 3, '#294c51', '#6d9c88', 2);
  ctx.fillStyle = CREAM;
  ctx.font = '900 8px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST GATE', 0, -102);
  ctx.restore();
}

function updateHud(elements, world, screen) {
  const { score, distance, lives, level, levelName, bell, bellBox, chase, chaseText, routeProgress } = elements;
  score.textContent = String(world.score).padStart(3, '0');
  distance.textContent = world.distance;
  lives.textContent = '♥'.repeat(world.lives) + '♡'.repeat(MAX_LIVES - world.lives);
  lives.setAttribute('aria-label', world.lives + ' of ' + MAX_LIVES + ' lives');
  level.textContent = String(world.levelIndex + 1).padStart(2, '0') + ' / ' + String(LEVELS.length).padStart(2, '0');
  levelName.textContent = world.level.name;
  const ringing = world.surge > 0;
  const seconds = Math.max(0, Math.ceil(world.level.bell - world.time));
  bell.textContent = ringing ? 'RINGING!' : Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  bellBox.classList.toggle('ringing', ringing);
  const inRun = ['playing', 'paused', 'level-clear'].includes(screen);
  chase.hidden = !inRun || (!ringing && world.pursuit > 160);
  chaseText.textContent = ringing ? 'FARMER SPRINTING' : 'FARMER CHASING';
  const pressure = Math.min(99, 28 + (158 - world.pursuit) * .44 + (ringing ? 15 : 0));
  chase.style.setProperty('--pressure', pressure + '%');
  routeProgress.style.width = Math.min(100, world.distance / TOTAL_METRES * 100) + '%';
}

export function createRenderer(canvas, elements) {
  const ctx = canvas.getContext('2d');
  const grain = Array.from({ length: 2150 }, (_, i) => [hash(i * 3), hash(i * 3 + 1), hash(i * 3 + 2)]);

  function draw(world, screen, time) {
    updateHud(elements, world, screen);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = globalThis.devicePixelRatio || 1;
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const title = screen === 'title';
    const escaped = screen === 'escaped';
    const mobile = width <= 650;
    const tall = height >= 570;
    const night = world.levelIndex === 2;
    const zoom = Math.min(1.35, Math.max(.49, width / 1280), Math.max(.48, height / 640));
    const sceneryZoom = mobile && escaped && tall ? .60 : zoom;
    const ground = height * (mobile && escaped && tall ? .71 : mobile && !title ? .71 : .767);
    const travel = title ? time * 16 * zoom : world.travel * zoom;
    const stage = world.level;
    ctx.fillStyle = vertical(ctx, 0, ground, stage.sky);
    ctx.fillRect(0, 0, width, height);
    if (night) kitchen(ctx, width, ground, sceneryZoom, travel, stage.hills);
    else outdoor(ctx, width, ground, sceneryZoom, travel, stage, title);
    track(ctx, width, height, ground, sceneryZoom, travel, stage.track, night);
    for (const [x, y, shade] of grain) {
      ctx.fillStyle = shade < .37 ? (night ? '#06091622' : '#683b3120') : (night ? '#f3dbbf1a' : '#fff3bd35');
      ctx.fillRect(x * width, y * height, shade > .985 ? 2 : 1, 1);
    }
    if (night) {
      for (let i = 0; i < 28; i++) {
        const x = ((hash(i + 12) * width - time * (3 + hash(i) * 8)) % width + width) % width;
        const y = height * (.14 + .61 * hash(i + 73)) + Math.sin(time * 1.9 + i) * 5;
        if (i % 3 === 0) glow(ctx, x, y, 8, '#bcf8cc56');
        star(ctx, x, y, .9 + hash(i + 59) * 1.5, i % 3 ? '#a3caab60' : '#bfeabf92');
      }
    }

    if (title) {
      const x = width * (mobile ? .55 : .765);
      const size = Math.min(width * (mobile ? .003 : .0018), height * (mobile ? .00149 : .00288));
      const base = mobile ? height * (tall ? .803 : .76) : ground + 20 * zoom;
      const bob = Math.sin(time * 3.2) * 4 * size;
      halo(ctx, x, base - 87 * size, 99 * size, time);
      oval(ctx, x, base + 6 * size, 99 * size, 14 * size, '#43272a30');
      pumpkin(ctx, width * (mobile ? .15 : .44), ground + (mobile ? 9 : 26) * zoom, zoom * 1.36);
      if (!mobile) pumpkin(ctx, width + 10, ground + 25 * zoom, zoom * 1.25);
      turkey(ctx, x - 11 * size, base + bob, size, time * 2.9);
      return;
    }

    if (escaped) {
      const x = width * .5;
      const base = height * (mobile && tall ? .436 : .40);
      const size = Math.min(width * .00184, height * .00105, .86);
      halo(ctx, x, base - 91 * size, 96 * size, time, true);
      gate(ctx, x + size * 21, base + 4, size * 1.45);
      turkey(ctx, x, base, size, .95, false, true);
      return;
    }

    const camera = mobile ? -27 * zoom : 0;
    const project = (x) => x * zoom + camera;
    for (const item of world.route) {
      const x = project(item.x - world.travel);
      if (x < -125 * zoom || x > width + 75 * zoom) continue;
      if (item.width) hazard(ctx, item, x, ground, zoom, time);
      else if (!item.hit) pickup(ctx, item, x, ground, zoom, time);
    }
    const runX = project(world.player.x) + 27 * zoom;
    const farmerGap = 62 + world.pursuit * .62 - (world.surge > 0 ? 35 : 0);
    const farmerX = Math.max(20 * zoom, project(world.player.x - farmerGap));
    oval(ctx, farmerX, ground - 1, 40 * zoom, 8 * zoom, '#39262b53');
    farmer(ctx, farmerX, ground + 1, zoom, time * (world.surge ? 21 : 15), night);
    oval(ctx, runX, ground - 1, (37 + world.player.y * .12) * zoom, 5 * zoom, '#382a303f');
    if (world.invulnerable && Math.floor(time * 16) % 2) ctx.globalAlpha = .6;
    const airborne = world.player.y < 0;
    turkey(ctx, runX, ground + world.player.y * zoom * 1.26 - (airborne ? 12 * zoom : 0),
      zoom * .56, time * 17, world.player.duck, airborne);
    ctx.globalAlpha = 1;
    if (!night && world.levelIndex === 0) {
      const hint = world.route.find((item) => item.width && !item.hit && item.x - world.travel > world.player.x + 140);
      if (hint && hint.x - world.travel < world.player.x + 600) {
        const x = project(hint.x - world.travel + hint.width / 2);
        const y = ground - 212 * zoom;
        box(ctx, x - 47 * zoom, y, 94 * zoom, 28 * zoom, 5 * zoom, '#ffe9b9', '#a16a4d', 1.4);
        ctx.font = '900 ' + Math.max(9, 13 * zoom) + 'px system-ui';
        ctx.fillStyle = '#68412f';
        ctx.textAlign = 'center';
        ctx.fillText(hint.kind === 'scarecrow' ? '↓  DUCK' : '↑  JUMP', x, y + 19 * zoom);
      }
    }
    for (const popup of world.popups) {
      const x = project(popup.x - world.travel) + 19 * zoom;
      const age = time - popup.time;
      if (x < -40 || x > width + 40) continue;
      const y = ground + (popup.y - 38 - age * 150) * zoom;
      ctx.globalAlpha = Math.min(1, (0.8 - age) * 7);
      box(ctx, x - 29 * zoom, y, 58 * zoom, 26 * zoom, 6 * zoom, INK);
      ctx.fillStyle = '#ffe29a';
      ctx.textAlign = 'center';
      ctx.font = '900 ' + Math.max(9, 15 * zoom) + 'px system-ui';
      ctx.fillText(popup.text, x, y + 18 * zoom);
    }
    ctx.globalAlpha = 1;
  }

  return { draw };
}
