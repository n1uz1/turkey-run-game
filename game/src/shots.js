import { STEP } from './config.js';

export function stageScreenshot(name, world) {
  if (name === 'start') return { screen: 'title', time: 1.4, best: 0 };
  let missedKnives = [];

  for (let frame = 0; frame < 120 * 120; frame++) {
    const ahead = nextHazard(world);
    const duck = ahead?.item.kind === 'scarecrow' && ahead.lead < 82;
    const jump = ahead && !missedKnives.includes(ahead.item) && ahead.item.kind !== 'scarecrow' && ahead.lead > 0
      && ahead.lead < 20 + world.pace * 0.24 && world.player.y === 0;
    const events = world.step(STEP, { move: 0, duck, jump });

    if (name === 'play' && world.distance >= 19 && world.player.y < -98) break;
    if (name === 'night' && world.levelIndex === 2 && world.surge > 0
        && world.gap < 128 && ahead?.item.kind === 'oven' && world.player.y < -73) break;
    if (events.includes('clear')) {
      if (name === 'play') break;
      world.completed += world.level.metres;
      world.startLevel(world.levelIndex + 1);
      if (name === 'night' && world.levelIndex === 2) {
        // Stumble before the bell so the lantern is close during the oven jump.
        missedKnives = world.route.filter((item) => item.kind === 'knife').slice(1, 3);
      }
    }
    if (events.includes('escaped')) return { screen:'escaped', time:world.time, best:world.score };
    if (events.includes('caught')) return { screen:'caught', time:world.time, best:world.score };
  }
  return { screen: 'playing', time: world.time, best: world.score };
}

function nextHazard(world) {
  const position = world.travel + world.player.x;
  const item = world.route.find((candidate) => candidate.width && !candidate.hit
    && candidate.x + candidate.width + 23 > position);
  return item ? { item, lead: item.x - position } : null;
}

export function screenshotName(params) {
  const name = params.get('shot');
  return ['start', 'play', 'night', 'end'].includes(name) ? name : null;
}
