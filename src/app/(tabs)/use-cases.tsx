import { View, Text, StyleSheet } from "react-native";

export default function UseCasesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My AI Use Cases</Text>
      <Text style={styles.text}>Save the AI use cases that work for you.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 8, textAlign: "center" },
  text: { fontSize: 16, color: "#555", textAlign: "center" },
});