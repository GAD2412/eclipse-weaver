// Boot: sets up the canvas, input, save and audio, then routes between screens
// (title, how to play, mission select, briefing, play, results, ending) on a fixed-step loop.
import { VIEW_W, VIEW_H } from './render/layout.js';
import { createInput, drainInput } from './core/input.js';
import { startLoop } from './core/loop.js';
import { loadSave } from './progression/saveStore.js';
import { CAMPAIGN } from './missions/campaign.js';
import { unlockAudio, setVolume } from './audio/synth.js';
import { playUi } from './audio/sfx.js';
import { createTitleScreen } from './ui/screens/title.js';
import { createHowToScreen } from './ui/screens/howTo.js';
import { createWatchGuideScreen } from './ui/screens/watchGuide.js';
import { createMissionSelectScreen } from './ui/screens/missionSelect.js';
import { createBriefingScreen } from './ui/screens/briefing.js';
import { createPlayScreen } from './ui/screens/play.js';
import { createResultsScreen } from './ui/screens/results.js';
import { createEndingScreen } from './ui/screens/ending.js';

const SCREENS = {
  title: createTitleScreen,
  howTo: createHowToScreen,
  watchGuide: createWatchGuideScreen,
  missionSelect: createMissionSelectScreen,
  briefing: createBriefingScreen,
  play: createPlayScreen,
  results: createResultsScreen,
  ending: createEndingScreen,
};

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const app = {
  input: createInput(canvas),
  storage: window.localStorage,
  save: null,
  screen: null,
  screenName: '',
  go(name, args = {}) {
    if (this.screenName) playUi();
    this.screenName = name;
    this.screen = SCREENS[name](this, args);
  },
};
app.save = loadSave(app.storage, CAMPAIGN.length);
setVolume(app.save.settings.volume);
window.addEventListener('keydown', unlockAudio);
window.addEventListener('mousedown', unlockAudio);

// A link like index.html#mission=3&watch=2 opens that mission on that watch directly (used when testing a level).
const deep = /mission=(\d+)/.exec(location.hash);
if (deep && Number(deep[1]) >= 1 && Number(deep[1]) <= CAMPAIGN.length) app.go('play', { index: Number(deep[1]) - 1, shift: Number(/watch=(\d)/.exec(location.hash)?.[1] ?? 1) - 1 });
else app.go('title');
window.eclipseWeaver = app;

startLoop(
  (dt) => app.screen.update(dt, drainInput(app.input)),
  (dt) => app.screen.draw(ctx, dt),
);
