import { PLAYER } from './config.js';

const TAU = Math.PI * 2;
const INK = '#38272d';

function rect(g, x, y, w, h, fill) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
}

function round(g, x, y, w, h, r, fill, stroke, line = 3) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  paint(g, fill, stroke, line);
}

function oval(g, x, y, a, b, fill, stroke, line = 3, tilt = 0) {
  g.beginPath();
  g.ellipse(x, y, a, b, tilt, 0, TAU);
  paint(g, fill, stroke, line);
}

function paint(g, fill, stroke, line) {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = line; g.stroke(); }
}

function poly(g, points, fill, stroke, line = 3) {
  g.beginPath();
  for (const [index, [x, y]] of points.entries()) {
    if (index === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  if (fill) g.closePath();
  paint(g, fill, stroke, line);
}

function light(g, x, y, radius, color) {
  const glow = g.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, '#0000');
  oval(g, x, y, radius, radius, glow);
}

function label(g, words, x, y, size, color, family = 'system-ui', weight = 800) {
  g.font = `${weight} ${size}px ${family}`;
  g.textAlign = 'center';
  g.fillStyle = color;
  g.fillText(words, x, y);
}

function period(value, width) {
  return ((value % width) + width) % width;
}

function repeat(width, offset, interval, draw) {
  for (let index = -1; index <= Math.ceil(width / interval) + 1; index++) {
    draw(index * interval - period(offset, interval), index + Math.floor(offset / interval));
  }
}

function cloud(g, x, y, scale, color) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.beginPath();
  g.moveTo(-115, 13);
  g.bezierCurveTo(-110, -1, -84, -7, -67, -6);
  g.bezierCurveTo(-52, -43, 7, -55, 33, -18);
  g.bezierCurveTo(56, -22, 75, -13, 80, -1);
  g.bezierCurveTo(110, -2, 122, 9, 127, 13);
  g.quadraticCurveTo(14, 23, -115, 13);
  paint(g, color);
  g.restore();
}

function evergreen(g, x, y, size, fill) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  poly(g, [[0,-105],[22,-64],[15,-65],[36,-37],[24,-39],[48,-10],[9,-12],[9,2],[-6,2],[-6,-12],
    [-47,-9],[-27,-38],[-36,-36],[-16,-65],[-22,-62]], fill);
  g.restore();
}

function oak(g, x, y, scale, dusk, variant) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const tones = dusk ? ['#504058', '#72506a', '#9a6071']
    : variant % 2 ? ['#9b4c39', '#bd633c', '#df8b45'] : ['#8c5741', '#b77943', '#d6974b'];
  poly(g, [[-8,1],[-5,-75],[-22,-101],[-11,-99],[2,-81],[24,-113],[31,-109],[10,-71],[13,1]], tones[0]);
  oval(g, -32,-105,37,31,tones[0]);
  oval(g, 25,-108,42,34,tones[0]);
  oval(g, 0,-139,54,42,tones[1]);
  oval(g,-31,-126,38,31,tones[1]);
  oval(g,22,-132,35,31,tones[1]);
  oval(g,-7,-151,32,21,tones[2]);
  oval(g,32,-139,22,15,tones[2]);
  poly(g, [[2,-54],[-8,-92],[-38,-115],[-31,-115],[2,-98],[22,-120],[28,-121],[7,-92]], tones[0]);
  g.restore();
}

function barn(g, x, y, scale, dusk) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const wall = dusk ? '#673c4f' : '#a65945';
  const trim = dusk ? '#d88f7a' : '#f9c88b';
  poly(g, [[-154,0],[-154,-119],[-110,-177],[0,-205],[91,-156],[91,0]], wall, '#5e3943', 4);
  poly(g, [[91,0],[91,-156],[184,-134],[184,0]], dusk ? '#482f43' : '#824735');
  poly(g, [[-173,-112],[-132,-178],[0,-222],[105,-160],[196,-139],[180,-153],[7,-236],[-136,-194]], dusk ? '#382d46' : '#593840');
  poly(g, [[-162,-114],[-124,-176],[0,-213],[99,-151]], null, trim, 4);
  for (let x = -139; x <= 87; x += 18) {
    const top = x < -108 ? -127 : x < 0 ? -174 + x * -0.3 : -172 + x * 0.27;
    rect(g, x, top, 2, -top, '#57323c3b');
  }
  round(g,-81,-92,101,92,3,dusk ? '#36283b' : '#683e38',trim,5);
  poly(g,[[-79,-88],[15,-4],[15,-88],[-78,-4]],null,'#ac735b',3);
  rect(g,-32,-92,4,92,trim);
  round(g,-22,-160,33,37,4,dusk ? '#ffbb72' : '#623e38',trim,4);
  rect(g,-8,-160,3,37,trim);
  rect(g,-22,-144,33,3,trim);
  round(g,121,-104,63,104,2,dusk ? '#36283b' : '#683e38');
  if (dusk) light(g,-6,-142,68,'#ffb16b50');
  g.restore();
}

