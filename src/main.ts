import './style.css';
import { getLaneLabels } from './difficulties';
import { RhythmGame } from './game';
import {
  BASE_REFERENCE_SPEED,
  clampScrollSpeed,
  getModifierScoreMultiplier,
  MODIFIER_ORDER,
  MODIFIERS,
  SCROLL_SPEED_PRESETS,
} from './playSetup';
import { GameRenderer } from './renderer';
import {
  DEFAULT_SETTINGS,
  getPaletteLanes,
  NOTE_PALETTE_ORDER,
  NOTE_PALETTES,
  NOTE_SHAPE_OPTIONS,
  NoteShape,
  ThemeMode,
} from './settings';
import { CREO_TRACKS } from './songs';
import { GameMode, LaneCount, ScreenState, SongChoiceId } from './types';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const menuScreen = document.getElementById('menu-screen') as HTMLDivElement;
const playSetupScreen = document.getElementById('play-setup-screen') as HTMLDivElement;
const pauseScreen = document.getElementById('pause-screen') as HTMLDivElement;
const resultsScreen = document.getElementById('results-screen') as HTMLDivElement;
const settingsScreen = document.getElementById('settings-screen') as HTMLDivElement;

const menuDemoLanes = document.getElementById('menu-demo-lanes') as HTMLDivElement;
const heroPillTag = document.getElementById('hero-pill-tag') as HTMLDivElement;
const heroSubtitle = document.getElementById('hero-subtitle') as HTMLParagraphElement;

const btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const btnSettingsTop = document.getElementById('btn-settings-top') as HTMLButtonElement;
const iconSoundOn = document.querySelector('#icon-sound-on')!;
const iconSoundOff = document.querySelector('#icon-sound-off')!;

const btnSettingsMenu = document.getElementById('btn-settings-menu') as HTMLButtonElement;
const btnStart = document.getElementById('btn-start') as HTMLButtonElement;

// Play Setup Modal Elements
const setupBestRecord = document.getElementById('setup-best-record') as HTMLDivElement;
const setupKeysHint = document.getElementById('setup-keys-hint') as HTMLSpanElement;
const setupModeHint = document.getElementById('setup-mode-hint') as HTMLSpanElement;
const songSelectGrid = document.getElementById('song-select-grid') as HTMLDivElement;
const sliderScrollSpeed = document.getElementById('slider-scroll-speed') as HTMLInputElement;
const valScrollSpeed = document.getElementById('val-scroll-speed') as HTMLSpanElement;
const speedPresetRow = document.getElementById('speed-preset-row') as HTMLDivElement;
const modifierGrid = document.getElementById('modifier-grid') as HTMLDivElement;
const modMultiplierBadge = document.getElementById('mod-multiplier-badge') as HTMLSpanElement;
const btnClearMods = document.getElementById('btn-clear-mods') as HTMLButtonElement;
const btnXSetup = document.getElementById('btn-x-setup') as HTMLButtonElement;
const btnBackSetup = document.getElementById('btn-back-setup') as HTMLButtonElement;
const btnLaunchRun = document.getElementById('btn-launch-run') as HTMLButtonElement;

// Pause & Results Elements
const btnSetupPause = document.getElementById('btn-setup-pause') as HTMLButtonElement;
const btnSettingsPause = document.getElementById('btn-settings-pause') as HTMLButtonElement;
const btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
const btnRestartPause = document.getElementById('btn-restart-pause') as HTMLButtonElement;
const btnMenuPause = document.getElementById('btn-menu-pause') as HTMLButtonElement;
const pauseRestartCaption = document.getElementById('pause-restart-caption') as HTMLSpanElement;

const btnSetupResults = document.getElementById('btn-setup-results') as HTMLButtonElement;
const btnGearResults = document.getElementById('btn-gear-results') as HTMLButtonElement;
const btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
const btnMenuResults = document.getElementById('btn-menu-results') as HTMLButtonElement;

