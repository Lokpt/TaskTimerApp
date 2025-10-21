import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import TimerDisplay from "../components/TimerDisplay";
import { getSettings } from "../utils/storage";

export default function HomeScreen() {
  const [settings, setSettings] = useState({
    workMinutes: 25,
    breakMinutes: 5,
  });
  const [mode, setMode] = useState("work");
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(settings.workMinutes * 60);
  const intervalRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      const s = await getSettings();
      if (s) {
        setSettings(s);
        setSecondsLeft(s.workMinutes * 60);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      finishSession();
    }
  }, [secondsLeft]);

  const finishSession = () => {
    const next = mode === "work" ? "break" : "work";
    setMode(next);
    const nextSec =
      (next === "work" ? settings.workMinutes : settings.breakMinutes) * 60;
    setSecondsLeft(nextSec);
    setIsRunning(false);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleStartPause = () => {
    setIsRunning((r) => !r);
  };

  const handleReset = () => {
    setIsRunning(false);
    const sec =
      (mode === "work" ? settings.workMinutes : settings.breakMinutes) * 60;
    setSecondsLeft(sec);
  };

  const handleSkip = () => {
    Alert.alert("Skip", "Bạn có muốn kết thúc phiên hiện tại?", [
      { text: "Huỷ", style: "cancel" },
      { text: "Kết thúc", onPress: finishSession },
    ]);
  };

  return (
    <View style={styles.container}>
      <TimerDisplay
        title={mode === "work" ? "Work" : "Break"}
        time={formatTime(secondsLeft)}
      />

      <View style={styles.controls}>
        <TouchableOpacity style={styles.btn} onPress={handleStartPause}>
          <Text style={styles.btnText}>{isRunning ? "Pause" : "Start"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btn} onPress={handleReset}>
          <Text style={styles.btnText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btn} onPress={handleSkip}>
          <Text style={styles.btnText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.smallInfo}>
        <Text>
          Work: {settings.workMinutes} min · Break: {settings.breakMinutes} min
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  controls: { flexDirection: "row", marginTop: 20 },
  btn: {
    marginHorizontal: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#1f6feb",
  },
  btnText: { color: "#fff", fontWeight: "600" },
  smallInfo: { marginTop: 24 },
});