function fenceRail(g, width, y, travel, dusk) {
  const shadow = dusk ? '#553b54' : '#a5654b';
  const wood = dusk ? '#8d5966' : '#d39462';
  for (const height of [27, 52]) {
    rect(g, 0, y - height, width, 8, wood);
    rect(g, 0, y - height + 7, width, 3, shadow);
  }
  repeat(width, travel, 93, (x) => {
    poly(g, [[x-5,y+1],[x-5,y-68],[x+1,y-75],[x+8,y-67],[x+8,y+1]], wood, shadow, 2);
    rect(g,x+2,y-51,3,3,shadow);
    rect(g,x+2,y-26,3,3,shadow);
  });
}

function landscape(g, width, ground, level, travel, time, splash) {
  const dusk = level.name === 'The Old Barn';
  const sunX = splash ? width * 0.72 : width * 0.79;
  const sunY = ground * (splash ? 0.44 : 0.34);
  light(g, sunX, sunY, splash ? 285 : 215, dusk ? '#ffa87588' : '#fff4bcd9');
  if (dusk) {
    oval(g,sunX,sunY,46,46,'#ffe0b2');
    oval(g,sunX+19,sunY-13,39,40,level.sky[1]);
  } else {
    oval(g,sunX,sunY,splash ? 126 : 71,splash ? 126 : 71,'#ffd68e');
    oval(g,sunX,sunY,splash ? 111 : 61,splash ? 111 : 61,'#fff0b5');
  }

  repeat(width, travel * 0.09 + time * 7, 364, (x, index) => {
    cloud(g,x+77,ground*(0.26+0.10*period(index*3,4)),0.72+0.11*period(index,3),dusk ? '#d68e8e85' : '#fff3c7b5');
  });
  for (let layer = 0; layer < 3; layer++) {
    g.beginPath();
    g.moveTo(0,ground);
    const base = ground - 105 + layer * 33;
    for (let x = 0; x <= width + 20; x += 16) {
      const shift = x + travel * (0.1 + layer * 0.08);
      const y = base + Math.sin(shift / (135 + layer * 21) + layer * 6) * (34 - layer * 7)
        + Math.cos(shift / 73) * 11;
      g.lineTo(x,y);
    }
    g.lineTo(width,ground);
    g.closePath();
    paint(g,level.hills[layer]);
  }

  repeat(width,travel*0.23,115,(x,index) => {
    evergreen(g,x+15,ground-58,(0.32+period(index*7,8)*0.052),dusk ? '#63465e' : '#a2664d');
  });
  if (splash) {
    barn(g,width*0.6,ground-32,0.82,false);
    oak(g,width*0.94,ground-38,1.28,false,1);
    oak(g,width*0.15,ground-44,0.84,false,0);
  } else {
    repeat(width,travel*0.38 + 158,894,(x) => barn(g,x+324,ground-28,dusk ? 1.09 : 0.91,dusk));
    repeat(width,travel*0.43+84,354,(x,index) => oak(g,x+56,ground-22,0.72+period(index,3)*0.16,dusk,index));
  }
  fenceRail(g,width,ground-6,travel*0.72,dusk);
  repeat(width,travel*0.86,48,(x,index) => {
    const height = 8 + period(index*17,18);
    poly(g,[[x-17,ground+1],[x-12,ground-height*0.6],[x-4,ground-4],[x,ground-height],
      [x+4,ground-8],[x+13,ground-height*0.72],[x+17,ground+1]],dusk ? '#553a50' : '#8f6d4a');
  });
}

function kitchenWindow(g, x, y) {
  round(g,x-76,y-109,152,218,54,'#191e31','#171826',15);
  g.save();
  g.beginPath();
  g.roundRect(x-68,y-101,136,202,46);
  g.clip();
  const sky = g.createLinearGradient(x,y-100,x,y+108);
  sky.addColorStop(0,'#263950');
  sky.addColorStop(1,'#5e9096');
  rect(g,x-68,y-101,136,205,sky);
  light(g,x+29,y-52,52,'#c4ffdb75');
  oval(g,x+29,y-52,21,21,'#d1f3d9');
  for (let j = 0; j < 5; j++) {
    oval(g,x-49+j*23,y-74+period(j*13,35),1.3,1.3,'#c1e6de');
    evergreen(g,x-75+j*35,y+103,0.61+period(j*13,4)*0.19,'#244255');
  }
  rect(g,x-3,y-104,7,211,'#23263b');
  rect(g,x-71,y+5,143,7,'#23263b');
  g.restore();
  round(g,x-84,y+97,168,10,3,'#66515b');
}

