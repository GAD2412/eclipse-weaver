// Chapter 4 · The Forbidden Archive (Scholars' Ring)
// Story: recover the vault schematics from the restricted vault; no light to carry this time.
// Teaches: Lamplighters carry their own light, so shade is only safe until one walks past; read
// their lantern pools and keep a shelf between you. Three star-relics hide in the stacks and rooms.
export default {
  id: 'archive-of-suns',
  name: 'The Forbidden Archive',
  district: "Scholars' Ring",
  objective: 'Recover the vault schematics from the restricted vault',
  par: 40, // seconds for the UNDER PAR seal
  teaches: 'lamplighters carry light into the shade',
  hook: 'LAMPLIGHTERS CARRY LIGHT · TURN A SCREEN TO HIDE',
  brief: 'The vault schematics are kept in the restricted vault. The stacks stay dark to spare the star-charts, so Wick and Tallow walk them with lanterns: read their pools of light and slip down a parallel aisle.',
  palette: 'archive',
  items: [{ x: 29, y: 2, kind: 'schematics' }],
  map: [
    '################################',
    '#Httttttrtttttt#,,,,,,r,#tttttt#',
    '#tBBBBtBBBBtBBt#,,,,,,,,#tttttt#',
    '#tttttttttttttt,,,,,,,,,#tttttt#',
    '#tBBBBtBBBBtBBt#,,,,,,,,#tttttt#',
    '#tttttttttttttt#,,,,,,,,,tttttt#',
    '#tBBBBtBBBBtBBt#,,,,,,,,#tttttt#',
    '#tttttttttttttt#,,,,,,,,###tt###',
    '#tBBBBtBBBBtBBt#,,,,,,,,#tttttt#',
    '#tttttttttttttt#,,,,,,,,#tttttt#',
    '#tBBBBtBBBBtBBt###,,,####tttttt#',
    '#tttttttttttttt#........#tttttt#',
    '#tttttttttttttt..........tttttt#',
    '#tBBBBtBBBBtBBt#........#ttBBtt#',
    '###tt#####tt####........#tttttt#',
    '#......#.......#........#tttttt#',
    '#......#...C...#..O..O..#ttBBtt#',
    '#..P...........#........#tttttt#',
    '#......#.................tttttH#',
    '#H.....#...r...#........#tttttt#',
    '###################XX###########',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['border', 16, 1, 8, 9], ['papers', 1, 11, 14, 2, 1], ['papers', 16, 11, 8, 4, 2], ['papers', 8, 15, 7, 5, 3], ['papers', 25, 1, 6, 6, 4]],
  rooms: [
    { label: 'THE STACKS', x: 8, y: 0.75 },
    { label: 'READING ROOM', x: 20, y: 0.75 },
    { label: 'RESTRICTED', x: 28, y: 0.75 },
    { label: 'MAP ROOM', x: 28, y: 7.8 },
    { label: 'CLOISTER', x: 20, y: 10.8 },
    { label: 'ENTRY', x: 4, y: 14.8 },
    { label: 'COPY ROOM', x: 11.5, y: 14.8 },
  ],
  hints: [
    { x: 8, y: 12.4, text: 'Lanterns light the shade they pass' },
  ],
  lights: [
    { kind: 'lamp', x: 20, y: 5, radius: 5, intensity: 1 },
    { kind: 'lamp', x: 27.5, y: 3.5, radius: 3.8, intensity: 1 },
    { kind: 'lamp', x: 20, y: 15.5, radius: 4, intensity: 0.9 },
    { kind: 'lamp', x: 27.5, y: 14.5, radius: 3.4, intensity: 0.85 },
    { kind: 'lamp', x: 7.5, y: 7.5, radius: 3.2, intensity: 0.7 },
    { kind: 'lamp', x: 5.5, y: 19.5, radius: 2.4, intensity: 0.6 },
  ],
  screens: [
    { x: 17, y: 3, length: 3, angles: [0, 90], start: 0 },
    { x: 22.5, y: 7, length: 3, angles: [180, 270], start: 0 },
  ],
  guards: [
    { name: 'Wick', kind: 'lamplighter', route: [[1, 3, 1, 0], [14, 3, 1, 90], [14, 11, 1, 180], [1, 11, 1, 270]] },
    { name: 'Tallow', kind: 'lamplighter', route: [[25, 9, 1.5, 0], [30, 9, 1, 90], [30, 17, 1, 180], [25, 17, 1.5, 270]] },
    { name: 'Quill', kind: 'warden', route: [[17, 2, 1.5, 0], [22, 2, 1.5, 90], [22, 8, 1.5, 180], [17, 8, 1.5, 270]] },
    { name: 'Vellum', kind: 'warden', route: [[16, 12, 1, 0], [23, 12, 1, 90], [23, 19, 1.5, 180], [16, 19, 1.5, 270]] },
  ],
  tools: { pebble: 2, chime: 1, veil: 1 },
};
