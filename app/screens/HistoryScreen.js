import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const data = await AsyncStorage.getItem("sessionHistory");
    if (data) setHistory(JSON.parse(data));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Session History</Text>
      {history.length === 0 ? (
        <Text style={styles.empty}>No sessions yet.</Text>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, i) => i.toString()}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.text}>{item.date}</Text>
              <Text style={styles.text}>Duration: {item.duration} min</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 10 },
  empty: { color: "gray", marginTop: 20 },
  item: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    marginBottom: 10,
  },
  text: { fontSize: 16, color: "#333" },
});
