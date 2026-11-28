import { STEP } from './config.js';
import { createAudio } from './audio.js';
import { bindInput } from './input.js';
import { createRenderer } from './render.js';
import { screenshotName, stageScreenshot } from './shots.js';
import { TurkeyRun } from './world.js';

const element = (id) => document.getElementById(id);
const canvas = element('game');
const hud = element('hud');
const title = element('title');
const result = element('result');
const intermission = element('intermission');
const touchControls = element('touch-controls');
const routeGuide = element('route-guide');
const bottomBar = document.querySelector('.bottom');
const pauseButton = element('pause');
const muteButton = element('mute');
const status = element('status');
const chase = element('chase');
const continueButton = element('continue');
const restartButton = element('restart');

const renderer = createRenderer(canvas, {
  score: element('score'), distance: element('distance'), lives: element('lives'),
  level: element('level'), levelName: element('level-name'), bell: element('bell'),
  bellBox: element('bell-box'), chase, chaseText: element('chase-text'), routeProgress: element('route-progress'),
});
const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? Number(params.get('seed')) >>> 0 : Math.floor(Math.random()*4294967296);
const world = new TurkeyRun(seed);
const audio = createAudio();
const shot = screenshotName(params);
const BEST_KEY = 'gobble-escape-best';

let best = 0;
let screen = 'title';
let accumulator = 0;
let previous = performance.now();
let sceneTime = 0;
let clearAt = 0;
try { best = Math.max(0, Number.parseInt(localStorage.getItem(BEST_KEY),10) || 0); } catch {}

function announce(message) {
  status.textContent = message;
}

function updateMute() {
  muteButton.textContent = audio.muted ? 'Sound off' : 'Sound on';
  muteButton.setAttribute('aria-label',audio.muted ? 'Unmute sound' : 'Mute sound');
  muteButton.setAttribute('aria-pressed',String(audio.muted));
}

function setScreen(next) {
  screen = next;
  document.body.dataset.screen = next;
  const playing = next === 'playing';
  const paused = next === 'paused';
  const finished = next === 'caught' || next === 'escaped';
  title.hidden = next !== 'title';
  result.hidden = !finished;
  intermission.hidden = !paused && next !== 'level-clear';
  hud.hidden = !playing && intermission.hidden;
  chase.hidden = hud.hidden;
  routeGuide.hidden = !chase.hidden;
  pauseButton.hidden = !playing && !paused;
  pauseButton.innerHTML = paused ? 'Resume <kbd>P</kbd>' : 'Pause <kbd>P</kbd>';
  touchControls.hidden = !playing;
  bottomBar.hidden = finished;

  element('best').textContent = best;
  if (finished) {
    const escaped = next === 'escaped';
    element('result-kicker').textContent = escaped ? 'FOREST GATE REACHED' : 'THE FARMER CAUGHT YOU';
    element('result-title').textContent = escaped ? 'You escaped!' : 'Caught for dinner!';
    element('result-copy').textContent = escaped ? 'The forest is yours. Dinner is off.' : 'One more run and you might make the forest.';
    element('final-score').textContent = world.score;
    element('final-distance').textContent = world.distance;
    element('final-best').textContent = best;
    announce(`${element('result-title').textContent} Score ${world.score}. Distance ${world.distance} metres.`);
  }
}

function start() {
  audio.unlock();
  audio.play('gobble');
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  input.clear();
  world.reset();
  accumulator = 0;
  setScreen('playing');
  announce('Run started. The Farmyard. Three lives.');
}

function showIntermission(next, titleText, copy) {
  const paused = next === 'paused';
  element('intermission-kicker').textContent = paused ? 'RUN PAUSED' : `LEVEL ${world.levelIndex + 1} CLEAR  ·  +100`;
  element('intermission-title').textContent = titleText;
  element('intermission-copy').textContent = copy;
  continueButton.innerHTML = paused ? 'Resume <span aria-hidden="true">→</span>' : 'Keep running <span aria-hidden="true">→</span>';
  setScreen(next);
  announce(`${element('intermission-kicker').textContent}. ${titleText}. ${copy}`);
}

function advance() {
  world.completed += world.level.metres;
  world.startLevel(world.levelIndex + 1);
  input.clear();
  setScreen('playing');
  announce(`Level ${world.levelIndex+1}. ${world.level.name}. The pace has picked up.`);
}

function resume() {
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  input.clear();
  if (screen === 'level-clear') advance();
  else {
    setScreen('playing');
    announce('Run resumed.');
  }
}

function dispatch(action) {
  if (action === 'mute') {
    audio.toggle();
    updateMute();
    return true;
  }
  if (action === 'restart' || (screen === 'title' && ['jump','duck'].includes(action))) {
    start();
    return true;
  }
  if (screen === 'playing' && action === 'pause') {
    showIntermission('paused','Taking a breather?', 'The farmer can wait.');
    return true;
  }
  if (['paused','level-clear'].includes(screen) && ['pause','jump'].includes(action)) {
    resume();
    return true;
  }
  return screen !== 'playing';
}

let input;
function runFrame(now) {
  const elapsed = Math.min((now - previous) / 1000, 0.05);
  previous = now;
  if (screen === 'title') sceneTime += elapsed;
  if (screen === 'level-clear' && now >= clearAt) advance();
  if (screen === 'playing') {
    accumulator += elapsed;
    while (accumulator >= STEP && screen === 'playing') {
      accumulator -= STEP;
      for (const event of world.step(STEP,input.sample())) {
        audio.play(event === 'escaped' ? 'win' : event);
        if (event === 'hit') announce(`Hit. ${world.lives} lives left.`);
        if (event === 'bell') announce('Dinner bell. The farmer is sprinting.');
        if (event === 'clear') {
          clearAt = now + 2350;
          showIntermission('level-clear',`${world.level.name} clear!`,world.level.finish);
        }
        if (event === 'caught' || event === 'escaped') {
          best = Math.max(best,world.score);
          try { localStorage.setItem(BEST_KEY,String(best)); } catch {}
          setScreen(event);
        }
      }
    }
  } else {
    accumulator = 0;
  }
  renderer.draw(world,screen,screen === 'title' ? sceneTime : world.time);
  requestAnimationFrame(runFrame);
}

updateMute();
if (shot) {
  const staged = stageScreenshot(shot,world);
  best = staged.best;
  setScreen(staged.screen);
  requestAnimationFrame(() => {
    renderer.draw(world,screen,staged.time);
    window.addEventListener('resize',() => renderer.draw(world,screen,staged.time));
    window.__shotReady = true;
  });
} else {
  input = bindInput(canvas,touchControls,dispatch);
  element('start').addEventListener('click',start);
  restartButton.addEventListener('click',start);
  muteButton.addEventListener('click',() => dispatch('mute'));
  pauseButton.addEventListener('click',() => dispatch('pause'));
  continueButton.addEventListener('click',resume);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden && screen === 'playing') dispatch('pause');
  });
  setScreen('title');
  announce('Gobble Escape. Press Space or tap to start.');
  requestAnimationFrame(runFrame);
}
