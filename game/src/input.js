// STARFALL HARVEST — keyboard and mouse input. The skiff answers the
// arrow keys / A,D and follows the mouse; both feed the same target, so the
// game is playable with keyboard alone or mouse alone.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    left: false,
    right: false,
    mouseX: null,
    mouseActive: false,
    pressedStart: false,
    pressedPause: false,
    pressedMute: false,
    pressedRestart: false,
  };

  function refreshDirections() {
    input.left = keys.has('ArrowLeft') || keys.has('KeyA');
    input.right = keys.has('ArrowRight') || keys.has('KeyD');
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    refreshDirections();
    if (event.code === 'Enter' || event.code === 'Space') input.pressedStart = true;
    if (event.code === 'KeyP') input.pressedPause = true;
    if (event.code === 'KeyM') input.pressedMute = true;
    if (event.code === 'KeyR') input.pressedRestart = true;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    refreshDirections();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    refreshDirections();
  });

  function canvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }
  canvas.addEventListener('mousemove', (event) => {
    input.mouseX = canvasX(event.clientX);
    input.mouseActive = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    input.mouseX = canvasX(event.clientX);
    input.mouseActive = true;
    input.pressedStart = true;
  });

  input.consume = function consume() {
    const pressed = {
      start: input.pressedStart,
      pause: input.pressedPause,
      mute: input.pressedMute,
      restart: input.pressedRestart,
    };
    input.pressedStart = false;
    input.pressedPause = false;
    input.pressedMute = false;
    input.pressedRestart = false;
    return pressed;
  };
  return input;
}
