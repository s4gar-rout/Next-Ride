export const INTRO_STORAGE_KEY = "nextrides-intro-seen-v1";

// Testing mode: tracked in memory so every page reload replays the intro,
// while in-app route navigation does not re-trigger it.
let inMemoryIntroCompleted = false;

export function hasCompletedIntro() {
  return inMemoryIntroCompleted;
}

export function markIntroCompleted() {
  inMemoryIntroCompleted = true;
}
