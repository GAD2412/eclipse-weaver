// Chapter 5 · The Warden's Command (High Orbit)
// Story: take the warden's seal from the command room. Sable, the listener, walks the barracks below
// it; ring a chime to pull her off, or throw the watch lever in the kitchen to post her to the west
// ballroom (it clanks, and Marrow walks the kitchen).
// Teaches: guards shout for help, so one sighting can pull the whole house down on you; a chime
// decoy rings three times from afar and drags a whole patrol away. Carpets hush every step.
export default {
  id: 'wardens-residence',
  name: "The Warden's Command",
  district: 'High Orbit',
  objective: "Take the warden's seal from the command room",
  par: 45, // seconds for the UNDER PAR seal
  teaches: 'guards call each other · a chime pulls a patrol away',
  hook: 'ONE GUARD SHOUTS, ALL COME · A LEVER MOVES A PATROL',
  brief: "The warden's seal lies in the command room. Any guard who sees you shouts for the rest. Ring a chime to pull Sable off the barracks, or throw the watch lever in the kitchen to post her across the house. It clanks, and Marrow walks the kitchen.",
  palette: 'residence',
  items: [{ x: 29, y: 2, kind: 'seal' }],
  levers: [{ x: 2.5, y: 1.5, label: 'watch lever', reroute: { guard: 'Sable', route: [[9, 2, 2, 0], [14, 2, 2, 180]] } }],
  map: [
    '################################',
    '#tttttt#tttttttttttttttt#,,,,,,#',
    '#tttttt#ttOttttttttttOtt#,,,,,,#',
    '#tBBttt#tttttttttttttttt,,,,,,,#',
    '#tttttt.tttttttttttttttt#,,,,,,#',
    '#tttttt####,,######,,####,,,,,,#',
    '#ttttrt#,,,,,,,,,,,,,,,,#,,,,,,#',
    '#tttttt#,,O,,,,,,,,,,O,,###,,###',
    '#tttttt#,,,,,,,,,,,,,,,,#,,,,,,#',
    '#Htttttt,,,,,,,,,,,,,,,,#,,BB,,#',
    '#tttttt#,,,,,CC,,CC,,,,,#,,BB,,#',
    '#tttttt#,,,,,,,,,,,,,,,,,,,,,,H#',
    '#tttttt#,,,,,CC,,CC,,,,,#,,,,,,#',
    '#tttttt#,,,,,,,,,,,,,,,,#,,,,,,#',
    '###tt###,,O,,,,,,,,,,O,,#,,,,,,#',
    '#......#,,,,,,,,,,,,,,,,###,,###',
    '#......####,,######,,####gggggg#',
    '#......#,,,,,,,,,,,,,,,,#gggggg#',
    '#..P....,,,,,,,,,,,,,,,,ggggggg#',
    '#H.....#,,,,,,,,r,,,,,,,#gggggg#',
    '###########################XX###',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['crest', 16, 9.5, 1.5], ['cityMap', 25, 1, 6, 4], ['border', 8, 1, 16, 4], ['stains', 1, 1, 6, 4, 6]],
  rooms: [
    { label: 'KITCHEN', x: 4, y: 0.75 },
    { label: 'WATCH HALL', x: 16, y: 0.75 },
    { label: 'COMMAND ROOM', x: 28, y: 0.75 },
    { label: 'GRAND HALL', x: 16, y: 5.8 },
    { label: 'BARRACKS', x: 28, y: 7.8 },
    { label: 'SERVANTS STAIR', x: 4, y: 14.8 },
    { label: 'LONG GALLERY', x: 16, y: 16.3 },
    { label: 'GARDEN', x: 28, y: 15.8 },
  ],
  hints: [
    { x: 4, y: 13.4, text: '2 + click: a chime lures them' },
  ],
  lights: [
    { kind: 'lamp', x: 12, y: 2.5, radius: 4, intensity: 0.95 },
    { kind: 'lamp', x: 19.5, y: 2.5, radius: 4, intensity: 0.95 },
    { kind: 'lamp', x: 27.5, y: 3.5, radius: 3.6, intensity: 1 },
    { kind: 'lamp', x: 16, y: 8, radius: 5, intensity: 1 },
    { kind: 'lamp', x: 16, y: 13.5, radius: 4, intensity: 0.9 },
    { kind: 'lamp', x: 27.5, y: 11, radius: 3, intensity: 0.8 },
    { kind: 'lamp', x: 3.5, y: 7, radius: 3.4, intensity: 0.85 },
    { kind: 'lamp', x: 16, y: 18, radius: 3.5, intensity: 0.8 },
    { kind: 'lamp', x: 27.5, y: 17.5, radius: 3, intensity: 0.7 },
  ],
  guards: [
    { name: 'Marrow', kind: 'warden', route: [[2, 7, 2, 0], [5, 7, 1, 90], [5, 12, 2, 180], [2, 12, 1, 270]] },
    { name: 'Orla', kind: 'warden', route: [[9, 3, 2.5, 90], [22, 3, 2.5, 90]] },
    { name: 'Bram', kind: 'warden', route: [[9, 7, 1, 0], [22, 7, 1, 90], [22, 14, 1, 180], [9, 14, 1, 270]] },
    { name: 'Ivo', kind: 'warden', route: [[12, 11, 2, 90], [19, 11, 2, 270]] },
    { name: 'Sable', kind: 'listener', route: [[26, 9, 2, 0], [29, 13, 2, 180]] },
    { name: 'Greaves', kind: 'warden', route: [[10, 17, 1, 0], [22, 17, 1.5, 90], [22, 19, 1, 180], [10, 19, 1.5, 270]] },
  ],
  tools: { pebble: 2, chime: 2, veil: 1 },
};
