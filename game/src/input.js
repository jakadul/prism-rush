// Keyboard and mouse state, turned into one input frame per simulation step.

const MOVE_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

export function createInput(canvas, logicalWidth, logicalHeight) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: logicalWidth / 2, y: logicalHeight / 2, left: false, leftClicked: false, rightClicked: false };

  const toLogical = (e) => {
    const box = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - box.left) / box.width) * logicalWidth;
    mouse.y = ((e.clientY - box.top) / box.height) * logicalHeight;
  };

  window.addEventListener('keydown', (e) => {
    if (e.code in MOVE_KEYS || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => { down.clear(); mouse.left = false; });
  canvas.addEventListener('mousemove', toLogical);
  canvas.addEventListener('mousedown', (e) => {
    toLogical(e);
    if (e.button === 0) { mouse.left = true; mouse.leftClicked = true; }
    if (e.button === 2) mouse.rightClicked = true;
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) mouse.left = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    // One frame of intent for the simulation; edge-triggered actions are consumed here.
    read() {
      let mx = 0;
      let my = 0;
      for (const code of down) {
        const v = MOVE_KEYS[code];
        if (v) { mx += v[0]; my += v[1]; }
      }
      const frame = {
        mx, my,
        aimX: mouse.x,
        aimY: mouse.y,
        fire: mouse.left || down.has('Space') || down.has('KeyJ'),
        dash: pressed.has('ShiftLeft') || pressed.has('ShiftRight') || pressed.has('KeyK'),
        pulse: pressed.has('KeyE') || pressed.has('KeyL') || mouse.rightClicked,
      };
      mouse.rightClicked = false;
      for (const code of ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyE', 'KeyL']) pressed.delete(code);
      return frame;
    },
    // Menu actions: a click, Enter, Space or R.
    confirmPressed() {
      const hit = mouse.leftClicked || pressed.has('Enter') || pressed.has('KeyR') || pressed.has('Space');
      mouse.leftClicked = false;
      pressed.delete('Enter'); pressed.delete('KeyR'); pressed.delete('Space');
      return hit;
    },
    pausePressed() {
      const hit = pressed.has('KeyP') || pressed.has('Escape');
      pressed.delete('KeyP'); pressed.delete('Escape');
      return hit;
    },
    mutePressed() {
      const hit = pressed.has('KeyM');
      pressed.delete('KeyM');
      return hit;
    },
  };
}
