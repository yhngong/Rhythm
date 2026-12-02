import { LaneCount } from './types';

export const LANE_KEYS_4 = ['d', 'f', 'j', 'k'] as const;
export const LANE_LABELS_4 = ['D', 'F', 'J', 'K'] as const;

export const LANE_KEYS_6 = ['s', 'd', 'f', 'j', 'k', 'l'] as const;
export const LANE_LABELS_6 = ['S', 'D', 'F', 'J', 'K', 'L'] as const;

export const LANE_KEYS = LANE_KEYS_4;
export const LANE_LABELS = LANE_LABELS_4;

export function getLaneKeys(laneCount: LaneCount): readonly string[] {
  return laneCount === 6 ? LANE_KEYS_6 : LANE_KEYS_4;
}

export function getLaneLabels(laneCount: LaneCount): readonly string[] {
  return laneCount === 6 ? LANE_LABELS_6 : LANE_LABELS_4;
}