function copperPan(g, x, y, size) {
  g.save();
  g.translate(x,y);
  g.scale(size,size);
  round(g,-4,-61,8,31,4,'#ac7768','#231d2c',3);
  oval(g,0,-58,2,2,'#241c2a');
  oval(g,0,1,30,31,'#9a514b','#27202f',4);
  oval(g,0,0,23,24,'#74404a','#d48762',3);
  poly(g,[[-19,-8],[-12,-16],[-1,-19]],null,'#e3a37d',2);
  g.restore();
}

function kitchen(g, width, ground, travel) {
  const tileTop = ground - 274;
  rect(g,0,tileTop,width,274,'#483848');
  for (let row = 0; row < 5; row++) {
    repeat(width,travel*0.22+row*39,83,(x,index) => {
      const tones = ['#4e3b4a','#503e4e','#564451','#493a4b'];
      round(g,x,tileTop+row*55,80,52,3,tones[period(index*3+row,4)]);
      rect(g,x+3,tileTop+row*55+3,72,1,'#c0888633');
    });
  }
  repeat(width,travel*0.31-210,635,(x) => {
    light(g,x+195,ground-270,226,'#f58e5855');
    kitchenWindow(g,x+426,ground-227);
    poly(g,[[x+4,0],[x+21,0],[x+22,ground-55],[x+1,ground-55]],'#282437');
    rect(g,x+91,ground-349,242,5,'#9a6a65');
    [120,190,269].forEach((dx,index) => copperPan(g,x+dx,ground-282,0.83+index*0.12));
    round(g,x+36,ground-140,295,18,4,'#8c5e5a','#282335',4);
    round(g,x+52,ground-119,257,119,3,'#473243','#272231',4);
    for (const dx of [63, 142, 221]) {
      round(g,x+dx,ground-104,69,94,5,'#594052','#302538',3);
      rect(g,x+dx+21,ground-91,26,4,'#9a706c');
    }
    for (let j=0;j<5;j++) {
      const bx=x+65+j*44;
      round(g,bx,ground-168-(j%3)*8,29,31+(j%3)*8,7,j%2 ? '#655367' : '#875956','#312738',3);
      round(g,bx-2,ground-170-(j%3)*8,33,6,2,'#a77c72');
    }
  });
  rect(g,0,ground-12,width,12,'#352737');
  rect(g,0,ground-13,width,4,'#986b6b');
}

function track(g, width, ground, height, level, travel, night) {
  const soil = g.createLinearGradient(0,ground,0,height);
  level.track.forEach((tone,index) => soil.addColorStop(index * 0.5,tone));
  rect(g,0,ground,width,height-ground,soil);
  rect(g,0,ground,width,3,night ? '#d39f8e' : '#f1bc7b');
  rect(g,0,ground+4,width,9,night ? '#644552' : '#98563c');

  for (let row=0; row<5; row++) {
    const y = ground + 13 + row*row*8 + row*5;
    repeat(width,travel*(1+row*0.025)+91*row,night ? 130 : 109,(x,index) => {
      const jitter = period(index*37+row*17,19);
      if (night) {
        poly(g,[[x,y-15],[x+13,y+10]],null,'#2b223449',2);
        rect(g,x+13,y,83,1,'#cd9a8e25');
      } else {
        oval(g,x+32,y+jitter,6+jitter*0.64,1.2+jitter*0.06,'#4c313538');
        oval(g,x+8,y+jitter+9,3,1,'#efb37a69');
      }
    });
  }
}

function paperGrain(g, width, height) {
  for (let index = 0; index < 2600; index++) {
    const x = period(index * 91.753 + (index % 7) * 11.5, width);
    const y = period(index * 51.361 + (index % 9) * 14.6, height);
    rect(g,x,y,index % 5 === 0 ? 2 : 1,1,index % 3 === 0 ? '#fff8d626' : '#30212a1d');
  }
}

function tailFeather(g, angle, length, tone) {
  g.save();
  g.rotate(angle);
  g.beginPath();
  g.moveTo(-6,9);
  g.bezierCurveTo(-14,-15,-22,-length+17,-14,-length+4);
  g.bezierCurveTo(-8,-length-6,8,-length-9,15,-length+4);
  g.bezierCurveTo(24,-length+20,12,-13,6,9);
  g.closePath();
  paint(g,tone,INK,3.7);
  g.clip();
  g.beginPath();
  g.ellipse(0,-length+9,29,21,0,0,TAU);
  paint(g,'#662f3c','#f2a14f',5);
  poly(g,[[0,-length+6],[0,-length+33],[-2,-length+73]],null,'#f8bc6960',2);
  g.restore();
}

