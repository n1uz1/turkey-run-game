import { HAZARDS, LEVELS, MAX_LIVES, PIXELS_PER_METRE, PLAYER } from './config.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function seededRandom(seed) {
  let value = seed >>> 0 || 1;
  return () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return (value >>> 0) / 4294967296;
  };
}

function layTrack(level, random) {
  const route = [];
  const length = level.metres * PIXELS_PER_METRE;
  const [min, max] = level.spacing;
  let x = level === LEVELS[0] ? 822 : 878;

  for (let index = 0; x < length - 40; index++) {
    const kind = level.order[index % level.order.length];
    route.push({ kind, x, y: -(HAZARDS[kind].lift || 0), ...HAZARDS[kind] });
    if (kind === 'scarecrow') {
      route.push({ kind: 'corn', x: x - 7, y: -15 });
      route.push({ kind: 'corn', x: x + 70, y: -15 });
    } else {
      route.push({ kind: 'corn', x: x - 42, y: -88 });
      route.push({ kind: 'corn', x: x + 40, y: -125 });
      route.push({ kind: 'corn', x: x + 125, y: -83 });
    }
    if (index === 4 || index === 9) route.push({ kind: 'feather', x: x + 235, y: -25 });
    x += min + Math.round((max - min) * random());
  }

  for (const x of [450, 511, 572]) route.push({ kind: 'corn', x, y: -17 });
  return route.sort((a, b) => a.x - b.x);
}

