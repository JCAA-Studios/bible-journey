export interface LevelProgress {
  completed: boolean;
  stars: number; // 0-3
  bestScore: number; // correct answers out of 3
}

export interface Progress {
  levels: Record<string, LevelProgress>; // key: bookId-chapterNum
  badges: string[]; // book ids completed
}

const STORAGE_KEY = 'bible-journey-progress';

export const loadProgress = (): Progress => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load progress', e);
  }
  return { levels: {}, badges: [] };
};

export const saveProgress = (progress: Progress) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save progress', e);
  }
};

export const getLevelKey = (bookId: string, chapter: number) => `${bookId}-${chapter}`;

export const updateLevelProgress = (
  progress: Progress,
  bookId: string,
  chapter: number,
  correct: number
): Progress => {
  const key = getLevelKey(bookId, chapter);
  const stars = correct >= 3 ? 3 : correct >= 2 ? 2 : 1;
  const current = progress.levels[key] || { completed: false, stars: 0, bestScore: 0 };
  const newStars = Math.max(current.stars, stars);
  const newBest = Math.max(current.bestScore, correct);
  const completed = true; // pass 2/3 is enough to complete, but we always mark completed on play

  const newProgress: Progress = {
    ...progress,
    levels: {
      ...progress.levels,
      [key]: { completed, stars: newStars, bestScore: newBest },
    },
  };

  // Check if book is complete for badge
  // For now, since only Genesis is fully structured, check if all chapters done
  // Simplified: for Phase 1, badge for Genesis when all 50 are completed
  const bookChapters = 50; // Genesis
  const completedCount = Object.keys(newProgress.levels).filter(k => 
    k.startsWith(bookId + '-') && newProgress.levels[k].completed
  ).length;
  if (completedCount >= bookChapters && !newProgress.badges.includes(bookId)) {
    newProgress.badges.push(bookId);
  }

  return newProgress;
};
