import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { supabase } from "../../lib/supabase";
import {
  formatDate,
  getAchievements,
  getBestStreak,
  getLevel,
  POINTS_PER_LEVEL,
} from "../../lib/utils";

type SkillArea = { id: string; name: string; description: string | null };
type Challenge = { id: number; title: string; skill_area_id: string; points: number };
type Completion = { challenge_id: number; completed_at: string; note: string | null };

export default function SkillsScreen() {
  const [areas, setAreas] = useState<SkillArea[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [savedPrompts, setSavedPrompts] = useState(0);
  const [useCases, setUseCases] = useState(0);
  const [minutesSaved, setMinutesSaved] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        const [areasRes, challengesRes, completionsRes, promptsRes, useCasesRes] =
          await Promise.all([
            supabase.from("skill_areas").select("id, name, description").order("name"),
            supabase.from("challenges").select("id, title, skill_area_id, points"),
            supabase
              .from("challenge_completions")
              .select("challenge_id, completed_at, note")
              .order("completed_at", { ascending: false }),
            supabase.from("saved_prompts").select("id"),
            supabase.from("use_cases").select("minutes_saved"),
          ]);

        const error =
          areasRes.error ||
          challengesRes.error ||
          completionsRes.error ||
          promptsRes.error ||
          useCasesRes.error;
        if (error) Alert.alert("Could not load skills", error.message);

        setAreas((areasRes.data as SkillArea[]) ?? []);
        setChallenges((challengesRes.data as Challenge[]) ?? []);
        setCompletions((completionsRes.data as Completion[]) ?? []);
        setSavedPrompts(promptsRes.data?.length ?? 0);
        setUseCases(useCasesRes.data?.length ?? 0);
        setMinutesSaved(
          (useCasesRes.data ?? []).reduce((sum, u) => sum + (u.minutes_saved ?? 0), 0)
        );
        setLoading(false);
      }
      loadData();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  const doneIds = new Set(completions.map((c) => c.challenge_id));
  const totalPoints = challenges
    .filter((c) => doneIds.has(c.id))
    .reduce((sum, c) => sum + c.points, 0);
  const { level, pointsIntoLevel, pointsToNextLevel } = getLevel(totalPoints);

  const achievements = getAchievements({
    completedChallenges: completions.length,
    bestStreak: getBestStreak(completions.map((c) => c.completed_at)),
    totalPoints,
    savedPrompts,
    useCases,
    minutesSaved,
  });
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.levelText}>Level {level}</Text>
        <Text style={styles.pointsText}>{totalPoints} points</Text>
        <View style={styles.barBackground}>
          <View style={[styles.barFill, { width: `${(pointsIntoLevel / POINTS_PER_LEVEL) * 100}%` }]} />
        </View>
        <Text style={styles.summarySmallText}>
          {pointsToNextLevel} points to level {level + 1}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        Achievements ({unlockedCount}/{achievements.length})
      </Text>
      <View style={styles.badgeGrid}>
        {achievements.map((a) => (
          <View
            key={a.id}
            style={[styles.badge, !a.unlocked && styles.badgeLocked]}
          >
            <Text style={[styles.badgeIcon, !a.unlocked && styles.badgeIconLocked]}>
              {a.unlocked ? a.icon : "🔒"}
            </Text>
            <Text style={[styles.badgeTitle, !a.unlocked && styles.badgeTextLocked]}>
              {a.title}
            </Text>
            <Text style={[styles.badgeDescription, !a.unlocked && styles.badgeTextLocked]}>
              {a.description}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Skill areas</Text>
      {areas.map((area) => {
        const areaChallenges = challenges.filter((c) => c.skill_area_id === area.id);
        const areaDone = areaChallenges.filter((c) => doneIds.has(c.id));
        const progress = areaChallenges.length > 0 ? areaDone.length / areaChallenges.length : 0;

        return (
          <View key={area.id} style={styles.areaCard}>
            <View style={styles.areaHeader}>
              <Text style={styles.areaName}>{area.name}</Text>
              <Text style={styles.areaCount}>
                {areaDone.length}/{areaChallenges.length}
              </Text>
            </View>
            {area.description ? <Text style={styles.smallText}>{area.description}</Text> : null}
            <View style={styles.barBackground}>
              <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>
        );
      })}

      <Text style={styles.sectionTitle}>Completed challenges</Text>
      {completions.length === 0 ? (
        <Text style={styles.smallText}>No challenges completed yet. Start with today's challenge on Home!</Text>
      ) : (
        completions.map((completion) => {
          const challenge = challenges.find((c) => c.id === completion.challenge_id);
          return (
            <View key={completion.challenge_id} style={styles.completedCard}>
              <Text style={styles.completedTitle}>✅ {challenge?.title ?? "Challenge"}</Text>
              <Text style={styles.smallText}>
                {formatDate(completion.completed_at)} · {challenge?.points ?? 0} points
              </Text>
              {completion.note ? <Text style={styles.noteText}>"{completion.note}"</Text> : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 20, paddingBottom: 40 },
  summaryCard: { backgroundColor: "#2563eb", borderRadius: 12, padding: 20, marginBottom: 24 },
  levelText: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  pointsText: { color: "#dbeafe", fontSize: 16, marginBottom: 12 },
  summarySmallText: { fontSize: 13, color: "#dbeafe", marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  badgeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  badge: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fde68a",
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  badgeLocked: { backgroundColor: "#f3f4f6", borderColor: "#e5e7eb" },
  badgeIcon: { fontSize: 30, marginBottom: 6 },
  badgeIconLocked: { opacity: 0.6 },
  badgeTitle: { fontSize: 15, fontWeight: "bold", textAlign: "center", marginBottom: 2 },
  badgeDescription: { fontSize: 12, color: "#555", textAlign: "center" },
  badgeTextLocked: { color: "#9ca3af" },
  areaCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#e5e7eb" },
  areaHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  areaName: { fontSize: 16, fontWeight: "bold" },
  areaCount: { fontSize: 14, color: "#2563eb", fontWeight: "600" },
  barBackground: { height: 8, backgroundColor: "#e5e7eb", borderRadius: 4, marginTop: 8, overflow: "hidden" },
  barFill: { height: 8, backgroundColor: "#22c55e", borderRadius: 4 },
  smallText: { fontSize: 13, color: "#666", marginTop: 4 },
  completedCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#e5e7eb" },
  completedTitle: { fontSize: 15, fontWeight: "600" },
  noteText: { fontSize: 14, color: "#333", fontStyle: "italic", marginTop: 6 },
});