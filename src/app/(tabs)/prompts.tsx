import { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { supabase } from "../../lib/supabase";

type SavedPrompt = { id: number; title: string; prompt_text: string; created_at: string };

const FORMATS = ["Bullet points", "Short paragraph", "Table", "Email", "Step-by-step list"];

function buildPrompt(role: string, task: string, goal: string, context: string, format: string) {
  const lines: string[] = [];
  if (role.trim()) lines.push(`You are ${role.trim()}.`);
  lines.push(`Task: ${task.trim()}`);
  if (goal.trim()) lines.push(`Goal: ${goal.trim()}`);
  if (context.trim()) lines.push(`Context: ${context.trim()}`);
  if (format) lines.push(`Format: Give the answer as ${format.toLowerCase()}.`);
  lines.push("If something is unclear, ask me questions before answering.");
  return lines.join("\n");
}

function getTips(task: string, goal: string, context: string) {
  const tips: string[] = [];
  if (task.trim().length < 15) tips.push("Describe the task in more detail.");
  if (!goal.trim()) tips.push("Add a goal: what do you want to achieve?");
  if (!context.trim()) tips.push("Add context: who is it for, what is the situation?");
  return tips;
}

export default function PromptsScreen() {
  const [role, setRole] = useState("");
  const [task, setTask] = useState("");
  const [goal, setGoal] = useState("");
  const [context, setContext] = useState("");
  const [format, setFormat] = useState("");
  const [result, setResult] = useState("");
  const [saved, setSaved] = useState<SavedPrompt[]>([]);

  async function loadSaved() {
    const { data, error } = await supabase
      .from("saved_prompts")
      .select("id, title, prompt_text, created_at")
      .order("created_at", { ascending: false });
    if (error) Alert.alert("Could not load saved prompts", error.message);
    else setSaved((data as SavedPrompt[]) ?? []);
  }

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [])
  );

  function handleBuild() {
    if (!task.trim()) {
      Alert.alert("Task missing", "Write at least the task first.");
      return;
    }
    setResult(buildPrompt(role, task, goal, context, format));
  }

  async function handleCopy(text: string) {
    await Clipboard.setStringAsync(text);
    Alert.alert("Copied", "The prompt is copied. Paste it into your AI tool.");
  }

  async function handleSave() {
    const title = task.trim().slice(0, 40);
    const { error } = await supabase.from("saved_prompts").insert({ title, prompt_text: result });
    if (error) Alert.alert("Could not save", error.message);
    else {
      Alert.alert("Saved", "The prompt is saved below.");
      loadSaved();
    }
  }

  async function handleDelete(id: number) {
    const { error } = await supabase.from("saved_prompts").delete().eq("id", id);
    if (error) Alert.alert("Could not delete", error.message);
    else loadSaved();
  }

  const tips = getTips(task, goal, context);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Prompt Builder</Text>
        <Text style={styles.intro}>Fill in the fields and get a clear prompt for your AI tool.</Text>

        <Text style={styles.label}>Role for the AI (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. an experienced project manager"
          placeholderTextColor="#999"
          value={role}
          onChangeText={setRole}
        />

        <Text style={styles.label}>Task *</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="e.g. Write a summary of a project meeting"
          placeholderTextColor="#999"
          value={task}
          onChangeText={setTask}
          multiline
        />

        <Text style={styles.label}>Goal</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. The team knows the next steps"
          placeholderTextColor="#999"
          value={goal}
          onChangeText={setGoal}
        />

        <Text style={styles.label}>Context</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="e.g. For a team of 5 engineers, the meeting was about delays"
          placeholderTextColor="#999"
          value={context}
          onChangeText={setContext}
          multiline
        />

        <Text style={styles.label}>Output format</Text>
        <View style={styles.chips}>
          {FORMATS.map((f) => (
            <Pressable
              key={f}
              style={[styles.chip, format === f && styles.chipActive]}
              onPress={() => setFormat(format === f ? "" : f)}
            >
              <Text style={[styles.chipText, format === f && styles.chipTextActive]}>{f}</Text>
            </Pressable>
          ))}
        </View>

        {task.trim().length > 0 && tips.length > 0 ? (
          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>Tips to improve your prompt</Text>
            {tips.map((t) => (
              <Text key={t} style={styles.tipText}>• {t}</Text>
            ))}
          </View>
        ) : null}

        <View style={styles.safetyBox}>
          <Text style={styles.safetyText}>🔒 Don't include personal data or confidential company information.</Text>
        </View>

        <Pressable style={styles.button} onPress={handleBuild}>
          <Text style={styles.buttonText}>Build prompt</Text>
        </Pressable>

        {result ? (
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>Your prompt</Text>
            <Text style={styles.resultText} selectable>{result}</Text>
            <View style={styles.row}>
              <Pressable style={[styles.smallButton, { marginRight: 8 }]} onPress={() => handleCopy(result)}>
                <Text style={styles.buttonText}>Copy</Text>
              </Pressable>
              <Pressable style={[styles.smallButton, styles.saveButton]} onPress={handleSave}>
                <Text style={styles.buttonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Saved prompts</Text>
        {saved.length === 0 ? (
          <Text style={styles.smallText}>No saved prompts yet.</Text>
        ) : (
          saved.map((p) => (
            <View key={p.id} style={styles.savedCard}>
              <Text style={styles.savedTitle}>{p.title}</Text>
              <Text style={styles.savedText} numberOfLines={3}>{p.prompt_text}</Text>
              <View style={styles.row}>
                <Pressable onPress={() => handleCopy(p.prompt_text)}>
                  <Text style={styles.linkText}>Copy</Text>
                </Pressable>
                <Pressable onPress={() => handleDelete(p.id)} style={{ marginLeft: 20 }}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  heading: { fontSize: 22, fontWeight: "bold", marginBottom: 4 },
  intro: { fontSize: 14, color: "#555", marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 14, backgroundColor: "#fff" },
  multiline: { minHeight: 70, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", marginBottom: 14 },
  chip: { borderWidth: 1, borderColor: "#2563eb", borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: "#2563eb" },
  chipText: { color: "#2563eb", fontSize: 14 },
  chipTextActive: { color: "#fff" },
  tipBox: { backgroundColor: "#eff6ff", borderRadius: 8, padding: 12, marginBottom: 12 },
  tipTitle: { fontWeight: "bold", color: "#1e40af", marginBottom: 4 },
  tipText: { color: "#1e40af", fontSize: 14 },
  safetyBox: { backgroundColor: "#fef3c7", borderRadius: 8, padding: 12, marginBottom: 14 },
  safetyText: { color: "#92400e", fontSize: 14 },
  button: { backgroundColor: "#2563eb", padding: 14, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  resultBox: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginTop: 20, borderWidth: 1, borderColor: "#e5e7eb" },
  resultTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 8 },
  resultText: { fontSize: 15, color: "#333", lineHeight: 22, marginBottom: 12 },
  row: { flexDirection: "row", marginTop: 4 },
  smallButton: { flex: 1, backgroundColor: "#2563eb", padding: 12, borderRadius: 8, alignItems: "center" },
  saveButton: { backgroundColor: "#16a34a" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginTop: 28, marginBottom: 12 },
  smallText: { fontSize: 14, color: "#666" },
  savedCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#e5e7eb" },
  savedTitle: { fontSize: 15, fontWeight: "600", marginBottom: 4 },
  savedText: { fontSize: 14, color: "#555", marginBottom: 8 },
  linkText: { color: "#2563eb", fontWeight: "600" },
  deleteText: { color: "#dc2626", fontWeight: "600" },
});