import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { supabase } from "../../lib/supabase";

export default function ProfileScreen() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);
      setEmail(user.email ?? "");

      const { data, error } = await supabase
        .from("profiles")
        .select("name, job_role")
        .eq("id", user.id)
        .maybeSingle();

      if (error) Alert.alert("Could not load profile", error.message);
      if (data) {
        setName(data.name ?? "");
        setJobRole(data.job_role ?? "");
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  async function saveProfile() {
    if (!userId) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, name, job_role: jobRole });
    setSaving(false);
    if (error) Alert.alert("Could not save", error.message);
    else Alert.alert("Saved", "Your profile has been updated.");
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.email}>{email}</Text>

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Your name"
        placeholderTextColor="#999"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Job role</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Engineer, Sales, HR"
        placeholderTextColor="#999"
        value={jobRole}
        onChangeText={setJobRole}
      />

      <Pressable style={styles.saveButton} onPress={saveProfile} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? "Saving..." : "Save"}</Text>
      </Pressable>

      <Pressable style={styles.logoutButton} onPress={() => supabase.auth.signOut()}>
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  email: { fontSize: 14, color: "#555", marginBottom: 24 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16 },
  saveButton: { backgroundColor: "#2563eb", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  logoutButton: { padding: 14, alignItems: "center", marginTop: 12 },
  logoutText: { color: "#dc2626", fontSize: 16, fontWeight: "bold" },
});