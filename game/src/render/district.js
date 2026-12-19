// Both the live field and route maps use this static painting.
import { drawFloor } from './floor.js';
import { drawFloorInlays } from './floorInlays.js';
import { drawWallsAndProps } from './walls.js';
import { drawGardens, drawSky } from './gardenArt.js';

export function drawDistrict(ctx, map, level) {
  if (level.palette === 'gardens') drawSky(ctx);
  drawFloor(ctx, map, level.palette);
  drawFloorInlays(ctx, level);
  if (level.palette === 'gardens') drawGardens(ctx, map);
  else drawWallsAndProps(ctx, map, level.palette);
}
