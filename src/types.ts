export type LaneCount = 4 | 6;

export type LaneIndex = 0 | 1 | 2 | 3 | 4 | 5;

export type GameMode = 'stage' | 'endless';

export type ScreenState = 'menu' | 'countdown' | 'playing' | 'paused' | 'results' | 'gameover';

export type Judgment = 'SICK' | 'GOOD' | 'BAD' | 'SHIT' | 'MISS' | 'SPAM';

export type NoteKind = 'normal' | 'death';

export type SongChoiceId = 'random' | 'sphere' | 'lost' | 'dimension' | 'epilogue';

export type ModifierId =
  | 'speedRamp'
  | 'deathNotes'
  | 'randomSpeed'
  | 'ghostFade'
  | 'waveNotes'
  | 'healthDrain'
  | 'overdrive'
  | 'suddenDeath';

export type GameOverReason = 'hp' | 'deathNote' | 'suddenDeath';

export interface PlaySetupConfig {
  laneCount: LaneCount;
  mode: GameMode;
  songChoice: SongChoiceId;
  scrollSpeed: number; // pixels per second (360..1150)
  modifiers: ModifierId[];
}

export interface RunConfig {
  laneCount: LaneCount;
  baseScrollSpeed: number; // pixels per second
  modifiers: readonly ModifierId[];
  scoreMultiplier: number;
  summaryLabel: string; // e.g. "4K • 600 px/s"
  // Pattern generation tuning
  stepSubdivision: 2 | 4;
  baseDensity: number;
  chordChance: number;
  tripleChordChance: number;
  holdChance: number;
  burstChance: number;
  minJackGapSec: number;
  // Health tuning (0..100, starts at 50 like FNF tug-of-war!)
  missHpPenalty: number;
  whiffHpPenalty: number;
  sickHpGain: number;
  goodHpGain: number;
}

export interface SpeedChangeIndicator {
  phase: 'warning' | 'active';
  targetMultiplier: number;
  isFaster: boolean;
  countdownSec: number; // >0 during warning
  warningProgress: number; // 0..1 during warning
  flashAlpha: number; // 1..0 right after shift activates
}

export interface NoteBar {
  id: number;
  lane: LaneIndex;
  kind: NoteKind;
  time: number; // target catch timestamp in seconds
  duration: number; // 0 for tap bar, >0 for hold sustain bar
  midiPitch: number; // musical pitch triggered on hit/playback
  hit: boolean;
  missed: boolean;
  holding: boolean;
  holdCompleted: boolean;
  holdReleasedEarly: boolean;
  lastHoldTickTime: number;
}

export interface RivalNote {
  lane: LaneIndex;
  time: number;
  duration: number;
  midiPitch: number;
  triggered: boolean;
}

export interface FloatingPopup {
  text: string;
  subtext?: string;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  lifetime: number;
  scale: number;
}

export interface HitParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  lifetime: number;
}

export interface RunStats {
  score: number;
  combo: number;
  maxCombo: number;
  hp: number; // 0..100 (50 = balanced center, 100 = player dominating, 0 = KO)
  notesHit: number;
  counts: {
    SICK: number;
    GOOD: number;
    BAD: number;
    SHIT: number;
    MISS: number;
    SPAM: number; // empty-lane ghost whiffs + jam penalties
  };
  totalJudgedWeight: number;
  totalJudgedEvents: number;
}

export interface HighScoreEntry {
  bestScore: number;
  bestAccuracy: number;
  bestGrade: string;
  maxCombo: number;
  clears: number;
}