function turkey(g, x, y, size, pose) {
  const { phase = 0, airborne = false, duck = false, squash = 0, hero = false, caught = false } = pose;
  const stride = hero ? 0.35 : Math.sin(phase * 1.05);
  g.save();
  g.translate(x,y);
  g.scale(size*(1+squash*0.13),size*(duck ? 0.54 : 1-squash*0.16));
  if (airborne || hero) g.rotate(-0.1);

  g.save();
  g.translate(-13,-42);
  const colors = ['#e0964d','#d16444','#eb994c','#ce503e','#f3ad58','#dd6541','#e79549'];
  for (let index = 0; index < 7; index++) {
    tailFeather(g, -1.33 + index*0.255 + Math.sin(phase)*0.021, 57 + 5*Math.sin(index/6*Math.PI),colors[index]);
  }
  g.restore();

  for (const side of [-1,1]) {
    const foot = side*stride*18;
    const lift = airborne ? -10 : -Math.max(0,side*stride*7);
    const leg = [[side*9,-25],[side*8-foot*0.35,-12],[side*9+foot,lift-2],
      [side*9+foot+12,lift-2],[side*9+foot+16,lift]];
    poly(g,leg,null,INK,7);
    poly(g,leg,null,'#ec9950',4);
  }

  g.beginPath();
  g.moveTo(-36,-45);
  g.bezierCurveTo(-28,-60,-1,-69,18,-57);
  g.bezierCurveTo(28,-52,26,-62,26,-76);
  g.bezierCurveTo(23,-85,29,-92,41,-91);
  g.bezierCurveTo(57,-87,51,-74,48,-70);
  g.bezierCurveTo(46,-61,43,-54,44,-45);
  g.bezierCurveTo(43,-24,26,-15,6,-14);
  g.bezierCurveTo(-14,-14,-38,-23,-36,-45);
  paint(g,'#98493e',INK,4);

  oval(g,13,-34,23,16,'#ad563d',null,0,-0.3);
  g.save();
  g.translate(-1,-39);
  g.rotate((airborne ? -0.36 : 0.03) + Math.sin(phase*1.5)*(airborne ? 0.33 : 0.17));
  g.beginPath();
  g.moveTo(18,-9);
  g.quadraticCurveTo(7,-22,-13,-16);
  g.quadraticCurveTo(-29,-12,-34,10);
  g.quadraticCurveTo(-31,13,-23,12);
  g.quadraticCurveTo(-6,23,12,12);
  g.quadraticCurveTo(23,8,18,-9);
  paint(g,'#c66c45',INK,3.3);
  poly(g,[[-26,7],[-10,4],[1,-3]],null,'#f3a15d',2.3);
  poly(g,[[-20,13],[-5,10],[7,4]],null,'#8d453d',2);
  g.restore();

  oval(g,40,-80,15,15,caught ? '#e37e68' : '#f2b27d',INK,3.7);
  poly(g,[[49,-80],[65,-73],[49,-69]],'#ffd16b',INK,2.8);
  g.beginPath();
  g.moveTo(50,-73);
  g.bezierCurveTo(48,-65,57,-64,51,-56);
  g.bezierCurveTo(42,-51,41,-66,44,-72);
  paint(g,'#df4c42',INK,2.7);
  poly(g,[[31,-90],[27,-96],[36,-94],[41,-99],[44,-93]],'#ed7554',INK,2.3);
  oval(g,42,-82,7.5,8.5,'#fff0c6');
  oval(g,44.5,-81,3.9,5.3,INK);
  oval(g,46,-83,1.35,1.4,'#fff');
  poly(g,[[35,-89],[42,-92],[48,-89]],null,INK,2.5);
  g.restore();
}

