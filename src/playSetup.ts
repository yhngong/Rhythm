import { CREO_TRACKS } from './songs';
import {
  GameMode,
  LaneCount,
  ModifierId,
  PlaySetupConfig,
  RunConfig,
  SongChoiceId,
} from './types';

export interface ModifierSpec {
  id: ModifierId;
  name: string;
  shortTag: string;
  icon: string;
  description: string;
  scoreBonus: number; // e.g. 0.15 => +15%
  themeClass: string;
}

export const MODIFIERS: Record<ModifierId, ModifierSpec> = {
  speedRamp: {
    id: 'speedRamp',
    name: 'Speed Ramp',
    shortTag: 'Ramp',
    icon: '🚀',
    description: 'Scroll speed gets faster for every note you hit!',
    scoreBonus: 0.15,
    themeClass: 'theme-cyan',
  },
  deathNotes: {
    id: 'deathNotes',
    name: 'Death Notes',
    shortTag: 'Death',
    icon: '💀',
    description: 'Red & black hazard notes — hit one and get instantly KO’d!',
    scoreBonus: 0.2,
    themeClass: 'theme-crimson',
  },
  randomSpeed: {
    id: 'randomSpeed',
    name: 'Random Speeds',
    shortTag: 'Flux',
    icon: '⚡',
    description: 'Random scroll speed surges & slowdowns with warning indicators!',
    scoreBonus: 0.2,
    themeClass: 'theme-gold',
  },
  ghostFade: {
    id: 'ghostFade',
    name: 'Ghost Fade',
    shortTag: 'Ghost',
    icon: '👻',
    description: 'Notes cloak and fade invisible right before reaching catchers.',
    scoreBonus: 0.15,
    themeClass: 'theme-violet',
  },
  waveNotes: {
    id: 'waveNotes',
    name: 'Wave Notes',
    shortTag: 'Wave',
    icon: '🌊',
    description: 'Notes weave side-to-side in a sine wave down the highway.',
    scoreBonus: 0.15,
    themeClass: 'theme-cyan',
  },
  healthDrain: {
    id: 'healthDrain',
    name: 'Vampire Drain',
    shortTag: 'Drain',
    icon: '🩸',
    description: 'HP drains constantly during active beats — hit notes to survive!',
    scoreBonus: 0.15,
    themeClass: 'theme-berry',
  },
  overdrive: {
    id: 'overdrive',
    name: 'Overdrive',
    shortTag: 'Overdrive',
    icon: '🔥',
    description: 'Unleashes dense 16th bullet streams, stairs & extra chords.',
    scoreBonus: 0.2,
    themeClass: 'theme-gold',
  },
  suddenDeath: {
    id: 'suddenDeath',
    name: 'Sudden Death',
    shortTag: '1-Life',
    icon: '💥',
    description: 'Perfectionist challenge: 1 Miss or Ghost Spam = Instant KO!',
    scoreBonus: 0.25,
    themeClass: 'theme-crimson',
  },
};

export const MODIFIER_ORDER: readonly ModifierId[] = [
  'speedRamp',
  'deathNotes',
  'randomSpeed',
  'ghostFade',
  'waveNotes',
  'healthDrain',
  'overdrive',
  'suddenDeath',
];

export const MIN_SCROLL_SPEED = 360;
export const MAX_SCROLL_SPEED = 1150;
export const BASE_REFERENCE_SPEED = 600;

export const SCROLL_SPEED_PRESETS: readonly {
  label: string;
  speed: number;
}[] = [
  { label: 'Chill', speed: 440 },
  { label: 'Normal', speed: 600 },
  { label: 'Fast', speed: 760 },
  { label: 'Hyper', speed: 920 },
  { label: 'Ludicrous', speed: 1080 },
];

export const PLAY_SETUP_STORAGE_KEY = 'rhythm_fnf_play_setup_v1';

export const DEFAULT_PLAY_SETUP: PlaySetupConfig = {
  laneCount: 4,
  mode: 'stage',
  songChoice: 'random',
  scrollSpeed: 600,
  modifiers: [],
};

export function clampScrollSpeed(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    return DEFAULT_PLAY_SETUP.scrollSpeed;
  }
  return Math.round(Math.max(MIN_SCROLL_SPEED, Math.min(MAX_SCROLL_SPEED, val)) / 10) * 10;
}