// Settings Modal Elements
const previewCanvas = document.getElementById('settings-preview-canvas') as HTMLCanvasElement;
const previewSummaryTag = document.getElementById('preview-summary-tag') as HTMLSpanElement;
const shapeGrid = document.getElementById('shape-grid') as HTMLDivElement;
const paletteGrid = document.getElementById('palette-grid') as HTMLDivElement;
const sliderMaster = document.getElementById('slider-master') as HTMLInputElement;
const sliderMusic = document.getElementById('slider-music') as HTMLInputElement;
const sliderSfx = document.getElementById('slider-sfx') as HTMLInputElement;
const valMaster = document.getElementById('val-master') as HTMLSpanElement;
const valMusic = document.getElementById('val-music') as HTMLSpanElement;
const valSfx = document.getElementById('val-sfx') as HTMLSpanElement;
const btnResetSettings = document.getElementById('btn-reset-settings') as HTMLButtonElement;
const btnDoneSettings = document.getElementById('btn-done-settings') as HTMLButtonElement;
const btnXSettings = document.getElementById('btn-x-settings') as HTMLButtonElement;

const SHAPE_ICONS: Record<NoteShape, string> = {
  bar: '▬',
  circle: '●',
  diamond: '◆',
  arrow: '◀▼▲▶',
};

const ARROW_DEMO_GLYPHS_4 = ['◀', '▼', '▲', '▶'] as const;
const ARROW_DEMO_GLYPHS_6 = ['◀', '↙', '▼', '▲', '↗', '▶'] as const;

const game = new RhythmGame(canvas, {
  onStateChange: handleScreenStateChange,
});

