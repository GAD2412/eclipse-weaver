// Floor surfaces: how loud a footstep is on each, and how the floor is painted.
// noise multiplies the footstep radius; the label is what the HUD prints under FOOTFALL.

export const SURFACES = {
  stone: { noise: 1.0, label: 'SANDSTONE', base: '#d9c49b', alt: '#cfb88c', line: '#b89f72' },
  carpet: { noise: 0.5, label: 'CARPET · HUSHED', base: '#a8475a', alt: '#9c3f52', line: '#7f3042' },
  moss: { noise: 0.55, label: 'MOSS · HUSHED', base: '#8fae6b', alt: '#86a463', line: '#6d8a4d' },
  gravel: { noise: 1.6, label: 'GRAVEL · LOUD', base: '#bfb3a3', alt: '#b2a594', line: '#968977' },
  grate: { noise: 1.75, label: 'BRASS GRATE · LOUD', base: '#c79a4a', alt: '#b88b3d', line: '#8f6a2b' },
  tile: { noise: 1.15, label: 'GLAZED TILE', base: '#9fd0cf', alt: '#93c4c3', line: '#6fa5a4' },
};

export function surfaceNoise(name) {
  return (SURFACES[name] ?? SURFACES.stone).noise;
}
