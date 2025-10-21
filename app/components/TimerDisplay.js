import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function TimerDisplay({ title, time }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.time}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "600" },
  time: { fontSize: 64, fontWeight: "700", marginTop: 8 },
});
