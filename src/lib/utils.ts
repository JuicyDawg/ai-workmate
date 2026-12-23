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