function resizeCanvas(): void {
  canvas.width = Math.max(320, window.innerWidth);
  canvas.height = Math.max(320, window.innerHeight);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function applyThemeToDom(theme: ThemeMode): void {
  document.documentElement.dataset.theme = theme;
}

function updateMuteUi(muted: boolean): void {
  iconSoundOn.classList.toggle('hidden', muted);
  iconSoundOff.classList.toggle('hidden', !muted);
  btnMute.classList.toggle('theme-green', !muted);
  btnMute.classList.toggle('theme-slate', muted);
}

function formatDuration(sec: number): string {
  const total = Math.max(0, Math.round(sec));
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

function renderMenuDemoLanes(): void {
  const { noteShape, notePalette, scrollDirection } = game.settings;
  const activeLaneCount = game.playSetup.laneCount;
  const lanes = getPaletteLanes(notePalette, activeLaneCount);
  const labels = getLaneLabels(activeLaneCount);
  const arrowGlyphs = activeLaneCount === 6 ? ARROW_DEMO_GLYPHS_6 : ARROW_DEMO_GLYPHS_4;
  const scrollWord = scrollDirection === 'up' ? 'UPSCROLL' : 'DOWNSCROLL';

  if (heroPillTag) {
    heroPillTag.textContent =
      activeLaneCount === 6
        ? `6-KEY MANIA ${scrollWord} FUNK`
        : `4-KEY ${scrollWord} BAR FUNK`;
  }
  if (heroSubtitle) {
    const verb = scrollDirection === 'up' ? 'rising' : 'falling';
    heroSubtitle.innerHTML =
      activeLaneCount === 6
        ? `Catch beat-synced 6-lane ${verb} notes with <strong>S &middot; D &middot; F &middot; J &middot; K &middot; L</strong>`
        : `Catch beat-synced ${verb} notes with <strong>D &middot; F &middot; J &middot; K</strong>`;
  }

  menuDemoLanes.classList.toggle('lanes-6', activeLaneCount === 6);
  menuDemoLanes.innerHTML = '';

  for (let i = 0; i < activeLaneCount; i++) {
    const col = lanes[i];
    const vars = `--c-top:${col.top};--c-mid:${col.main};--c-bot:${col.bottom};--c-lip:${col.lip};`;
    const arrowChar = noteShape === 'arrow' ? arrowGlyphs[i] : '';
    const shineHtml =
      noteShape === 'bar' || noteShape === 'circle' ? '<span class="shine-dots mini"></span>' : '';

    const laneEl = document.createElement('div');
    laneEl.className = 'demo-lane';
    laneEl.innerHTML = `
      <div class="demo-bar shape-${noteShape}" style="${vars}">${shineHtml}${arrowChar}</div>
      <kbd style="${vars}">${labels[i]}</kbd>
    `;
    menuDemoLanes.appendChild(laneEl);
  }
}

function syncPlaySetupUi(): void {
  const setup = game.playSetup;

  // 1. Key Mode buttons
  document.querySelectorAll<HTMLButtonElement>('.lane-count-btn').forEach((btn) => {
    const lanes = Number(btn.dataset.lanes) as LaneCount;
    btn.classList.toggle('active', lanes === setup.laneCount);
  });
  setupKeysHint.innerHTML =
    setup.laneCount === 6 ? 'S &middot; D &middot; F &middot; J &middot; K &middot; L' : 'D &middot; F &middot; J &middot; K';

  // 2. Game Mode buttons
  document.querySelectorAll<HTMLButtonElement>('.setup-mode-btn').forEach((btn) => {
    const m = btn.dataset.setupMode as GameMode;
    btn.classList.toggle('active', m === setup.mode);
  });
  setupModeHint.textContent =
    setup.mode === 'endless' ? 'Non-stop looping groove' : 'Clear full Creo song';

  // 3. Song Selection Grid (Random + 4 Creo Tracks)
  songSelectGrid.innerHTML = '';

  const songOptions: {
    id: SongChoiceId;
    title: string;
    meta: string;
    badge: string;
  }[] = [
    {
      id: 'random',
      title: '🎲 Random',
      meta: 'Any Creo Song',
      badge: 'Surprise',
    },
    ...CREO_TRACKS.map((t) => ({
      id: t.id as SongChoiceId,
      title: t.title,
      meta: `${t.bpm} BPM • ${formatDuration(t.durationSec)}`,
      badge: 'Creo',
    })),
  ];

  for (const item of songOptions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isSelected = setup.songChoice === item.id;
    btn.className = `song-card-btn${isSelected ? ' active' : ''}${
      item.id === 'random' ? ' random-card' : ''
    }`;
    btn.innerHTML = `
      <span class="song-card-title">${item.title}</span>
      <span class="song-card-meta">${item.meta}</span>
    `;
    btn.addEventListener('click', () => {
      game.updatePlaySetup({ songChoice: item.id });
      game.audio.playUiSelect();
      syncPlaySetupUi();
    });
    songSelectGrid.appendChild(btn);
  }

  // 4. Scroll Speed Slider & Presets
  sliderScrollSpeed.value = String(setup.scrollSpeed);
  const mult = (setup.scrollSpeed / BASE_REFERENCE_SPEED).toFixed(2);
  valScrollSpeed.textContent = `${setup.scrollSpeed} px/s • ${mult}x`;

  speedPresetRow.innerHTML = '';
  for (const preset of SCROLL_SPEED_PRESETS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    const isExact = Math.abs(setup.scrollSpeed - preset.speed) <= 5;
    chip.className = `speed-preset-chip${isExact ? ' active' : ''}`;
    chip.textContent = `${preset.label} (${preset.speed})`;
    chip.addEventListener('click', () => {
      game.updatePlaySetup({ scrollSpeed: preset.speed });
      game.audio.playUiSelect();
      syncPlaySetupUi();
    });
    speedPresetRow.appendChild(chip);
  }

  // 5. Modifiers Multi-Select Grid
  modifierGrid.innerHTML = '';
  for (const modId of MODIFIER_ORDER) {
    const spec = MODIFIERS[modId];
    const isOn = setup.modifiers.includes(modId);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `mod-card-btn ${spec.themeClass}${isOn ? ' active' : ''}`;
    card.innerHTML = `
      <div class="mod-card-top">
        <span class="mod-card-name"><span class="mod-icon">${spec.icon}</span> ${spec.name}</span>
        <span class="mod-bonus-tag">+${Math.round(spec.scoreBonus * 100)}%</span>
      </div>
      <p class="mod-card-desc">${spec.description}</p>
    `;
    card.addEventListener('click', () => {
      game.toggleModifier(modId);
      game.audio.playUiSelect();
      syncPlaySetupUi();
    });
    modifierGrid.appendChild(card);
  }

  const activeCount = setup.modifiers.length;
  const scoreMult = getModifierScoreMultiplier(setup.modifiers);
  modMultiplierBadge.textContent = `${activeCount} Active • ${scoreMult.toFixed(2)}x Score`;
  modMultiplierBadge.classList.toggle('boosted', activeCount > 0);
  btnClearMods.classList.toggle('hidden', activeCount === 0);

  // 6. Best Record Badge for Current (Keys + Mode + Song)
  const best = game.getHighScore(setup.laneCount, setup.mode, setup.songChoice);
  if (best) {
    setupBestRecord.textContent = `Best: ${best.bestScore.toLocaleString()} • ${best.bestAccuracy.toFixed(
      1
    )}% (${best.bestGrade})`;
  } else {
    setupBestRecord.textContent = `${setup.laneCount}K ${
      setup.mode === 'endless' ? 'Endless' : 'Stage'
    } • No record yet`;
  }
}

function openPlaySetup(): void {
  btnStart.blur();
  game.isPlaySetupOpen = true;
  syncPlaySetupUi();
  syncSettingsUi();
  menuScreen.classList.add('hidden');
  playSetupScreen.classList.remove('hidden');
  game.audio.playUiSelect();
}

function closePlaySetup(): void {
  if (!game.isPlaySetupOpen) return;
  game.isPlaySetupOpen = false;
  playSetupScreen.classList.add('hidden');
  if (game.state === 'menu') {
    menuScreen.classList.remove('hidden');
  }
  game.audio.playUiSelect();
}

function launchFromSetup(): void {
  playSetupScreen.classList.add('hidden');
  game.isPlaySetupOpen = false;
  game.startRun(game.playSetup);
}

function syncSettingsUi(): void {
  const s = game.settings;
  const activeLaneCount = game.playSetup.laneCount;
  applyThemeToDom(s.themeMode);
  renderMenuDemoLanes();

  // Theme buttons
  document.querySelectorAll<HTMLButtonElement>('.theme-mode-btn').forEach((btn) => {
    const isActive = btn.dataset.themeMode === s.themeMode;
    btn.classList.toggle('theme-green', isActive);
    btn.classList.toggle('theme-slate', !isActive);
  });

  // Scroll direction buttons (both in Play Setup and inside Settings!)
  document.querySelectorAll<HTMLButtonElement>('.scroll-dir-btn').forEach((btn) => {
    const isActive = btn.dataset.scrollDir === s.scrollDirection;
    btn.classList.toggle('theme-cyan', isActive);
    btn.classList.toggle('theme-slate', !isActive);
  });

  // Shape grid
  shapeGrid.innerHTML = '';
  for (const opt of NOTE_SHAPE_OPTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `shape-option-btn${s.noteShape === opt.id ? ' active' : ''}`;
    btn.innerHTML = `
      <span class="shape-icon">${SHAPE_ICONS[opt.id]}</span>
      <span class="shape-title">${opt.name}</span>
      <span class="shape-sub">${opt.badge}</span>
    `;
    btn.addEventListener('click', () => {
      game.updateSettings({ noteShape: opt.id });
      game.audio.playUiSelect();
      syncSettingsUi();
    });
    shapeGrid.appendChild(btn);
  }

  // Palette grid
  paletteGrid.innerHTML = '';
  for (const palId of NOTE_PALETTE_ORDER) {
    const pal = NOTE_PALETTES[palId];
    const swatchColors = getPaletteLanes(palId, activeLaneCount);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `palette-option-btn${s.notePalette === palId ? ' active' : ''}`;
    const dotsHtml = swatchColors
      .map((c) => `<span class="swatch-dot" style="background:${c.main}"></span>`)
      .join('');
    btn.innerHTML = `
      <span>${pal.name}</span>
      <span class="swatch-dots">${dotsHtml}</span>
    `;
    btn.addEventListener('click', () => {
      game.updateSettings({ notePalette: palId });
      game.audio.playUiSelect();
      syncSettingsUi();
    });
    paletteGrid.appendChild(btn);
  }

  // Preview summary label
  const shapeObj = NOTE_SHAPE_OPTIONS.find((o) => o.id === s.noteShape);
  const palObj = NOTE_PALETTES[s.notePalette];
  const dirLabel = s.scrollDirection === 'up' ? 'Upscroll' : 'Downscroll';
  previewSummaryTag.textContent = `${activeLaneCount}K ${dirLabel} • ${
    shapeObj?.name ?? 'Glossy Bar'
  } • ${palObj?.name ?? 'Candy Classic'}`;

  // Volume sliders
  const masterPct = Math.round(s.masterVolume * 100);
  const musicPct = Math.round(s.musicVolume * 100);
  const sfxPct = Math.round(s.sfxVolume * 100);
  sliderMaster.value = String(masterPct);
  sliderMusic.value = String(musicPct);
  sliderSfx.value = String(sfxPct);
  valMaster.textContent = `${masterPct}%`;
  valMusic.textContent = `${musicPct}%`;
  valSfx.textContent = `${sfxPct}%`;
}

function openSettings(): void {
  btnSettingsTop.blur();
  if (game.state === 'playing') {
    game.pauseRun();
  }
  game.isSettingsOpen = true;
  syncSettingsUi();
  settingsScreen.classList.remove('hidden');
  game.audio.playUiSelect();
}

function closeSettings(): void {
  if (!game.isSettingsOpen) return;
  game.isSettingsOpen = false;
  settingsScreen.classList.add('hidden');
  game.audio.playUiSelect();
}

// Play Setup Event Listeners
btnStart.addEventListener('click', openPlaySetup);
btnXSetup.addEventListener('click', closePlaySetup);
btnBackSetup.addEventListener('click', closePlaySetup);
btnLaunchRun.addEventListener('click', launchFromSetup);

playSetupScreen.addEventListener('click', (e) => {
  if (e.target === playSetupScreen) {
    closePlaySetup();
  }
});

document.querySelectorAll<HTMLButtonElement>('.lane-count-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const laneCount: LaneCount = Number(btn.dataset.lanes) === 6 ? 6 : 4;
    game.updatePlaySetup({ laneCount });
    game.audio.playUiSelect();
    syncPlaySetupUi();
    syncSettingsUi();
  });
});