function farmer(g, x, y, size, phase, night, grab, rushing) {
  g.save();
  g.translate(x,y);
  g.scale(size,size);
  const step = grab ? 0 : Math.sin(phase);
  for (const side of [-1,1]) {
    const foot = side*step*25;
    const lift = -Math.max(0,side*step*10);
    poly(g,[[side*11,-51],[side*12+foot*0.44,-28],[side*11+foot,lift-6]],null,INK,21);
    poly(g,[[side*11,-51],[side*12+foot*0.44,-28],[side*11+foot,lift-6]],null,side > 0 ? '#527071' : '#3d5059',14);
    round(g,side*11+foot-7,lift-10,23,10,4,'#714338',INK,3);
  }
  g.save();
  g.rotate(rushing || grab ? 0.21 : 0.11);
  const reach = grab ? 50 : 22 + step*18;
  const handY = grab ? -69 : -55 - step*17;
  poly(g,[[-13,-81],[-25-step*11,-61],[-22-step*15,-49]],null,INK,19);
  poly(g,[[-13,-81],[-25-step*11,-61],[-22-step*15,-49]],null,'#a94b43',13);
  round(g,-21,-91,44,49,[12,13,8,9],'#b85a48',INK,4);
  poly(g,[[-14,-89],[-6,-90],[-3,-68],[11,-68],[13,-92],[19,-90],[22,-48],[-17,-48]],
    '#567476',INK,3);
  round(g,-8,-62,22,12,3,'#6e8b83','#394c57',2);
  oval(g,-6,-72,2.5,2.5,'#e8ac6a');
  oval(g,13,-72,2.5,2.5,'#e8ac6a');
  oval(g,8,-105,22,22,'#e6a478',INK,4);
  oval(g,-10,-103,7,8,'#f1b27b',INK,2.5);
  oval(g,28,-103,7,5,'#d38564',INK,2.4);
  poly(g,[[-5,-98],[7,-94],[24,-99],[24,-89],[12,-83],[0,-86]],'#75403c',INK,2.4);
  poly(g,[[7,-98],[16,-102],[27,-97],[18,-94]],'#52353a');
  poly(g,[[13,-113],[22,-110]],null,INK,3);
  oval(g,19,-105,2.4,3.5,INK);
  poly(g,[[-22,-119],[-16,-137],[-8,-143],[16,-140],[25,-119]],'#d58e4f',INK,4);
  poly(g,[[-17,-125],[23,-125],[25,-119],[-20,-117]],'#884841');
  oval(g,2,-119,39,6,'#ebaa5c',INK,3);
  poly(g,[[19,-78],[28,-64],[reach,handY]],null,INK,18);
  poly(g,[[19,-78],[28,-64],[reach,handY]],null,'#bf6250',12);
  oval(g,reach,handY,9,8,'#e3a074',INK,3);

  if (night && !grab) {
    const ly = handY+20;
    light(g,reach+4,ly+10,107,'#ffb75d76');
    g.beginPath();
    g.arc(reach+4,ly-12,6,Math.PI,TAU);
    paint(g,null,INK,2.5);
    round(g,reach-5,ly-12,18,28,4,'#f7b550',INK,3);
    round(g,reach-1,ly-8,10,18,2,'#ffecae');
    rect(g,reach+2,ly-10,2,22,'#8e593c');
    rect(g,reach-8,ly+12,24,5,'#543741');
  }
  g.restore();
  g.restore();
}

function pumpkin(g,x,y,scale,night) {
  g.save();
  g.translate(x,y);
  g.scale(scale,scale);
  poly(g,[[-3,-24],[1,-36],[6,-38],[5,-25]],night ? '#42565a' : '#656145',INK,2.5);
  oval(g,-10,-14,14,13,'#c26340',INK,2.5);
  oval(g,10,-14,14,13,'#c26340',INK,2.5);
  oval(g,0,-14,13,14,'#e58344',INK,2.5);
  poly(g,[[-4,-22],[-8,-16],[-7,-10]],null,'#f4aa62',2);
  g.restore();
}

function gate(g, x, y, night) {
  const fill = night ? '#47706f' : '#8e6651';
  const trim = night ? '#9ad0ba' : '#f5c385';
  if (night) {
    light(g,x+28,y-102,225,'#70dac582');
    round(g,x-72,y-213,200,223,83,'#264856',trim,6);
    for (let j=0;j<5;j++) evergreen(g,x-60+j*43,y-3,0.44+period(j*7,5)*0.17,'#173c49');
  }
  for (const xx of [x-79,x+120]) {
    round(g,xx,y-142,17,146,4,fill,INK,4);
    round(g,xx-4,y-147,25,11,3,trim,INK,3);
  }
  if (!night) {
    poly(g,[[x-57,y-51],[x+116,y-51],[x+116,y-40],[x-57,y-40]],fill,INK,3);
    poly(g,[[x-58,y-43],[x-58,y-104],[x+111,y-86],[x+111,y-74],[x-44,y-91],[x-44,y-43]],fill,INK,3);
  }
  round(g,x-48,y-176,149,37,5,'#2c3939',trim,3);
  label(g,night ? 'FOREST GATE' : 'THIS WAY  →',x+26,y-152,14,'#fbe5ad');
}

function fenceHazard(g) {
  for (const y of [-15,-38]) round(g,-5,y,78,9,2,'#ad724d',INK,3);
  for (const x of [0,51]) {
    poly(g,[[x,0],[x,-44],[x+7,-53],[x+15,-44],[x+15,0]],'#e0a568',INK,3.5);
    poly(g,[[x+5,-40],[x+5,-2]],null,'#f3c38b',2);
    oval(g,x+10,-32,2,2,'#805242');
    oval(g,x+10,-9,2,2,'#805242');
  }
}

function hayHazard(g) {
  round(g,-3,-52,77,52,[11,13,9,12],'#c88b43',INK,4);
  oval(g,50,-28,26,28,'#e7ab4f',INK,4);
  for (let j=0;j<12;j++) {
    const y=-43+j*3.36;
    poly(g,[[4+period(j*7,12),y],[29+period(j*13,14),y+3]],null,j%2 ? '#f7c97d' : '#a66c3f',2);
  }
  for (let j=0;j<3;j++) oval(g,51,-28,18-j*5.2,20-j*5.3,null,'#b47840',2,-0.2);
  poly(g,[[22,-51],[16,-30],[16,-4]],null,'#7a533e',4);
}

