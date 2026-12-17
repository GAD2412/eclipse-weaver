// Mission 1 · The Lantern Gate (Gatehouse Ward)
// Teaches: shade hides you, sneaking is quiet, sun-screens move shadows, the exit opens once the core is taken.
// Routes to the vault: the sun court (short, but lit: turn the north screen to throw a shade lane up to
// the gallery), or the east colonnade (long, gravel underfoot, watched by Odo). The store in the
// north-west is a dead end now, worth the detour only for its star-relic.
export default {
  id: 'lantern-gate',
  name: 'The Lantern Gate',
  district: 'Gatehouse Ward',
  objective: 'Lift the light-core from the vault',
  par: 45, // seconds for the UNDER PAR seal
  teaches: 'turn a sun-screen to cast a lane of shade',
  brief: 'The gatehouse keeps the first stolen light-core in its vault. Its court burns under a sun-lamp; the bronze screen beside it can throw a lane of shade.',
  palette: 'sandstone',
  map: [
    '################################',
    '#......#..B..B....B..B..#,,,,,,#',
    '#..r...#................,,,,K,,#',
    '#......#................,,,,,,,#',
    '#......#..B..B....B..B..#,,,,,,#',
    '###..###########..##..###.##.###',
    '#......#................#::::::#',
    '#.H....#..O..........O..#:C::C:#',
    '#......#................#::::::#',
    '#......#.....C....C.....#::::::#',
    '#.......................#:C::C:#',
    '#.......................#::::::#',
    '#......#.....C....C.....:::::::#',
    '#.H....#................:::C::C#',
    '#......#..O..........O..#::::::#',
    '#......#................#::r:::#',
    '###..#########......#######..###',
    '#......#,,,,,,,,,,,,,,,,#......#',
    '#..P....,,,,,,,,,,,,,,,,...H...#',
    '#......#,,,,,,,,,,,,,,,,#......#',
    '#......########XX########......#',
    '################################',
  ],
  rooms: [
    { label: 'STORE', x: 4, y: 1.2 },
    { label: 'GALLERY', x: 16, y: 0.75 },
    { label: 'VAULT', x: 28, y: 0.75 },
    { label: 'WATCH ROOM', x: 4, y: 6.4 },
    { label: 'SUN COURT', x: 16, y: 6.4 },
    { label: 'COLONNADE', x: 28, y: 6.4 },
    { label: 'SOUTH HALL', x: 16, y: 17.3 },
    { label: 'POSTERN', x: 28, y: 17.3 },
  ],
  hints: [
    { x: 4, y: 19.6, text: 'Shift: sneak · shade hides you' },
    { x: 10.6, y: 8.4, text: 'E at the hub: turn the screen' },
  ],
  lights: [
    { kind: 'lamp', x: 16, y: 10.5, radius: 8.5, intensity: 1 },
    { kind: 'lamp', x: 16, y: 2.5, radius: 4.5, intensity: 0.9 },
    { kind: 'lamp', x: 28, y: 3.5, radius: 3.6, intensity: 0.95 },
    { kind: 'lamp', x: 16, y: 18.5, radius: 3.8, intensity: 0.85 },
    { kind: 'lamp', x: 3.5, y: 10, radius: 3.2, intensity: 0.8 },
    { kind: 'lamp', x: 28, y: 11, radius: 3.4, intensity: 0.8 },
  ],
  screens: [
    // Both start turned away from the lanes you need: turn the north one to shade the way to the
    // gallery, the south one to shade the way down to the south hall.
    { x: 13.5, y: 7, length: 4, angles: [90, 0], start: 0 },
    { x: 18.5, y: 14, length: 3, angles: [270, 180], start: 0 },
  ],
  guards: [
    // Hale walks the court's edge and always looks down the next side before walking it.
    { name: 'Hale', kind: 'warden', route: [[9, 6, 1.5, 0], [22, 6, 1.5, 90], [22, 15, 1.5, 180], [9, 15, 1.5, 270]] },
    // Brisk paces the gallery and checks the court openings at each end: follow behind him.
    { name: 'Brisk', kind: 'warden', route: [[12, 2, 2.5, 90], [21, 2, 2.5, 90]] },
    // Odo walks the colonnade's east wall and glances west at each end: cross while he walks.
    { name: 'Odo', kind: 'warden', route: [[30, 7, 2, 180], [30, 14, 2, 180]] },
  ],
  tools: { pebble: 3, chime: 0, veil: 0 },
};