document.querySelectorAll<HTMLButtonElement>('.setup-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode: GameMode = btn.dataset.setupMode === 'endless' ? 'endless' : 'stage';
    game.updatePlaySetup({ mode });
    game.audio.playUiSelect();
    syncPlaySetupUi();
  });
});

sliderScrollSpeed.addEventListener('input', () => {
  const speed = clampScrollSpeed(Number(sliderScrollSpeed.value));
  game.updatePlaySetup({ scrollSpeed: speed });
  const mult = (speed / BASE_REFERENCE_SPEED).toFixed(2);
  valScrollSpeed.textContent = `${speed} px/s • ${mult}x`;
  speedPresetRow.querySelectorAll<HTMLButtonElement>('.speed-preset-chip').forEach((chip, idx) => {
    const preset = SCROLL_SPEED_PRESETS[idx];
    if (preset) {
      chip.classList.toggle('active', Math.abs(speed - preset.speed) <= 5);
    }
  });
});

btnClearMods.addEventListener('click', () => {
  game.clearModifiers();
  game.audio.playUiSelect();
  syncPlaySetupUi();
});

// Theme toggle buttons
document.querySelectorAll<HTMLButtonElement>('.theme-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.themeMode === 'light' ? 'light' : 'dark';
    game.updateSettings({ themeMode: mode });
    game.audio.playUiSelect();
    syncSettingsUi();
  });
});

