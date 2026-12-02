import { View, Text, StyleSheet } from "react-native";

export default function PromptsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Prompt Builder</Text>
      <Text style={styles.text}>Build better prompts for your work tasks.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 8, textAlign: "center" },
  text: { fontSize: 16, color: "#555", textAlign: "center" },
});