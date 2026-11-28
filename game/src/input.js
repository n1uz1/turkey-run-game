const keyActions = {
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyP: 'pause', Escape: 'pause', KeyR: 'restart', KeyM: 'mute',
};

export function bindInput(canvas, touchControls, dispatch) {
  const keys = new Set();
  const pointers = new Map();
  const active = (action) => [...keys].some((key) => keyActions[key] === action)
    || [...pointers.values()].includes(action);
  let jump = false;
  let duckUntil = 0;

  function trigger(action) {
    const consumed = dispatch(action);
    if (consumed) return;
    if (action === 'jump') jump = true;
    if (action === 'duck') duckUntil = performance.now() + 275;
  }

  window.addEventListener('keydown', (event) => {
    const action = keyActions[event.code];
    if (!action || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    trigger(action);
  });

  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => {
    keys.clear();
    pointers.clear();
    jump = false;
    duckUntil = 0;
  });

  function pointerDown(event, action) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, action);
    trigger(action);
  }

  canvas.addEventListener('pointerdown', (event) => {
    const bounds = canvas.getBoundingClientRect();
    const action = event.clientX < bounds.left + bounds.width / 2 ? 'jump' : 'duck';
    pointerDown(event, action);
  });
  for (const button of touchControls.querySelectorAll('[data-action]')) {
    button.addEventListener('pointerdown', (event) => pointerDown(event, button.dataset.action));
    button.addEventListener('click', (event) => {
      if (event.detail === 0) trigger(button.dataset.action);
    });
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, (event) => pointers.delete(event.pointerId));
  }

  return {
    sample() {
      const input = {
        jump,
        duck: active('duck') || performance.now() < duckUntil,
        move: Number(active('right')) - Number(active('left')),
      };
      jump = false;
      return input;
    },
    clear() {
      jump = false;
      duckUntil = 0;
    },
  };
}
