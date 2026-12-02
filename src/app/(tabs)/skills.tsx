import { View, Text, StyleSheet } from "react-native";

export default function SkillsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Skills Path</Text>
      <Text style={styles.text}>Your progress and skill levels will appear here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 8, textAlign: "center" },
  text: { fontSize: 16, color: "#555", textAlign: "center" },
});