// Chapter 3 · The Glass Conservatory (Verdant Terrace)
// Teaches: a Sentinel sees far but only what is lit; orrery beams sweep the palm house on a clock;
// a shade veil throws a pool of dusk where you need one. Moss beds are hushed underfoot.
// The orchid vault has two alcoves, one in each far corner: the vault bell sends guards to search it, and they
// rarely check both corners in time.
export default {
  id: 'glass-conservatory',
  name: 'The Glass Conservatory',
  district: 'Verdant Terrace',
  objective: "Lift the garden's sun-core from the orchid vault",
  par: 40, // seconds for the UNDER PAR seal
  teaches: 'sentinels see only lit ground · beams sweep on a clock',
  hook: 'SENTINELS SEE ONLY LIT GROUND · WEAVE THROUGH SHADE',
  brief: "Under the glass, two orrery beams sweep the palm house. Gaze, the sentinel at its heart, sees only what a beam touches. Cross between sweeps, throw a shade veil, or weave from shade to shade. Then carry the garden's sun-core out, wrapped or bright.",
  palette: 'glass',
  map: [
    '################################',
    '#gggggg#tttttttttttttttt#Httttt#',
    '#gggggg#ttOttttttttttOtt#ttttKt#',
    '#gggggg#ttttgggggggtttttttttttt#',
    '#gggggg#ttttgggggggtttttttttttt#',
    '#gggggg#ttttgggCgggttttt#tttttH#',
    '#gggggggttttgggrgggttttt#tttttt#',
    '#gggggggttttgggggggttttt#tttttt#',
    '#gggggg#ttttgggCgggttttt#tttttt#',
    '#gggggg#ttttgggggggttttt###tt###',
    '#gggggg#ttOttttttttttOtt#tttttt#',
    '#gggggg#tttttttttttttttt#tMttMt#',
    '#Hggggg#tttttttttttttttt#tttttt#',
    '#gggggg#tttttttttttttttt#ttttrt#',
    '###gg##########tt########tttttt#',
    '#......#,,,,,,,,,,,,,,,,#tttttt#',
    '#H.....#,,,,,,,,,,,,,,,,#tttttt#',
    '#......#,,,,C,,,,,,C,,,,#tMttMt#',
    '#..P...,,,,,,,,,,,,,,,,,,tttttH#',
    '#......#,,,,,,,,,,,,,,,,#tttttt#',
    '#......####################XX###',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['petals', 8, 15, 16, 5, 1], ['petals', 8, 10, 16, 4, 2], ['petals', 25, 13, 6, 6, 4], ['lattice', 8, 1, 16, 13], ['flowerbed', 12, 3, 7, 6]],
  rooms: [
    { label: 'FERN WALK', x: 4, y: 0.75 },
    { label: 'PALM HOUSE', x: 16, y: 0.75 },
    { label: 'ORCHID VAULT', x: 28, y: 0.75 },
    { label: 'BOILER ROOM', x: 28, y: 9.8 },
    { label: 'POTTING SHED', x: 4, y: 14.8 },
    { label: 'SOUTH LOGGIA', x: 16, y: 14.8 },
  ],
  hints: [
    { x: 16, y: 11.4, text: 'Gaze sees only lit ground' },
    { x: 4, y: 13.6, text: '3 + click: shade veil' },
  ],
  lights: [
    { kind: 'beam', x: 8.6, y: 1.4, radius: 14, intensity: 1, half: 13, sweep: { from: 15, to: 75, period: 7 } },
    { kind: 'beam', x: 23.4, y: 1.4, radius: 14, intensity: 1, half: 13, sweep: { from: 105, to: 165, period: 7 }, phase: 3.5 },
    { kind: 'lamp', x: 28.5, y: 2.5, radius: 3, intensity: 1 },
    { kind: 'lamp', x: 16, y: 17.5, radius: 4, intensity: 0.85 },
    { kind: 'lamp', x: 27.5, y: 14.5, radius: 3.4, intensity: 0.85 },
    { kind: 'lamp', x: 3.5, y: 8.5, radius: 3, intensity: 0.75 },
  ],
  guards: [
    { name: 'Gaze', kind: 'sentinel', post: [16, 12, 225, 315, 9] },
    // Fennel paces below the orchids and checks the side walls: cross his beat while he looks away.
    { name: 'Fennel', kind: 'warden', route: [[25, 7, 2.5, 180], [30, 7, 2.5, 0]] },
    { name: 'Moss', kind: 'warden', route: [[11, 16, 1, 0], [22, 16, 1.5, 90], [22, 19, 1, 180], [11, 19, 1.5, 270]] },
    { name: 'Coil', kind: 'listener', route: [[25, 13, 2, 0], [30, 13, 1.5, 90], [30, 16, 1.5, 180], [25, 16, 2, 270]] },
  ],
  tools: { pebble: 2, chime: 0, veil: 2 },
};