export class TurkeyRun {
  constructor(seed) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.random = seededRandom(this.seed);
    this.effectsRandom = seededRandom(this.seed ^ 0x2fa801);
    this.player = { x: PLAYER.home, y: 0, vy: 0, duck: false, invulnerable: 0, squash: 0, buffer: 0 };
    this.lives = MAX_LIVES;
    this.score = 0;
    this.completed = 0;
    this.time = 0;
    this.startLevel(0);
  }

  startLevel(index) {
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.length = this.level.metres * PIXELS_PER_METRE;
    this.route = layTrack(this.level, this.random);
    this.player.x = PLAYER.home;
    this.player.y = this.player.vy = this.player.squash = this.player.buffer = 0;
    this.player.duck = false;
    this.travel = 0;
    this.bell = this.level.bell;
    this.surge = 0;
    this.gap = 177;
    this.stumble = 0;
    this.shake = 0;
    this.dustTimer = 0;
    this.particles = [];
    this.popups = [];
  }

  get distance() {
    return this.completed + Math.floor(this.travel / PIXELS_PER_METRE);
  }

  get pace() {
    return this.level.pace * (this.stumble > 0 ? 0.83 : 1);
  }

  step(dt, input) {
    const events = [];
    const player = this.player;
    this.time += dt;
    this.travel = Math.min(this.length, this.travel + this.pace * dt);
    this.shake = Math.max(0, this.shake - dt * 34);
    this.stumble = Math.max(0, this.stumble - dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.squash = Math.max(0, player.squash - dt * 4.8);
    player.buffer = input.jump ? 0.13 : Math.max(0, player.buffer - dt);

    const target = input.move ? player.x + input.move * PLAYER.speed * dt
      : player.x + (PLAYER.home - player.x) * Math.min(1, dt * 2.4);
    player.x = clamp(target, PLAYER.min, PLAYER.max);
    player.duck = input.duck && (player.y === 0 || player.vy >= 0);
    if (player.buffer && player.y === 0 && !player.duck) {
      player.vy = -PLAYER.jump;
      player.buffer = 0;
      events.push('jump');
    }
    if (player.y < 0 || player.vy < 0) {
      player.vy += (player.duck ? PLAYER.gravity * 1.85 : PLAYER.gravity) * dt;
      player.y += player.vy * dt;
      if (player.y >= 0) {
        player.y = player.vy = 0;
        player.squash = 1;
        this.emitDust(7);
      }
    }

    this.bell -= dt;
    if (this.bell <= 0) {
      this.bell += this.level.bell;
      this.surge = 2.8;
      events.push('bell');
    }
    this.surge = Math.max(0, this.surge - dt);
    const chaseRate = this.surge ? -47 : this.stumble ? -20 : player.duck ? 7 : 17;
    const retreat = Math.min(192, 162 + (player.x - PLAYER.home) * 0.24);
    this.gap = clamp(this.gap + chaseRate * dt, 0, this.surge ? 235 : Math.max(retreat, this.gap - 5 * dt));

    this.checkTrack(events);
    this.updateEffects(dt);
    if (this.lives <= 0 || this.gap <= 23) {
      this.gap = 34;
      this.lives = Math.max(0, this.lives);
      events.push('caught');
    } else if (this.travel >= this.length) {
      this.score += 100;
      events.push(this.levelIndex === LEVELS.length - 1 ? 'escaped' : 'clear');
    }
    return events;
  }

  checkTrack(events) {
    const player = this.player;
    const x = this.travel + player.x;
    const top = player.y - (player.duck ? PLAYER.crouch : PLAYER.stand);
    const left = x - PLAYER.width / 2;
    const right = x + PLAYER.width / 2;

    for (const item of this.route) {
      if (item.x - 20 > right) break;
      if (item.used || item.x + (item.width || 0) + 20 < left - 110) continue;

      if (!item.width) {
        if (Math.abs(item.x - x) > 31 || item.y + 13 < top || item.y - 13 > player.y) continue;
        item.used = true;
        if (item.kind === 'corn') {
          this.score += 10;
          this.popups.push({ x: item.x, y: item.y - 15, label: '+10', life: 0.85, color: '#ffe37e' });
        } else {
          const healed = this.lives < MAX_LIVES;
          this.lives = Math.min(MAX_LIVES, this.lives + 1);
          if (!healed) this.score += 25;
          this.popups.push({ x: item.x, y: item.y - 15, label: healed ? '+1 LIFE' : '+25', life: 0.85, color: '#abefdc' });
        }
        events.push(item.kind);
        continue;
      }

      if (!item.passed && item.x + item.width < left) {
        item.passed = true;
        if (!item.hit) {
          this.gap = Math.min(235, this.gap + (item.kind === 'scarecrow' ? 33 : 18));
          this.score += 5;
        }
        continue;
      }
      if (item.hit || player.invulnerable || item.x + 4 >= right || item.x + item.width - 4 <= left
          || top >= item.y || player.y <= item.y - item.height) continue;

      item.hit = true;
      this.lives--;
      player.invulnerable = 1.1;
      this.stumble = 0.75;
      this.gap = Math.max(0, this.gap - 41);
      this.shake = 12;
      this.emitDust(13);
      events.push('hit');
    }
  }

  emitDust(amount) {
    for (let index = 0; index < amount; index++) {
      const random = this.effectsRandom;
      this.particles.push({
        x: this.travel + this.player.x - 17 + random() * 22,
        y: -3 - random() * 7,
        vx: -30 - random() * 55, vy: -18 - random() * 50,
        radius: 2 + random() * 5, life: 0.42 + random() * 0.3,
      });
    }
  }

  updateEffects(dt) {
    this.dustTimer -= dt;
    if (this.player.y === 0 && this.dustTimer <= 0) {
      this.emitDust(this.player.duck ? 1 : 2);
      this.dustTimer = 0.065;
    }
    for (const speck of this.particles) {
      speck.x += speck.vx * dt;
      speck.y += speck.vy * dt;
      speck.life -= dt;
    }
    this.particles = this.particles.filter((speck) => speck.life > 0);
    for (const popup of this.popups) {
      popup.y -= 68 * dt;
      popup.life -= dt;
    }
    this.popups = this.popups.filter((popup) => popup.life > 0);
  }
}
