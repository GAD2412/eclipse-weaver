// Chapter 1 · The Midnight Masquerade (Palace Ballroom)
// Teaches: shade hides you, sneaking is quiet, sun-screens move shadows, a staff pass opens the
// checkpoint gates. The pass lies on the reception desk in the west cloakroom; the inner palace
// (north-east) is barred by three pass gates: the gallery door and the two colonnade arches.
// Routes there: across the ballroom floor under its chandelier (short, but lit: turn the north
// screen to throw a shade lane up to the gallery), or round by the east colonnade (long, gravel
// underfoot, watched by Odo). The store in the north-west is a dead end, worth it only for its relic.
export default {
  id: 'lantern-gate',
  name: 'The Midnight Masquerade',
  district: 'Palace Ballroom',
  objective: 'Take the staff pass from the reception desk',
  par: 35, // seconds for the UNDER PAR seal
  teaches: 'a staff pass opens the checkpoint gates',
  hook: 'LIFT A STAFF PASS · THE PALACE GATES OPEN FOR YOU',
  brief: 'The masked ball fills the palace with light. Lift a staff pass from the cloakroom desk, then slip through a checkpoint gate into the inner palace, where the Last Light is kept.',
  palette: 'sandstone',
  map: [
    '################################',
    '#......#..B..B....B..B..#,,,,,,#',
    '#..r...#................,,,,X,,#',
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
    '#......##################......#',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['border', 8, 6, 16, 10], ['border', 8, 1, 16, 4], ['stains', 1, 1, 6, 4, 3], ['compass', 16, 11, 3.6], ['stair', 8, 17, 16, 3]],
  rooms: [
    { label: 'STORE', x: 4, y: 1.2 },
    { label: 'GALLERY', x: 16, y: 0.75 },
    { label: 'INNER PALACE', x: 28, y: 0.75 },
    { label: 'CLOAKROOM', x: 4, y: 6.4 },
    { label: 'BALLROOM', x: 16, y: 6.4 },
    { label: 'COLONNADE', x: 28, y: 6.4 },
    { label: 'GRAND STAIR', x: 16, y: 17.3 },
    { label: 'SERVANTS', x: 28, y: 17.3 },
  ],
  items: [{ x: 4, y: 9, kind: 'pass' }],
  // The checkpoint gates into the inner palace: the gallery door and both colonnade arches.
  gates: [
    { ax: 24.5, ay: 2, bx: 24.5, by: 3, opens: 'pass' },
    { ax: 25, ay: 5.5, bx: 26, by: 5.5, opens: 'pass' },
    { ax: 28, ay: 5.5, bx: 29, by: 5.5, opens: 'pass' },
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
