// The three hues of the game. Every shade is born one of them; every refracted ray carries one.

export const HUES = ['red', 'green', 'blue'];

export const HUE = {
  red: { color: '#ff3b4e', soft: '#ff8a95', name: 'RED', key: 'R' },
  green: { color: '#38ff7a', soft: '#9bffbd', name: 'GREEN', key: 'G' },
  blue: { color: '#3b8cff', soft: '#93c1ff', name: 'BLUE', key: 'B' },
};

export const hueColor = (hue) => (hue ? HUE[hue].color : '#ffffff');

// Which hue a new shade gets. Early waves lean on one hue so the rule is easy to see; later waves mix all three.
export function rollHue(g) {
  if (g.wave <= 1) return 'red';
  if (g.wave === 2) return g.rng.next() < 0.6 ? 'red' : 'blue';
  return g.rng.pick(HUES);
}

// The order rays leave a prism: red bends least, blue most, as with real glass.
export const RAY_ORDER = [
  { hue: 'red', bend: -1 },
  { hue: 'green', bend: 0 },
  { hue: 'blue', bend: 1 },
];

// The boss cycles the hue it is weak to.
export function eclipseHue(e) {
  return HUES[Math.floor(e.phase / e.hueTime) % HUES.length];
}