// Scroll direction toggle buttons (Play Setup & Settings Modal)
document.querySelectorAll<HTMLButtonElement>('.scroll-dir-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dir = btn.dataset.scrollDir === 'up' ? 'up' : 'down';
    game.updateSettings({ scrollDirection: dir });
    game.audio.playUiSelect();
    syncSettingsUi();
  });
});

// Volume slider listeners
sliderMaster.addEventListener('input', () => {
  const v = Number(sliderMaster.value) / 100;
  valMaster.textContent = `${Math.round(v * 100)}%`;
  if (v > 0 && game.audio.getMuted()) {
    updateMuteUi(game.audio.setMuted(false));
  }
  game.updateSettings({ masterVolume: v });
});

sliderMusic.addEventListener('input', () => {
  const v = Number(sliderMusic.value) / 100;
  valMusic.textContent = `${Math.round(v * 100)}%`;
  game.updateSettings({ musicVolume: v });
});

let lastSfxSampleTime = 0;
sliderSfx.addEventListener('input', () => {
  const v = Number(sliderSfx.value) / 100;
  valSfx.textContent = `${Math.round(v * 100)}%`;
  game.updateSettings({ sfxVolume: v });
  const now = performance.now();
  if (now - lastSfxSampleTime > 90) {
    lastSfxSampleTime = now;
    game.audio.playPlayerHit(true);
  }
});

