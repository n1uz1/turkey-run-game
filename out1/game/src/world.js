import { HAZARDS, LEVELS, MAX_LIVES, PIXELS_PER_METRE, PLAYER } from './config.js';

const SURGE_DURATION = 4.5;
const MAX_PURSUIT = 158;

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  };
}

export class TurkeyRun {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.reset();
  }

  reset() {
    this.random = seededRandom(this.seed);
    this.score = 0;
    this.lives = MAX_LIVES;
    this.completed = 0;
    this.startLevel(0);
  }

  startLevel(index) {
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.time = 0;
    this.travel = 0;
    this.distance = this.completed;
    this.pace = this.level.pace;
    this.surge = 0;
    this.pursuit = MAX_PURSUIT;
    this.invulnerable = 0;
    this.bellFired = false;
    this.finished = false;
    this.player = { x: PLAYER.home, y: 0, velocity: 0, duck: false };
    this.route = [];
    this.popups = [];
    this.spawnRoute();
    this.updateGap();
  }

  spawnRoute() {
    const { spacing, order, metres } = this.level;
    const finish = metres * PIXELS_PER_METRE + PLAYER.home;
    let x = this.levelIndex === 0 ? 848 : 630;
    let index = 0;
    if (this.levelIndex === 0) {
      for (const offset of [125, 209, 297, 390, 475]) {
        this.route.push({ kind: 'corn', x: PLAYER.home + offset, y: -31, hit: false });
      }
    }
    while (x < finish - 140) {
      const kind = order[index % order.length];
      this.route.push({ kind, x, ...HAZARDS[kind], hit: false });
      const interval = spacing[0] + this.random() * (spacing[1] - spacing[0]);
      for (const fraction of [0.31, 0.53, 0.72]) {
        const pickupX = x + interval * fraction;
        if (pickupX >= finish - 25) break;
        const feather = index % 4 === 2 && fraction === 0.53;
        const height = fraction === 0.72 && kind !== 'scarecrow' ? -49 : -29;
        this.route.push({ kind: feather ? 'feather' : 'corn', x: pickupX, y: height, hit: false });
      }
      x += interval;
      index++;
    }
  }

  updateGap() {
    const position = this.travel + this.player.x;
    const ahead = this.route.find((item) => item.width && !item.hit && item.x + item.width + 23 > position);
    this.gap = ahead ? Math.max(0, ahead.x - position) : Infinity;
  }

  reward(points, x, y) {
    this.score += points;
    this.popups.push({ text: `+${points}`, x, y, time: this.time });
  }

  step(dt, input) {
    if (this.finished) return [];
    const events = [];
    const { player } = this;
    this.time += dt;
    this.surge = Math.max(0, this.surge - dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    if (!this.bellFired && this.time + 1e-9 >= this.level.bell) {
      this.bellFired = true;
      this.surge = SURGE_DURATION;
      events.push('bell');
    }
    this.pace = this.level.pace * (this.surge > 0 ? 1.15 : 1);
    this.travel = Math.min(this.level.metres * PIXELS_PER_METRE, this.travel + this.pace * dt);
    this.distance = this.completed + Math.floor(this.travel / PIXELS_PER_METRE);

    if (input.jump && player.y === 0) player.velocity = -PLAYER.jump;
    player.duck = Boolean(input.duck);
    const gravity = PLAYER.gravity * (player.duck && player.y < 0 && player.velocity > 0 ? 1.55 : 1);
    player.velocity += gravity * dt;
    player.y = Math.min(0, player.y + player.velocity * dt);
    if (player.y === 0) player.velocity = 0;
    player.x = Math.max(PLAYER.min, Math.min(PLAYER.max, player.x + input.move * PLAYER.speed * dt));

    const position = this.travel + player.x;
    const half = PLAYER.width / 2;
    const top = player.y - (player.duck ? PLAYER.crouch : PLAYER.stand);
    this.pursuit += (this.surge > 0 ? -17 : 16) * dt;
    this.popups = this.popups.filter((popup) => this.time - popup.time < 0.8);
    for (const item of this.route) {
      if (item.x > position + half + 15) break;
      if (item.hit) continue;
      if (!item.width) {
        if (Math.abs(item.x - position) > half + 11 || top > item.y + 10 || player.y < item.y - 10) continue;
        item.hit = true;
        if (item.kind === 'corn') this.reward(10, item.x, item.y - 16);
        else if (this.lives === MAX_LIVES) this.reward(25, item.x, item.y - 16);
        else {
          this.lives++;
          this.popups.push({ text: '+♥', x: item.x, y: item.y - 16, time: this.time });
        }
        continue;
      }

      const bottom = -(item.lift ?? 0);
      const right = item.x + item.width;
      if (right < position - half) {
        if (!item.passed) {
          item.passed = true;
          this.pursuit += 14;
          this.score += 10;
        }
      } else if (item.x < position + half && player.y > bottom - item.height && top < bottom && !this.invulnerable) {
        item.hit = true;
        this.lives--;
        this.invulnerable = 1.05;
        this.pursuit -= 43;
        events.push('hit');
        if (this.lives === 0) break;
      }
    }
    this.pursuit = Math.min(MAX_PURSUIT, this.pursuit);
    this.updateGap();
    if (this.lives === 0 || this.pursuit <= 0) {
      this.finished = true;
      events.push('caught');
    } else if (this.travel >= this.level.metres * PIXELS_PER_METRE) {
      this.finished = true;
      this.score += 100;
      events.push(this.levelIndex === LEVELS.length - 1 ? 'escaped' : 'clear');
    }
    return events;
  }
}