function scarecrowHazard(g, time) {
  poly(g,[[33,5],[33,-103]],null,'#48313c99',6);
  g.save();
  g.translate(36,-75);
  g.rotate(Math.sin(time*2.3)*0.09);
  poly(g,[[-53,8],[-36,-15],[-14,-13],[17,-13],[37,-5],[53,10],[44,18],[25,3],
    [21,32],[-20,30],[-24,4],[-45,21]],'#66847d',INK,3.5);
  poly(g,[[-44,10],[-56,17],[-55,10],[-64,12],[-59,7],[-62,3],[-49,4]],'#f8c378',INK,2);
  poly(g,[[46,8],[61,11],[56,14],[63,18],[54,19],[56,23],[42,16]],'#f8c378',INK,2);
  oval(g,0,-29,18,20,'#e3a967',INK,3);
  poly(g,[[-9,-30],[-3,-27],[9,-32]],null,INK,2);
  poly(g,[[-8,-20],[0,-16],[9,-23]],null,INK,2);
  poly(g,[[-24,-45],[-14,-50],[-8,-59],[10,-56],[16,-48],[28,-42],[-20,-39]],'#b87152',INK,3);
  poly(g,[[-11,-8],[0,-11],[15,-7],[8,7],[3,3]],'#d27055',INK,2);
  g.restore();
}

function knifeHazard(g, time) {
  g.save();
  g.translate(25,-38);
  g.rotate(0.22+0.03*Math.sin(time*3));
  poly(g,[[-18,31],[-16,-25],[16,-26],[19,7],[11,19],[-1,27]],'#b3ccd2',INK,4);
  poly(g,[[-14,23],[-4,20],[8,13],[14,4],[15,-17],[16,-26],[19,7],[11,19],[-1,27]],'#fff2cf');
  poly(g,[[-10,-20],[-11,7]],null,'#e9f1de',2);
  round(g,-14,-54,26,32,5,'#965445',INK,3.5);
  for (const y of [-45,-32]) oval(g,-2,y,3,3,'#f4c679');
  g.restore();
}

function ovenHazard(g, time) {
  light(g,45,-22,96,'#ff8c4d46');
  round(g,6,-16,13,21,3,'#69424a',INK,3);
  round(g,75,-16,13,21,3,'#69424a',INK,3);
  round(g,-1,-72,95,69,9,'#8e514d',INK,4);
  round(g,-2,-74,98,15,5,'#b5755f',INK,3);
  for (const x of [12,43,75]) oval(g,x,-66,3.5,3.5,'#ffd188',INK,1.6);
  round(g,9,-54,75,42,6,'#3f2838','#d38664',3);
  const window = g.createLinearGradient(0,-51,0,-12);
  window.addColorStop(0,'#603747');
  window.addColorStop(1,'#e5754c');
  round(g,15,-49,63,30,3,window);
  for (let j=0;j<4;j++) {
    const x=22+j*14;
    const h=8+7*Math.sin(time*7+j*2)**2;
    poly(g,[[x-5,-20],[x-2,-25],[x,-20-h],[x+3,-28],[x+6,-20]],j%2 ? '#ffcf74' : '#f49b5b');
  }
  round(g,17,-55,58,5,2,'#deb09a',INK,1.5);
}

function corn(g,x,y,time) {
  g.save();
  g.translate(x,y+Math.sin(time*5+x/56)*3);
  g.rotate(0.36);
  light(g,0,0,25,'#ffc45079');
  oval(g,0,0,9.5,13.5,'#ffce62',INK,2.5);
  for (let row=0;row<4;row++) {
    for (let col=0;col<3;col++) oval(g,-4+col*4.4,-7+row*4.5,1.6,1.75,row%2 ? '#e99a46' : '#fff0a2');
  }
  poly(g,[[-2,12],[-10,10],[-12,-1],[-3,4],[1,11],[8,1],[9,11],[2,15]],'#72945f',INK,1.7);
  g.restore();
}

function feather(g,x,y,time) {
  g.save();
  g.translate(x,y+Math.sin(time*4)*5);
  g.rotate(0.5+0.13*Math.sin(time*4));
  light(g,0,0,29,'#a4e9d6a8');
  g.beginPath();
  g.moveTo(0,-16);
  g.bezierCurveTo(15,-8,8,7,0,13);
  g.bezierCurveTo(-15,8,-12,-9,0,-16);
  paint(g,'#bef1dd','#395c60',2.5);
  poly(g,[[0,-10],[0,16]],null,'#4b817c',2);
  poly(g,[[-5,-3],[0,3],[6,-3]],null,'#78af9f',1.7);
  g.restore();
}

function shadow(g,x,y,width) {
  oval(g,x,y+3,width,7,'#2b202d44');
}

