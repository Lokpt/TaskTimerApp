import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { getSettings, saveSettings } from "../utils/storage";

export default function SettingScreen() {
  const [work, setWork] = useState("25");
  const [brk, setBrk] = useState("5");

  useEffect(() => {
    const load = async () => {
      try {
        const s = await getSettings();
        if (s) {
          setWork(String(s.workMinutes));
          setBrk(String(s.breakMinutes));
        }
      } catch (e) {
        console.log("Error loading settings", e);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    const w = parseInt(work, 10);
    const b = parseInt(brk, 10);

    if (isNaN(w) || isNaN(b) || w <= 0 || b <= 0) {
      Alert.alert("Lỗi", "Vui lòng nhập số phút hợp lệ (>0)");
      return;
    }

    try {
      await saveSettings({ workMinutes: w, breakMinutes: b });
      Alert.alert("Thành công", "Đã lưu cài đặt!");
    } catch (e) {
      console.log("Error saving settings", e);
      Alert.alert("Lỗi", "Không thể lưu cài đặt");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Work Duration (minutes):</Text>
      <TextInput
        style={styles.input}
        value={work}
        onChangeText={setWork}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Break Duration (minutes):</Text>
      <TextInput
        style={styles.input}
        value={brk}
        onChangeText={setBrk}
        keyboardType="numeric"
      />

      <Button title="Save" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
});
