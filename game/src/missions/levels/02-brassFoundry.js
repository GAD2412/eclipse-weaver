// Chapter 2 · The Brass Foundry (Smelter Quarter)
// Story: steal the foundry's pilot sun, the first stolen light you carry out (its glow goes with you).
// Two ways to the crucible: through the furnace hall past Clank (grates, but the gear hum masks
// you), or throw the damper lever in the ore yard to open the pattern shop's service gate.
// Teaches: machine hum masks footsteps (walk beside the gears), Bell-Listeners hear twice as far,
// and shutters cut a lamp's light (and a guard's view) through a doorway. Gravel and grates are loud.
export default {
  id: 'brass-foundry',
  name: 'The Brass Foundry',
  district: 'Smelter Quarter',
  objective: "Steal the foundry's pilot sun from the crucible",
  par: 40, // seconds for the UNDER PAR seal
  teaches: 'gears drown your steps · shutters cut the light',
  hook: 'GEARS DROWN YOUR STEPS · THE DAMPER OPENS A GATE',
  brief: "The foundry burns a pilot sun to cast its gears. Steal it, and its light goes with you. Cross the loud furnace grating past Clank, keeping to the gear hum, or throw the damper lever in the ore yard to open the pattern shop's service gate.",
  palette: 'foundry',
  levers: [{ x: 6.5, y: 2.5, label: 'damper lever' }],
  gates: [{ ax: 26, ay: 7.5, bx: 28, by: 7.5, opens: 'lever:0' }],
  map: [
    '################################',
    '#:::::::#=============#tttttttt#',
    '#:::::::#=M===M===M===#tttttKtt#',
    '#:::::::#=============#tttttttt#',
    '#::r::::==============ttttttttt#',
    '#:::::::#=============#tttttttt#',
    '#:::::::#=M===M===M===#tttttttt#',
    '#:::::::#=============####tt####',
    '####::###=============#........#',
    '#H......#=============#..B..B..#',
    '#.......######==#######........#',
    '#.......#.............#..B..B..#',
    '#.........C.......C............#',
    '#.......#.............#..B..B..#',
    '#.......#....M.....M..#.....r..#',
    '#.......#####..############..###',
    '#.......#:::::::::::::::::::::H#',
    '#.......:::::::::::::::::::::::#',
    '#..P....::::::C:::::::C::::::::#',
    '#.......#::::::::M:::::::::::::#',
    '#.......###################XX###',
    '################################',
  ],
  // Flat floor set pieces (tile units), drawn under light and shade.
  inlays: [['rails', 9, 12.5, 13], ['hazard', 9, 8, 13, 0.6], ['stains', 1, 1, 7, 7, 2], ['stains', 1, 9, 7, 10, 3], ['stains', 9, 16, 22, 4, 5]],
  rooms: [
    { label: 'ORE YARD', x: 4, y: 0.75 },
    { label: 'FURNACE HALL', x: 15, y: 0.75 },
    { label: 'CRUCIBLE', x: 27, y: 0.75 },
    { label: 'PATTERN SHOP', x: 27, y: 8.2 },
    { label: 'RAIL HALL', x: 15, y: 11.2 },
    { label: 'LOADING DOCK', x: 4, y: 9.2 },
    { label: 'SLAG RUN', x: 19, y: 16.2 },
  ],
  hints: [
    { x: 4, y: 16.5, text: 'Near a machine, steps are masked' },
    { x: 15.5, y: 14.6, text: 'E at the shutter: cut the light' },
  ],
  lights: [
    { kind: 'lamp', x: 15.5, y: 4.5, radius: 6.5, intensity: 0.95 },
    { kind: 'lamp', x: 27, y: 3.5, radius: 4.5, intensity: 1 },
    { kind: 'lamp', x: 13.5, y: 17.6, radius: 5.5, intensity: 1 },
    { kind: 'lamp', x: 26.5, y: 10, radius: 3.6, intensity: 0.85 },
    { kind: 'lamp', x: 4, y: 4.5, radius: 3.4, intensity: 0.8 },
    { kind: 'lamp', x: 25, y: 18.5, radius: 3.4, intensity: 0.8 },
  ],
  shutters: [
    // Across the rail hall's south door: the slag-run lamp shines up through it until it is shut.
    { ax: 13, ay: 15.5, bx: 15, by: 15.5, closed: false },
    // Across the crucible door: shut it and the furnace hall can no longer see in.
    { ax: 22.5, ay: 4, bx: 22.5, by: 5, closed: false },
  ],
  guards: [
    { name: 'Clank', kind: 'listener', route: [[11, 4, 1.5, 180], [20, 4, 1.5, 0], [20, 8, 1, 90], [11, 8, 1, 90]] },
    { name: 'Vesta', kind: 'warden', route: [[23, 12, 2, 0], [30, 12, 2, 180]] },
    { name: 'Rusk', kind: 'warden', route: [[10, 11, 1.5, 0], [21, 11, 1, 90], [21, 13, 1.5, 180], [10, 13, 1, 270]] },
    { name: 'Pell', kind: 'listener', route: [[11, 17, 1, 0], [29, 17, 1.5, 180]] },
  ],
  tools: { pebble: 2, chime: 0, veil: 0 },
};