btnResetSettings.addEventListener('click', () => {
  game.updateSettings({ ...DEFAULT_SETTINGS });
  if (game.audio.getMuted()) {
    updateMuteUi(game.audio.setMuted(false));
  }
  game.audio.playUiSelect();
  syncSettingsUi();
});

btnSettingsTop.addEventListener('click', () => {
  if (game.isSettingsOpen) closeSettings();
  else openSettings();
});
btnSettingsMenu.addEventListener('click', openSettings);
btnSettingsPause.addEventListener('click', openSettings);
btnGearResults.addEventListener('click', openSettings);

btnDoneSettings.addEventListener('click', closeSettings);
btnXSettings.addEventListener('click', closeSettings);
settingsScreen.addEventListener('click', (e) => {
  if (e.target === settingsScreen) {
    closeSettings();
  }
});

btnPause.addEventListener('click', () => {
  btnPause.blur();
  if (game.isSettingsOpen) {
    closeSettings();
    return;
  }
  if (game.state === 'playing') game.pauseRun();
  else if (game.state === 'paused') game.resumeRun();
});

btnMute.addEventListener('click', () => {
  btnMute.blur();
  updateMuteUi(game.audio.toggleMute());
});

btnSetupPause.addEventListener('click', () => {
  game.returnToMenu();
  openPlaySetup();
});

btnSetupResults.addEventListener('click', () => {
  game.returnToMenu();
  openPlaySetup();
});

btnResume.addEventListener('click', () => game.resumeRun());
btnRestartPause.addEventListener('click', () => game.startRun(game.playSetup));
btnMenuPause.addEventListener('click', () => game.returnToMenu());

btnRetry.addEventListener('click', () => game.startRun(game.playSetup));
btnMenuResults.addEventListener('click', () => game.returnToMenu());

// Menu, Play Setup & Settings keyboard navigation
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();

  if (game.isSettingsOpen) {
    if (key === 'escape' || key === 'enter') {
      e.preventDefault();
      closeSettings();
    }
    return;
  }

  if (game.isPlaySetupOpen) {
    if (key === 'escape') {
      e.preventDefault();
      closePlaySetup();
    } else if (key === 'enter') {
      e.preventDefault();
      launchFromSetup();
    }
    return;
  }

  if (key === 'm') {
    updateMuteUi(game.audio.toggleMute());
    return;
  }

  if (game.state === 'menu' && (key === 'enter' || key === ' ')) {
    e.preventDefault();
    openPlaySetup();
  }
});

function handleScreenStateChange(state: ScreenState): void {
  menuScreen.classList.toggle('hidden', state !== 'menu' || game.isPlaySetupOpen);
  if (state !== 'menu') {
    playSetupScreen.classList.add('hidden');
    game.isPlaySetupOpen = false;
  }
  pauseScreen.classList.toggle('hidden', state !== 'paused');
  resultsScreen.classList.toggle('hidden', state !== 'results' && state !== 'gameover');
  btnPause.classList.toggle('hidden', state !== 'playing' && state !== 'paused');

  if (state === 'menu') {
    renderMenuDemoLanes();
  } else if (state === 'paused') {
    const t = game.currentTrack;
    const pauseCredit = document.getElementById('pause-track-credit') as HTMLElement;
    pauseCredit.innerHTML = `♪ Playing: <strong>${t.title}</strong> &mdash; Music by <a href="${t.url}" target="_blank" rel="noopener noreferrer">Creo</a>`;
    pauseRestartCaption.textContent =
      game.playSetup.songChoice === 'random' ? 'New Song' : 'Restart';
  } else if (state === 'results' || state === 'gameover') {
    populateResultsModal(state === 'results');
  }
}

