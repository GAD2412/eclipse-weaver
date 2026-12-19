// Chapter 7 · The Last Artificial Sun (Crown of Orrery)
// The finale: two light-cores in two star rooms, and everything learned so far at once: sweeping
// beams and a Sentinel in the orrery hall, Lamplighters on the bridge and in the west wing, a
// Bell-Listener in the gear gallery, sun-screens to move shade, shutters to cut light, and a
// telescope mirror at the bridge's east end that can throw its beam down the bridge onto Lumen.
export default {
  id: 'eclipse-observatory',
  name: 'The Last Artificial Sun',
  district: 'Crown of Orrery',
  objective: 'Steal both cores of the Last Artificial Sun',
  par: 55, // seconds for the UNDER PAR seal
  teaches: 'everything at once · two cores, one way out',
  hook: 'TWO STOLEN SUNS, ONE WAY OUT',
  brief: "The last two cores feed the artificial sun that keeps the city in eclipse. Lift one from each star room. Each theft kills the room's lamps and rings the vault bell, and then you are the brightest thing in the dark. Wrap the light and creep, or run lit for the west wing gate.",
  palette: 'observatory',
  map: [
    '################################',
    '#,,,,,,#tttttttttttttttt#,,,,,,#',
    '#,K,,,,.tttttttttttttttt.,,,,K,#',
    '#,,,,,,#tttttttttttttttt#,,,,,,#',
    '#,,,,,,###tt########tt###,,,,,,#',
    '#,,r,,,#tttttttttttttttt#,,,,,,#',
    '#,,,,,,#ttOttttttttttOtt#,,,,,,#',
    '#,,,,,,#tttttttttttttttt#,,,,,,#',
    '#,,,,,,#tttttttttttttttt,,,,,,,#',
    '#,,,,,,#tttttttMMttttttt#,,,,,,#',
    '#,,,,,,#tttttttMMttttttt#,,,,,,#',
    '####,,##tttttttttttttttt#,,,,,,#',
    '#......#tttttttttttttttt#,,,,,,#',
    '#.......ttOttttttttttOtt#,,,,,,#',
    '#......#tttttttttttttttt###,,###',
    '#......####==####==######......#',
    '#......#====M=======M===#......#',
    '#......#================#......#',
    '#H.....==================...P..#',
    '#......#====r===========#.....H#',
    '###XX###########################',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['constellations', 1, 1, 6, 10, 1], ['constellations', 25, 1, 6, 13, 2], ['zodiac', 16, 10, 3.8]],
  rooms: [
    { label: 'WEST STAR ROOM', x: 4, y: 0.75 },
    { label: 'TELESCOPE BRIDGE', x: 16, y: 0.75 },
    { label: 'EAST STAR ROOM', x: 28, y: 0.75 },
    { label: 'ORRERY HALL', x: 16, y: 4.8 },
    { label: 'WEST WING', x: 4, y: 11.8 },
    { label: 'GEAR GALLERY', x: 16, y: 15.8 },
    { label: 'GATEHOUSE', x: 28, y: 14.8 },
  ],
  hints: [
    { x: 28, y: 20.5, text: 'Take both cores, leave by the west gate' },
  ],
  lights: [
    { kind: 'beam', x: 8.6, y: 5.4, radius: 12, intensity: 1, half: 12, sweep: { from: 10, to: 80, period: 8 } },
    { kind: 'beam', x: 23.4, y: 5.4, radius: 12, intensity: 1, half: 12, sweep: { from: 100, to: 170, period: 8 }, phase: 4 },
    { kind: 'lamp', x: 27.5, y: 4, radius: 4, intensity: 1 },
    { kind: 'lamp', x: 3.5, y: 4, radius: 4, intensity: 1 },
    { kind: 'lamp', x: 16, y: 2, radius: 4, intensity: 0.9 },
    { kind: 'lamp', x: 16, y: 17.5, radius: 4, intensity: 0.9 },
    { kind: 'lamp', x: 26, y: 16, radius: 2.5, intensity: 0.6 },
  ],
  screens: [
    { x: 11, y: 8, length: 3, angles: [0, 90], start: 0 },
    { x: 20.5, y: 11, length: 3, angles: [180, 270], start: 0 },
  ],
  mirrors: [
    { x: 23.5, y: 1.5, angles: [270, 180], start: 0 },
  ],
  shutters: [
    { ax: 24.5, ay: 8, bx: 24.5, by: 9, closed: false },
    { ax: 7.5, ay: 13, bx: 7.5, by: 14, closed: false },
  ],
  guards: [
    { name: 'Umbra', kind: 'sentinel', post: [16, 13, 225, 315, 10] },
    // Lumen's round dips down into the orrery hall: the bridge is empty while his lantern is below.
    { name: 'Lumen', kind: 'lamplighter', route: [[10, 2, 1, 0], [21, 2, 0.5, 90], [21, 7, 1, 180], [10, 7, 0.5, 270]] },
    { name: 'Corvin', kind: 'warden', route: [[25, 5, 2, 0], [30, 5, 1, 90], [30, 11, 2, 180], [25, 11, 1, 270]] },
    { name: 'Hesper', kind: 'warden', route: [[1, 9, 2.5, 0], [6, 9, 2.5, 180]] },
    { name: 'Tock', kind: 'listener', route: [[9, 17, 1.5, 0], [22, 17, 1.5, 180]] },
    // Nyx carries the west wing's only light, and his round leaves it through the shuttered door.
    { name: 'Nyx', kind: 'lamplighter', route: [[3, 13, 1.5, 180], [11, 13, 1.5, 0]] },
    { name: 'Solace', kind: 'warden', route: [[9, 6, 1, 0], [22, 6, 1, 90], [22, 12, 1, 180], [9, 12, 1, 270]] },
  ],
  tools: { pebble: 3, chime: 2, veil: 2 },
};
