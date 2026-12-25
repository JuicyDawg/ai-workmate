export const POINTS_PER_LEVEL = 30;

export function buildPrompt(
  role: string,
  task: string,
  goal: string,
  context: string,
  format: string
) {
  const lines: string[] = [];
  if (role.trim()) lines.push(`You are ${role.trim()}.`);
  lines.push(`Task: ${task.trim()}`);
  if (goal.trim()) lines.push(`Goal: ${goal.trim()}`);
  if (context.trim()) lines.push(`Context: ${context.trim()}`);
  if (format) lines.push(`Format: Give the answer as ${format.toLowerCase()}.`);
  lines.push("If something is unclear, ask me questions before answering.");
  return lines.join("\n");
}

export function getTips(task: string, goal: string, context: string) {
  const tips: string[] = [];
  if (task.trim().length < 15) tips.push("Describe the task in more detail.");
  if (!goal.trim()) tips.push("Add a goal: what do you want to achieve?");
  if (!context.trim()) tips.push("Add context: who is it for, what is the situation?");
  return tips;
}

export function formatDate(isoDate: string) {
  const d = new Date(isoDate);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${d.getFullYear()}`;
}

export function getLevel(totalPoints: number) {
  const level = Math.floor(totalPoints / POINTS_PER_LEVEL) + 1;
  const pointsIntoLevel = totalPoints % POINTS_PER_LEVEL;
  const pointsToNextLevel = POINTS_PER_LEVEL - pointsIntoLevel;
  return { level, pointsIntoLevel, pointsToNextLevel };
}

function dayKey(d: Date) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// Counts how many days in a row the user has completed a challenge.
// If today is not done yet, the streak still counts from yesterday.
export function getStreak(completedDates: string[], today: Date = new Date()) {
  const days = new Set(completedDates.map((d) => dayKey(new Date(d))));
  const cursor = new Date(today);

  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// The longest run of days in a row the user has ever had.
export function getBestStreak(completedDates: string[]) {
  const days = Array.from(new Set(completedDates.map((d) => dayKey(new Date(d))))).sort();

  let best = 0;
  let current = 0;
  let previous: Date | null = null;

  for (const key of days) {
    const date = new Date(`${key}T12:00:00`);
    if (previous) {
      const next = new Date(previous);
      next.setDate(next.getDate() + 1);
      current = dayKey(next) === key ? current + 1 : 1;
    } else {
      current = 1;
    }
    best = Math.max(best, current);
    previous = date;
  }
  return best;
}

export type AchievementStats = {
  completedChallenges: number;
  bestStreak: number;
  totalPoints: number;
  savedPrompts: number;
  useCases: number;
  minutesSaved: number;
};

export type Achievement = {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
};

export function getAchievements(stats: AchievementStats): Achievement[] {
  return [
    {
      id: "first_challenge",
      icon: "🎯",
      title: "First step",
      description: "Complete your first challenge",
      unlocked: stats.completedChallenges >= 1,
    },
    {
      id: "five_challenges",
      icon: "🏃",
      title: "Getting going",
      description: "Complete 5 challenges",
      unlocked: stats.completedChallenges >= 5,
    },
    {
      id: "streak_3",
      icon: "🔥",
      title: "On fire",
      description: "Reach a 3-day streak",
      unlocked: stats.bestStreak >= 3,
    },
    {
      id: "streak_7",
      icon: "🏆",
      title: "One week strong",
      description: "Reach a 7-day streak",
      unlocked: stats.bestStreak >= 7,
    },
    {
      id: "level_2",
      icon: "⭐",
      title: "Level up",
      description: "Reach level 2",
      unlocked: stats.totalPoints >= POINTS_PER_LEVEL,
    },
    {
      id: "first_prompt",
      icon: "✍️",
      title: "Prompt builder",
      description: "Save your first prompt",
      unlocked: stats.savedPrompts >= 1,
    },
    {
      id: "first_use_case",
      icon: "💡",
      title: "Real use case",
      description: "Save your first AI use case",
      unlocked: stats.useCases >= 1,
    },
    {
      id: "time_saver",
      icon: "⏱️",
      title: "Time saver",
      description: "Save 60 minutes or more with AI",
      unlocked: stats.minutesSaved >= 60,
    },
  ];
}