function populateResultsModal(cleared: boolean): void {
  const badge = document.getElementById('res-badge') as HTMLDivElement;
  const title = document.getElementById('res-title') as HTMLHeadingElement;
  const gradeOrb = document.getElementById('res-grade') as HTMLDivElement;
  const gradeText = document.getElementById('res-grade-text') as HTMLSpanElement;
  const resSetupTags = document.getElementById('res-setup-tags') as HTMLDivElement;

  const cfg = game.config;
  const t = game.currentTrack;
  const resCredit = document.getElementById('res-track-credit') as HTMLElement;
  resCredit.innerHTML = `♪ Song: <strong>${t.title}</strong> &bull; Music by <a href="${t.url}" target="_blank" rel="noopener noreferrer">Creo</a>`;
  gradeOrb.className = 'grade-orb';

  const modeLabel = game.mode === 'endless' ? 'ENDLESS' : 'STAGE';

  if (cleared) {
    badge.textContent = `${cfg.laneCount}K ${modeLabel} COMPLETE`;
    title.textContent = 'Track Cleared!';
    const g = game.getGrade();
    gradeText.textContent = g;
    gradeOrb.classList.add(
      g.startsWith('S') ? 'theme-cyan' : g === 'A' ? 'theme-green' : 'theme-gold'
    );
  } else {
    if (game.gameOverReason === 'deathNote') {
      badge.textContent = '💀 RED & BLACK HAZARD';
      title.textContent = 'Death Note KO!';
    } else if (game.gameOverReason === 'suddenDeath') {
      badge.textContent = '💥 SUDDEN DEATH';
      title.textContent = '1-Life Failed!';
    } else {
      badge.textContent = `${cfg.laneCount}K ${modeLabel} • HEALTH OUT`;
      title.textContent = 'Knocked Out!';
    }
    gradeText.textContent = 'KO';
    gradeOrb.classList.add('theme-berry');
  }

  // Render active setup & modifier pills on Results!
  const tags: string[] = [
    `${cfg.laneCount} Key`,
    game.mode === 'endless' ? 'Endless' : 'Stage',
    `${cfg.baseScrollSpeed} px/s`,
    ...cfg.modifiers.map((m) => `${MODIFIERS[m].icon} ${MODIFIERS[m].name}`),
  ];
  resSetupTags.innerHTML = tags.map((lbl) => `<span class="res-tag-chip">${lbl}</span>`).join('');

  (document.getElementById('res-score') as HTMLElement).textContent =
    game.stats.score.toLocaleString();
  (document.getElementById('res-acc') as HTMLElement).textContent = `${game
    .getAccuracy()
    .toFixed(1)}%`;
  (document.getElementById('res-combo') as HTMLElement).textContent = `${game.stats.maxCombo}x`;

  (document.getElementById('bd-sick') as HTMLElement).textContent = String(game.stats.counts.SICK);
  (document.getElementById('bd-good') as HTMLElement).textContent = String(game.stats.counts.GOOD);
  (document.getElementById('bd-bad') as HTMLElement).textContent = String(game.stats.counts.BAD);
  (document.getElementById('bd-shit') as HTMLElement).textContent = String(game.stats.counts.SHIT);
  (document.getElementById('bd-miss') as HTMLElement).textContent = String(game.stats.counts.MISS);
  (document.getElementById('bd-spam') as HTMLElement).textContent = String(game.stats.counts.SPAM);
}

// Initialize theme, menu demo bars, and play setup UI from persisted settings!
syncSettingsUi();
syncPlaySetupUi();

function loop(now: number): void {
  requestAnimationFrame(loop);
  try {
    game.tick(now);
    if (game.isSettingsOpen) {
      GameRenderer.renderSettingsPreview(
        previewCanvas,
        game.settings,
        now / 1000,
        game.playSetup.laneCount
      );
    }
  } catch (err) {
    console.error('Frame tick error:', err);
  }
}
requestAnimationFrame(loop);