function obstacle(g,item,x,ground,time,night,hint) {
  const { kind, width } = item;
  if (!width) {
    if (kind === 'corn') corn(g,x,ground+item.y,time);
    else feather(g,x,ground+item.y,time);
    return;
  }
  shadow(g,x+width/2,ground,width*0.55);
  g.save();
  g.translate(x,ground);
  if (item.hit) g.globalAlpha = 0.54;
  if (kind === 'fence') fenceHazard(g);
  if (kind === 'hay') hayHazard(g);
  if (kind === 'scarecrow') scarecrowHazard(g,time);
  if (kind === 'knife') knifeHazard(g,time);
  if (kind === 'oven') ovenHazard(g,time);
  if (hint) {
    const duck = kind === 'scarecrow';
    const tag = duck ? '↓  DUCK' : '↑  JUMP';
    const y = duck ? -176 : -167;
    round(g,width/2-41,y-17,82,24,5,night ? '#31283b' : '#ffe7af',night ? '#ad766c' : '#b16a4d',1.5);
    label(g,tag,width/2,y,12,night ? '#ffcf8c' : '#653c3c');
  }
  g.restore();
}

function fireflies(g,width,ground,time,night) {
  for (let i=0;i<21;i++) {
    const x = period(width+56+i*161.3-time*(12+i%8),width+56)-28;
    const y = ground-(58+period(i*59.5,ground*0.74))+10*Math.sin(time+i*1.7);
    g.globalAlpha = 0.3+Math.sin(time*2+i)**2*0.6;
    if (night) light(g,x,y,11,'#aee8ba69');
    poly(g,[[x-3,y],[x+1,y-2],[x+4,y+1],[x,y+3]],night ? '#c2dab0' : '#f6c77d');
  }
  g.globalAlpha = 1;
}

function sparks(g,x,y,scale) {
  for (let index=0;index<8;index++) {
    const angle = index*TAU/8;
    const nx = x+Math.cos(angle)*scale*(1+0.18*period(index*5,4));
    const ny = y+Math.sin(angle)*scale*0.81;
    const r = 4+period(index*3,7);
    poly(g,[[nx-r,ny],[nx-1,ny-2],[nx,ny-r],[nx+2,ny-2],[nx+r,ny],[nx+2,ny+2],[nx,ny+r],[nx-1,ny+2]],
      index%2 ? '#fff0b6' : '#fcbf73','#a45b4840',1);
  }
}

function titleIllustration(g,width,height,ground,time,compact) {
  const x = width*(compact ? 0.53 : 0.766);
  const y = compact ? height*0.419 : ground+17;
  const size = compact ? Math.min(width/240,height/470) : Math.min(width/305,height/190);
  const ringY = y-48*size;
  light(g,x-4,ringY,106*size,'#fff5ba95');
  g.beginPath();
  g.arc(x-4,ringY,52*size,0,TAU);
  paint(g,'#ffdc8c89','#fff3bc',2);
  g.beginPath();
  g.arc(x-4,ringY,56*size,0,TAU);
  g.setLineDash([3,8]);
  paint(g,null,'#ffe9a7',1.5);
  g.setLineDash([]);
  sparks(g,x-6,ringY,53*size);
  if (!compact) {
    oval(g,x-8,y+3,57*size,10*size,'#56343651');
    pumpkin(g,x+81*size,y+13,size*0.62,false);
    pumpkin(g,x+101*size,y+16,size*0.35,false);
    pumpkin(g,x-100*size,y+11,size*0.56,false);
    poly(g,[[x-83*size,y+11],[x-74*size,y+2],[x-55*size,y+18],[x-97*size,y+18]],'#d89550');
  }
  turkey(g,x,y,size,{ hero:true, phase: Math.sin(time*1.7)*2 });
}

function finishIllustration(g,width,height,compact,escaped) {
  const x = width*(compact ? 0.52 : 0.73);
  const y = height*(compact ? 0.43 : 0.76);
  const size = compact ? Math.min(width/292,height/510) : 2.75;
  if (escaped) {
    light(g,x,y-75,185,'#b2df9b7a');
    gate(g,x-19,y+8,true);
    sparks(g,x,y-62,76*size);
    turkey(g,x,y,size,{ hero:true, phase:1.1 });
  } else {
    light(g,x,y-100,170,'#e6a76e66');
    turkey(g,x+31*size,y,size*0.8,{ caught:true });
    farmer(g,x-18*size,y,size,0,true,true,true);
  }
}

