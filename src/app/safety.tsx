import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";

type Answer = "yes" | "no";

type Question = {
  id: string;
  text: string;
  risky: Answer;
  tip: string;
};

const QUESTIONS: Question[] = [
  {
    id: "personal",
    text: "Does the text include names, emails, phone numbers or ID numbers of real people?",
    risky: "yes",
    tip: "Remove or replace personal details, e.g. write 'Person A' instead of a name.",
  },
  {
    id: "customer",
    text: "Does it include customer or client data?",
    risky: "yes",
    tip: "Leave out customer details or describe them in general terms.",
  },
  {
    id: "confidential",
    text: "Does it include confidential company information (prices, contracts, unreleased plans)?",
    risky: "yes",
    tip: "Remove confidential numbers and plans, or ask your manager first.",
  },
  {
    id: "passwords",
    text: "Does it include passwords, keys or login details?",
    risky: "yes",
    tip: "Never paste passwords or keys into an AI tool. Remove them completely.",
  },
  {
    id: "approved",
    text: "Is the AI tool approved for work use at your company?",
    risky: "no",
    tip: "Check your company's AI rules or ask IT which tools are allowed.",
  },
  {
    id: "review",
    text: "Will you check the AI's answer before you use it?",
    risky: "no",
    tip: "AI can make mistakes. Always read and check the answer before using it.",
  },
];

export default function SafetyCheckScreen() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === QUESTIONS.length;
  const problems = QUESTIONS.filter((q) => answers[q.id] === q.risky);

  function setAnswer(id: string, value: Answer) {
    setAnswers({ ...answers, [id]: value });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Before you paste</Text>
      <Text style={styles.subheading}>
        Answer these questions about the text you want to give to an AI tool.
      </Text>

      {QUESTIONS.map((q, index) => (
        <View key={q.id} style={styles.card}>
          <Text style={styles.questionNumber}>Question {index + 1}</Text>
          <Text style={styles.questionText}>{q.text}</Text>
          <View style={styles.row}>
            {(["yes", "no"] as Answer[]).map((value) => (
              <TouchableOpacity
                key={value}
                style={[styles.option, answers[q.id] === value && styles.optionActive]}
                onPress={() => setAnswer(q.id, value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    answers[q.id] === value && styles.optionTextActive,
                  ]}
                >
                  {value === "yes" ? "Yes" : "No"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {!allAnswered ? (
        <Text style={styles.progress}>
          {answeredCount} / {QUESTIONS.length} answered
        </Text>
      ) : problems.length === 0 ? (
        <View style={[styles.result, styles.resultSafe]}>
          <Text style={styles.resultTitle}>✅ Looks safe</Text>
          <Text style={styles.resultText}>
            You can use the AI tool with this text. Remember to check the answer.
          </Text>
        </View>
      ) : (
        <View style={[styles.result, styles.resultRisky]}>
          <Text style={styles.resultTitle}>⚠️ Not safe yet</Text>
          <Text style={styles.resultText}>Fix these before you paste:</Text>
          {problems.map((q) => (
            <Text key={q.id} style={styles.tip}>
              • {q.tip}
            </Text>
          ))}
        </View>
      )}

      {answeredCount > 0 && (
        <TouchableOpacity style={styles.resetButton} onPress={() => setAnswers({})}>
          <Text style={styles.resetText}>Start again</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f2" },
  content: { padding: 20, paddingBottom: 60 },
  heading: { fontSize: 26, fontWeight: "bold", marginBottom: 4 },
  subheading: { fontSize: 15, color: "#555", marginBottom: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    padding: 16,
    marginBottom: 12,
  },
  questionNumber: { fontSize: 13, color: "#777", marginBottom: 4 },
  questionText: { fontSize: 16, marginBottom: 12 },
  row: { flexDirection: "row", gap: 10 },
  option: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  optionActive: { backgroundColor: "#2563eb" },
  optionText: { color: "#2563eb", fontSize: 16, fontWeight: "600" },
  optionTextActive: { color: "#fff" },
  progress: { textAlign: "center", color: "#777", fontSize: 15, marginTop: 8 },
  result: { borderRadius: 12, padding: 16, marginTop: 8 },
  resultSafe: { backgroundColor: "#dcfce7" },
  resultRisky: { backgroundColor: "#fee2e2" },
  resultTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 6 },
  resultText: { fontSize: 15, color: "#333", marginBottom: 6 },
  tip: { fontSize: 15, color: "#333", marginTop: 4 },
  resetButton: { marginTop: 20, alignItems: "center" },
  resetText: { color: "#2563eb", fontSize: 16, fontWeight: "600" },
});