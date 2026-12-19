// Chapter 6 · The Heliograph Terrace (Sunwell Terraces)
// Teaches: the optical chain. Tilt the terrace mirror east and one beam does three things: it
// dazzles Gnomon at his post, lands on the brass sun-eye by the tower, and the eye grinds the tower
// gate open, which the guards hear and come to look at. The other way in is the sun court door,
// long and lit, round Vela's lantern. The Sun-Lens in the tower opens the final vault.
export default {
  id: 'heliograph-terrace',
  name: 'The Heliograph Terrace',
  district: 'Sunwell Terraces',
  objective: 'Light the sun-eye, open the tower, take the Sun-Lens',
  par: 65, // seconds for the UNDER PAR seal
  teaches: 'one beam: dazzle a guard, key a sun-eye, open a gate',
  hook: 'ONE BEAM: BLIND A GUARD, LIGHT THE EYE, OPEN THE GATE',
  brief: "The Sun-Lens that opens the final vault is kept in the heliograph tower. Its terrace gate answers only to sunlight on its brass eye. Tilt the terrace mirror (E): the beam blinds Gnomon, wakes the eye, and the gate grinds open. Every guard on the terrace hears it, so be gone before they come.",
  palette: 'terrace',
  map: [
    '################################',
    '#Htttttt#:::::::::::r:#,,,,,,,,#',
    '#ttttttt#:::::::::::::,,,,,,,,,#',
    '#ttBBttt#:::O:::::O:::#,,,,,,,,#',
    '#ttttttt#:::::::::::::#,,,,,,,,#',
    '#tttttttt:::::::::::::#,,BB,,,,#',
    '#ttttttt#:::::::::::::#,,,,,,,,#',
    '#ttBBttt#:::O:::::O:::#,,,,,,,,#',
    '#ttttttt#:C:::::::::C:#,,,,,,,H#',
    '#ttttttt#:::::::::::::#,,,,,,,,#',
    '####t##########::########,######',
    '#ttttttCttttttttttttCtttttttttt#',
    '#tttttttttttttttttttttttttttttt#',
    '#ttttttCttttttttttttCtttttttttt#',
    '###.##################g#########',
    '#......CC.#..........#ggggggggH#',
    '#B........#...OOOO...#ggggggggg#',
    '#.....................ggggggggg#',
    '#..P......#...OOOO...#ggCgggggg#',
    '#H.......CC..........#ggCggggrg#',
    '######XX########################',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['border', 11, 15, 10, 5], ['border', 1, 1, 7, 9], ['stains', 1, 15, 9, 5, 4], ['sunMosaic', 15.5, 5.5, 3.2], ['sundial', 26.5, 17.5, 2.2]],
  rooms: [
    { label: 'MIRROR GALLERY', x: 4.5, y: 0.75 },
    { label: 'SUN COURT', x: 15.5, y: 0.75 },
    { label: 'HELIOGRAPH TOWER', x: 27, y: 0.75 },
    { label: 'SUN-EYE', x: 30.2, y: 11.1 },
    { label: 'LONG TERRACE', x: 10.5, y: 10.8 },
    { label: 'UNDERCROFT', x: 5.5, y: 14.8 },
    { label: 'REFLECTING POOL', x: 16, y: 14.8 },
    { label: 'SUNDIAL GARDEN', x: 26.5, y: 14.8 },
  ],
  hints: [
    { x: 15.5, y: 14.3, text: 'E at a mirror: its beam dazzles' },
    { x: 5.5, y: 20.6, text: 'Hold Q, release: weave into shade' },
  ],
  lights: [
    { kind: 'lamp', x: 15.5, y: 5, radius: 6, intensity: 1 },
    { kind: 'lamp', x: 11, y: 1.6, radius: 3, intensity: 0.8 },
    { kind: 'lamp', x: 25.5, y: 12.5, radius: 3.4, intensity: 1 },
    { kind: 'lamp', x: 11.5, y: 12.5, radius: 3, intensity: 0.75 },
    { kind: 'lamp', x: 27.5, y: 3, radius: 3.6, intensity: 0.95 },
    { kind: 'lamp', x: 4, y: 5, radius: 3, intensity: 0.7 },
    { kind: 'lamp', x: 15.5, y: 17, radius: 3, intensity: 0.7 },
    { kind: 'lamp', x: 26, y: 17.5, radius: 3, intensity: 0.7 },
  ],
  items: [{ x: 28, y: 2, kind: 'lens' }],
  receivers: [{ x: 30.5, y: 12.5 }],
  gates: [{ ax: 25, ay: 10.5, bx: 26, by: 10.5, opens: 'receiver:0' }],
  mirrors: [
    { x: 9.5, y: 5.5, angles: [0, 300], start: 0 },
    { x: 21.5, y: 12.5, angles: [90, 0], start: 0 },
  ],
  guards: [
    { name: 'Gnomon', kind: 'sentinel', post: [29, 12, 165, 195, 8] },
    { name: 'Orrin', kind: 'warden', route: [[9, 12, 2, 0], [14, 12, 2, 180]] },
    // Brisa's round crosses the court mirror's beam: every lap she is dazzled in the middle of it.
    { name: 'Brisa', kind: 'warden', route: [[15, 1, 1.5, 90], [15, 9, 1.5, 270]] },
    // Vela's lantern round leaves the tower for the sun court: the core room is dark while she is out.
    { name: 'Vela', kind: 'lamplighter', route: [[29, 4, 2, 90], [24, 3, 0.5, 180], [18, 2, 2, 180]] },
    { name: 'Hark', kind: 'listener', route: [[26, 16, 2, 90], [29, 18, 2, 270]] },
  ],
  tools: { pebble: 2, chime: 1, veil: 1 },
  weave: 2,
};
