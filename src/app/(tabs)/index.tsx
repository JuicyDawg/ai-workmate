import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../lib/supabase";
import { getStreak } from "../../lib/utils";

type Challenge = {
  id: number;
  title: string;
  instructions: string;
  minutes: number;
  points: number;
  safety_tip: string | null;
  skill_areas: { name: string } | { name: string }[] | null;
};

function getSkillName(challenge: Challenge) {
  const area = challenge.skill_areas;
  if (!area) return "";
  if (Array.isArray(area)) return area[0]?.name ?? "";
  return area.name;
}

export default function HomeScreen() {
  const router = useRouter();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [done, setDone] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completedDates, setCompletedDates] = useState<string[]>([]);

  async function loadChallenge() {
    setLoading(true);

    const { data: challenges, error } = await supabase
      .from("challenges")
      .select("id, title, instructions, minutes, points, safety_tip, skill_areas(name)")
      .order("id");

    if (error) {
      Alert.alert("Error", error.message);
      setLoading(false);
      return;
    }

    const { data: completions } = await supabase
      .from("challenge_completions")
      .select("challenge_id, completed_at");

    setCompletedDates((completions ?? []).map((c) => c.completed_at));

    if (!challenges || challenges.length === 0) {
      setChallenge(null);
      setLoading(false);
      return;
    }

    const dayNumber = Math.floor(Date.now() / 86400000);
    const todays = challenges[dayNumber % challenges.length] as Challenge;
    setChallenge(todays);
    setDone((completions ?? []).some((c) => c.challenge_id === todays.id));
    setLoading(false);
  }

  useFocusEffect(
    useCallback(() => {
      loadChallenge();
    }, [])
  );

  async function markDone() {
    if (!challenge) return;

    setSaving(true);
    const { error } = await supabase.from("challenge_completions").insert({
      challenge_id: challenge.id,
      note: note.trim() || null,
    });
    setSaving(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    setDone(true);
    setNote("");
    setCompletedDates([...completedDates, new Date().toISOString()]);
  }

  const streak = getStreak(completedDates);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>AI Challenge of the Day</Text>
      <Text style={styles.subheading}>One small task to practise using AI at work.</Text>

      <View style={styles.streakBox}>
        <Text style={styles.streakText}>
          {streak > 0
            ? `🔥 ${streak}-day streak`
            : "🔥 Start your streak today"}
        </Text>
        {streak > 0 && !done ? (
          <Text style={styles.streakHint}>Do today's challenge to keep it going.</Text>
        ) : null}
      </View>

      {loading ? (
        <Text style={styles.info}>Loading...</Text>
      ) : !challenge ? (
        <Text style={styles.info}>No challenges found.</Text>
      ) : (
        <View style={styles.card}>
          <Text style={styles.meta}>
            {getSkillName(challenge)} · {challenge.minutes} min · {challenge.points} points
          </Text>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.instructions}>{challenge.instructions}</Text>

          {challenge.safety_tip ? (
            <View style={styles.safetyBox}>
              <Text style={styles.safetyTitle}>Safety tip</Text>
              <Text style={styles.safetyText}>{challenge.safety_tip}</Text>
            </View>
          ) : null}

          {done ? (
            <View style={styles.doneBox}>
              <Text style={styles.doneText}>
                ✅ Done! You earned {challenge.points} points.
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.label}>What did you learn? (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Write a short note"
                placeholderTextColor="#999"
                value={note}
                onChangeText={setNote}
                multiline
              />
              <TouchableOpacity
                style={[styles.button, saving && styles.buttonDisabled]}
                onPress={markDone}
                disabled={saving}
              >
                <Text style={styles.buttonText}>
                  {saving ? "Saving..." : "Mark as done"}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      <TouchableOpacity style={styles.safetyCard} onPress={() => router.push("/safety")}>
        <Text style={styles.safetyCardTitle}>🔒 AI Safety Check</Text>
        <Text style={styles.safetyCardText}>
          Check if your text is safe to paste into an AI tool.
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f2" },
  content: { padding: 20, paddingBottom: 60 },
  heading: { fontSize: 26, fontWeight: "bold", marginBottom: 4 },
  subheading: { fontSize: 15, color: "#555", marginBottom: 16 },
  streakBox: {
    backgroundColor: "#fff7ed",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fed7aa",
    padding: 14,
    marginBottom: 16,
  },
  streakText: { fontSize: 18, fontWeight: "bold", color: "#c2410c" },
  streakHint: { fontSize: 14, color: "#9a3412", marginTop: 4 },
  info: { fontSize: 15, color: "#777" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    padding: 16,
  },
  meta: { fontSize: 13, color: "#2563eb", fontWeight: "600", marginBottom: 6 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  instructions: { fontSize: 16, color: "#333", lineHeight: 22, marginBottom: 12 },
  safetyBox: { backgroundColor: "#fef3c7", borderRadius: 10, padding: 12, marginBottom: 12 },
  safetyTitle: { fontWeight: "bold", color: "#92400e", marginBottom: 4 },
  safetyText: { color: "#92400e", fontSize: 15 },
  doneBox: { backgroundColor: "#dcfce7", borderRadius: 10, padding: 12 },
  doneText: { color: "#166534", fontSize: 16, fontWeight: "600" },
  label: { fontSize: 15, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    minHeight: 70,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 12,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  safetyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2563eb",
    padding: 16,
    marginTop: 20,
  },
  safetyCardTitle: { fontSize: 18, fontWeight: "bold", color: "#2563eb", marginBottom: 4 },
  safetyCardText: { fontSize: 15, color: "#555" },
});