export function loadPlaySetup(): PlaySetupConfig {
  try {
    const raw = localStorage.getItem(PLAY_SETUP_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PLAY_SETUP, modifiers: [] };
    const parsed = JSON.parse(raw) as Partial<PlaySetupConfig>;

    const laneCount: LaneCount = parsed.laneCount === 6 ? 6 : 4;
    const mode: GameMode = parsed.mode === 'endless' ? 'endless' : 'stage';

    const validSongs: SongChoiceId[] = [
      'random',
      ...CREO_TRACKS.map((t) => t.id),
    ];
    const songChoice: SongChoiceId = validSongs.includes(parsed.songChoice as SongChoiceId)
      ? (parsed.songChoice as SongChoiceId)
      : 'random';

    const scrollSpeed = clampScrollSpeed(parsed.scrollSpeed);

    const modifiers: ModifierId[] = Array.isArray(parsed.modifiers)
      ? Array.from(
          new Set(
            parsed.modifiers.filter((m): m is ModifierId => m in MODIFIERS)
          )
        )
      : [];

    return {
      laneCount,
      mode,
      songChoice,
      scrollSpeed,
      modifiers,
    };
  } catch {
    return { ...DEFAULT_PLAY_SETUP, modifiers: [] };
  }
}

export function savePlaySetup(setup: PlaySetupConfig): void {
  try {
    localStorage.setItem(PLAY_SETUP_STORAGE_KEY, JSON.stringify(setup));
  } catch {
    // Ignore storage quota errors
  }
}

export function getModifierScoreMultiplier(modifiers: readonly ModifierId[]): number {
  let bonus = 0;
  for (const id of modifiers) {
    bonus += MODIFIERS[id]?.scoreBonus ?? 0;
  }
  return Math.round((1 + bonus) * 100) / 100;
}

export function buildRunConfig(setup: PlaySetupConfig): RunConfig {
  const { laneCount, scrollSpeed, modifiers } = setup;
  const hasOverdrive = modifiers.includes('overdrive');
  const hasDrain = modifiers.includes('healthDrain');

  // Normalize scroll speed across 380..1080 so slower speeds keep comfortable spacing
  // and faster speeds naturally fill out streams & syncopations!
  const speedNorm = Math.max(0, Math.min(1, (scrollSpeed - 380) / (1080 - 380)));
  const sixKeyBoost = laneCount === 6 ? 0.07 : 0;

  const baseDensity = hasOverdrive
    ? Math.min(0.92, 0.76 + speedNorm * 0.14 + sixKeyBoost * 0.5)
    : Math.min(0.76, 0.38 + speedNorm * 0.31 + sixKeyBoost);

  const chordChance = hasOverdrive
    ? laneCount === 6
      ? 0.38
      : 0.26
    : Math.min(0.28, 0.08 + speedNorm * 0.14 + (laneCount === 6 ? 0.06 : 0));

  const tripleChordChance =
    laneCount === 6
      ? hasOverdrive
        ? 0.16
        : Math.max(0, 0.03 + speedNorm * 0.08)
      : 0;

  const holdChance = hasOverdrive ? 0.13 : 0.17;
  const burstChance = hasOverdrive
    ? 0.88
    : Math.min(0.72, 0.18 + speedNorm * 0.48 + (laneCount === 6 ? 0.06 : 0));

  const minJackGapSec = hasOverdrive
    ? laneCount === 6
      ? 0.105
      : 0.12
    : Math.max(0.125, 0.21 - speedNorm * 0.075);

  const scoreMultiplier = getModifierScoreMultiplier(modifiers);
  const speedRatio = (scrollSpeed / BASE_REFERENCE_SPEED).toFixed(2).replace(/\.00$/, '.0');
  const modSuffix =
    modifiers.length > 0
      ? ` • ${modifiers.length} Mod${modifiers.length > 1 ? 's' : ''}`
      : '';

  return {
    laneCount,
    baseScrollSpeed: scrollSpeed,
    modifiers: [...modifiers],
    scoreMultiplier,
    summaryLabel: `${laneCount}K • ${speedRatio}x Speed${modSuffix}`,
    stepSubdivision: scrollSpeed < 430 && !hasOverdrive ? 2 : 4,
    baseDensity,
    chordChance,
    tripleChordChance,
    holdChance,
    burstChance,
    minJackGapSec,
    missHpPenalty: 8.2,
    whiffHpPenalty: 8.0,
    sickHpGain: hasDrain ? 3.1 : 2.5,
    goodHpGain: hasDrain ? 1.7 : 1.3,
  };
}