function drawField(g,width,height,world,screen,time) {
  const compact = width < 820;
  const title = screen === 'title';
  const finish = screen === 'escaped' || screen === 'caught';
  const night = world.levelIndex === 2;
  const ground = Math.round(height*(compact ? 0.68 : 0.765));
  const camera = compact ? 90 : 0;
  const travel = world.travel;
  const sky = g.createLinearGradient(0,0,0,ground);
  world.level.sky.forEach((tone,index) => sky.addColorStop(index/2,tone));
  rect(g,0,0,width,height,sky);
  if (night) kitchen(g,width,ground,travel);
  else landscape(g,width,ground,world.level,travel,time,title);
  track(g,width,ground,height,world.level,travel,night);
  fireflies(g,width,ground,time,night);

  if (title) {
    titleIllustration(g,width,height,ground,time,compact);
  } else if (finish) {
    rect(g,0,0,width,height,screen === 'escaped' ? '#18272c27' : '#2e202644');
    finishIllustration(g,width,height,compact,screen === 'escaped');
  } else {
    g.save();
    if (world.shake > 0) g.translate(Math.sin(time*113)*world.shake,Math.cos(time*141)*world.shake*0.45);
    const goalX = world.length+PLAYER.home-travel-camera;
    if (goalX < width+130) gate(g,goalX,ground,night);
    for (const item of world.route) {
      if (item.used) continue;
      const x = item.x-travel-camera;
      if (x < -130 || x > width+120) continue;
      const gap = x-(world.player.x-camera);
      const hint = item.width && gap > 145 && gap < 380;
      obstacle(g,item,x,ground,time,night,hint);
    }

    const playerX = world.player.x-camera;
    const farmerX = playerX-world.gap;
    const phase = time*(world.surge ? 23 : 17);
    shadow(g,farmerX,ground,40);
    shadow(g,playerX,ground,Math.max(12,44+world.player.y*0.17));
    for (const hit of world.particles) {
      g.globalAlpha = Math.min(0.46,hit.life);
      oval(g,hit.x-travel-camera,ground+hit.y,hit.radius,hit.radius*0.75,night ? '#f0ae8a' : '#fff0b2');
    }
    g.globalAlpha = 1;
    farmer(g,farmerX,ground,1.05,phase+1.6,night,false,world.surge);
    if (world.player.invulnerable) g.globalAlpha = Math.sin(time*38)>0 ? 0.43 : 1;
    turkey(g,playerX,ground+world.player.y,0.97,{
      phase, airborne:world.player.y<0, duck:world.player.duck, squash:world.player.squash,
    });
    g.globalAlpha = 1;
    for (const popup of world.popups) {
      g.globalAlpha = Math.min(1,popup.life*3);
      const x = popup.x-travel-camera;
      const y = ground+popup.y;
      round(g,x-27,y-18,54,24,6,'#372831');
      label(g,popup.label,x,y,15,popup.color);
    }
    g.restore();
  }
}

export function createRenderer(canvas, ui) {
  const g = canvas.getContext('2d', { alpha:false });
  g.lineJoin = 'round';
  g.lineCap = 'round';
  let width;
  let height;
  let scale;
  const grain = document.createElement('canvas');

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const { clientWidth, clientHeight } = canvas;
    const viewScale = clientWidth < 720 ? Math.min(clientWidth/620,clientHeight/595) : Math.min(clientWidth/1110,clientHeight/626);
    width = clientWidth/viewScale;
    height = clientHeight/viewScale;
    scale = viewScale*pixelRatio;
    canvas.width = Math.round(clientWidth*pixelRatio);
    canvas.height = Math.round(clientHeight*pixelRatio);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    grain.width = canvas.width;
    grain.height = canvas.height;
    const texture = grain.getContext('2d');
    texture.scale(scale,scale);
    paperGrain(texture,width,height);
  }

  let previousHud = '';
  function drawHUD(world) {
    const bell = world.surge ? 'RINGING!' : `0:${String(Math.ceil(world.bell)).padStart(2,'0')}`;
    const signature = [world.score,world.distance,world.lives,world.levelIndex,bell].join('|');
    if (signature !== previousHud) {
      ui.score.textContent = world.score.toString().padStart(3,'0');
      ui.distance.textContent = world.distance;
      ui.level.textContent = `0${world.levelIndex+1} / 03`;
      ui.levelName.textContent = world.level.name;
      ui.lives.textContent = '♥'.repeat(world.lives)+'♡'.repeat(3-world.lives);
      ui.lives.setAttribute('aria-label',`${world.lives} lives`);
      ui.bell.textContent = bell;
      previousHud = signature;
    }
    const danger = world.gap < 83;
    ui.bellBox.classList.toggle('urgent',world.surge > 0);
    ui.chase.classList.toggle('urgent',danger);
    ui.chase.style.setProperty('--pressure',`${Math.round(100*(1-world.gap/235))}%`);
    const chase = world.surge ? 'Farmer sprinting' : danger ? 'Farmer close' : 'Farmer chasing';
    if (ui.chaseText.textContent !== chase) ui.chaseText.textContent = chase;
    ui.routeProgress.style.setProperty('--progress',`${world.travel/world.length*100}%`);
  }

  resize();
  window.addEventListener('resize',resize);
  return {
    draw(world,screen,time) {
      g.setTransform(scale,0,0,scale,0,0);
      drawField(g,width,height,world,screen,time);
      g.setTransform(1,0,0,1,0,0);
      g.drawImage(grain,0,0);
      if (screen !== 'title') drawHUD(world);
    },
  };
}
