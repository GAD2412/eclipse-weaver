// Mission 6 · The Heliograph Terrace (Sunwell Terraces)
// Teaches: heliograph mirrors. Tilt one and its sunbeam swings across the floor: any guard it
// crosses is dazzled for a few seconds, but the beam lights you up too. Gnomon, a sentinel, holds
// the east end of the long terrace under a lamp; the terrace mirror can be turned onto his post.
export default {
  id: 'heliograph-terrace',
  name: 'The Heliograph Terrace',
  district: 'Sunwell Terraces',
  objective: 'Take the light-core from the heliograph tower',
  par: 65, // seconds for the UNDER PAR seal
  teaches: 'mirrors throw sunbeams that dazzle guards',
  brief: "The terraces signal across the city with great bronze mirrors. Gnomon the sentinel watches the lit east end of the long terrace, right below the tower door. Tilt the terrace mirror (E) and its beam lands on his post: he is blind while the glare lasts, then shades his eyes for a few seconds. Cross while he rubs them, and keep out of the beam yourself.",
  palette: 'terrace',
  map: [
    '################################',
    '#Htttttt#:::::::::::r:#,,,,,,,,#',
    '#ttttttt#:::::::::::::,,,,,,K,,#',
    '#ttBBttt#:::O:::::O:::#,,,,,,,,#',
    '#ttttttt#:::::::::::::#,,,,,,,,#',
    '#tttttttt:::::::::::::#,,BB,,,,#',
    '#ttttttt#:::::::::::::#,,,,,,,,#',
    '#ttBBttt#:::O:::::O:::#,,,,,,,,#',
    '#ttttttt#:::::::::::::#,,,,,,,H#',
    '#ttttttt#:::::::::::::#,,,,,,,,#',
    '####t##########::########,######',
    '#ttttttCttttttttttttCtttttttttt#',
    '#tttttttttttttttttttttttttttttt#',
    '#ttttttCttttttttttttCtttttttttt#',
    '###.##################g#########',
    '#.........#..........#ggggggggH#',
    '#.........#...OOOO...#ggggggggg#',
    '#.....................ggggggggg#',
    '#..P......#...OOOO...#ggggggggg#',
    '#H........#..........#gggggggrg#',
    '######XX########################',
    '################################',
  ],
  rooms: [
    { label: 'MIRROR GALLERY', x: 4.5, y: 0.75 },
    { label: 'SUN COURT', x: 15.5, y: 0.75 },
    { label: 'HELIOGRAPH TOWER', x: 27, y: 0.75 },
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
