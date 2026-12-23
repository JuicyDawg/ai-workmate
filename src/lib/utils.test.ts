import { describe, expect, it } from "@jest/globals";
import { buildPrompt, formatDate, getLevel, getTips } from "./utils";

describe("buildPrompt", () => {
  it("builds a full prompt with all fields", () => {
    const result = buildPrompt(
      "a project manager",
      "Write a summary",
      "The team knows the next steps",
      "Team of 5 engineers",
      "Bullet points"
    );
    expect(result).toBe(
      "You are a project manager.\n" +
        "Task: Write a summary\n" +
        "Goal: The team knows the next steps\n" +
        "Context: Team of 5 engineers\n" +
        "Format: Give the answer as bullet points.\n" +
        "If something is unclear, ask me questions before answering."
    );
  });

  it("leaves out empty fields", () => {
    const result = buildPrompt("", "Write a weekly report", "", "", "");
    expect(result).toBe(
      "Task: Write a weekly report\n" +
        "If something is unclear, ask me questions before answering."
    );
  });

  it("removes extra spaces", () => {
    const result = buildPrompt("  an editor  ", "  Fix my text  ", "", "", "");
    expect(result).toContain("You are an editor.");
    expect(result).toContain("Task: Fix my text");
  });
});

describe("getTips", () => {
  it("gives all three tips for a short task with no goal or context", () => {
    expect(getTips("Write", "", "")).toHaveLength(3);
  });

  it("gives no tips when everything is filled in", () => {
    expect(
      getTips("Write a summary of the meeting", "Team knows next steps", "5 engineers")
    ).toEqual([]);
  });

  it("asks for a goal when it is missing", () => {
    expect(getTips("Write a summary of the meeting", "", "5 engineers")).toEqual([
      "Add a goal: what do you want to achieve?",
    ]);
  });
});

describe("formatDate", () => {
  it("shows the date as dd.mm.yyyy", () => {
    expect(formatDate("2026-12-03T12:00:00")).toBe("03.12.2026");
  });

  it("adds a zero to one-digit days and months", () => {
    expect(formatDate("2026-01-05T12:00:00")).toBe("05.01.2026");
  });
});

describe("getLevel", () => {
  it("starts at level 1 with 0 points", () => {
    expect(getLevel(0)).toEqual({ level: 1, pointsIntoLevel: 0, pointsToNextLevel: 30 });
  });

  it("stays on level 1 with 15 points", () => {
    expect(getLevel(15)).toEqual({ level: 1, pointsIntoLevel: 15, pointsToNextLevel: 15 });
  });

  it("goes to level 2 at 30 points", () => {
    expect(getLevel(30)).toEqual({ level: 2, pointsIntoLevel: 0, pointsToNextLevel: 30 });
  });
});