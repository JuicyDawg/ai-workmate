import { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { supabase } from "../../lib/supabase";

type UseCase = {
  id: number;
  title: string;
  description: string | null;
  tool: string | null;
  minutes_saved: number | null;
  created_at: string;
};

const TOOLS = ["ChatGPT", "Copilot", "Claude", "Gemini", "Other"];

export default function UseCasesScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tool, setTool] = useState("");
  const [minutes, setMinutes] = useState("");
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [saving, setSaving] = useState(false);

  async function loadUseCases() {
    const { data, error } = await supabase
      .from("use_cases")
      .select("id, title, description, tool, minutes_saved, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }
    setUseCases(data ?? []);
  }

  useFocusEffect(
    useCallback(() => {
      loadUseCases();
    }, [])
  );

  async function saveUseCase() {
    if (title.trim().length === 0) {
      Alert.alert("Missing title", "Give your use case a short title.");
      return;
    }

    const minutesNumber = parseInt(minutes, 10);

    setSaving(true);
    const { error } = await supabase.from("use_cases").insert({
      title: title.trim(),
      description: description.trim() || null,
      tool: tool || null,
      minutes_saved: isNaN(minutesNumber) ? null : minutesNumber,
    });
    setSaving(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    setTitle("");
    setDescription("");
    setTool("");
    setMinutes("");
    loadUseCases();
  }

  function confirmDelete(id: number) {
    Alert.alert("Delete use case", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteUseCase(id) },
    ]);
  }

  async function deleteUseCase(id: number) {
    const { error } = await supabase.from("use_cases").delete().eq("id", id);
    if (error) {
      Alert.alert("Error", error.message);
      return;
    }
    loadUseCases();
  }

  const totalMinutes = useCases.reduce(
    (sum, item) => sum + (item.minutes_saved ?? 0),
    0
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>My AI Use Cases</Text>
        <Text style={styles.subheading}>
          Save the ways AI has helped you at work.
        </Text>

        <View style={styles.summary}>
          <Text style={styles.summaryNumber}>{useCases.length}</Text>
          <Text style={styles.summaryLabel}>use cases</Text>
          <Text style={styles.summaryNumber}>{totalMinutes}</Text>
          <Text style={styles.summaryLabel}>minutes saved</Text>
        </View>

        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Meeting notes summary"
          placeholderTextColor="#999"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>What did you use AI for?</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="e.g. Turned my notes into a short summary for the team"
          placeholderTextColor="#999"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>AI tool</Text>
        <View style={styles.chips}>
          {TOOLS.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.chip, tool === t && styles.chipActive]}
              onPress={() => setTool(tool === t ? "" : t)}
            >
              <Text style={[styles.chipText, tool === t && styles.chipTextActive]}>
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Minutes saved (about)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 20"
          placeholderTextColor="#999"
          value={minutes}
          onChangeText={setMinutes}
          keyboardType="number-pad"
        />

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={saveUseCase}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : "Save use case"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Saved use cases</Text>

        {useCases.length === 0 ? (
          <Text style={styles.empty}>No use cases yet. Add your first one above.</Text>
        ) : (
          useCases.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>
                {[
                  item.tool,
                  item.minutes_saved != null ? `${item.minutes_saved} min saved` : null,
                  new Date(item.created_at).toLocaleDateString(),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              {item.description ? (
                <Text style={styles.cardText}>{item.description}</Text>
              ) : null}
              <TouchableOpacity onPress={() => confirmDelete(item.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f2" },
  content: { padding: 20, paddingBottom: 60 },
  heading: { fontSize: 26, fontWeight: "bold", marginBottom: 4 },
  subheading: { fontSize: 15, color: "#555", marginBottom: 16 },
  summary: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    backgroundColor: "#2563eb",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  summaryNumber: { fontSize: 24, fontWeight: "bold", color: "#fff" },
  summaryLabel: { fontSize: 15, color: "#dbeafe", marginLeft: 6, marginRight: 18 },
  label: { fontSize: 15, fontWeight: "600", marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  chipActive: { backgroundColor: "#2563eb" },
  chipText: { color: "#2563eb", fontSize: 15 },
  chipTextActive: { color: "#fff" },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  sectionTitle: { fontSize: 20, fontWeight: "bold", marginTop: 30, marginBottom: 10 },
  empty: { color: "#777", fontSize: 15 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: "bold", marginBottom: 4 },
  cardMeta: { fontSize: 13, color: "#777", marginBottom: 6 },
  cardText: { fontSize: 15, color: "#333", marginBottom: 8 },
  deleteText: { color: "#dc2626", fontWeight: "600", fontSize: 15 },
});