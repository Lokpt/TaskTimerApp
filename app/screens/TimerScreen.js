import React, { useEffect, useState, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import * as Notifications from "expo-notifications";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { getSettings } from "../utils/storage";

export default function TimerScreen() {
  useKeepAwake(); // giữ màn hình không tắt

  const [isRunning, setIsRunning] = useState(false);
  const [isWork, setIsWork] = useState(true);
  const [seconds, setSeconds] = useState(1500); // 25 phút mặc định
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  const intervalRef = useRef(null);

  // cấu hình thông báo
  Notifications.requestPermissionsAsync();
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  // tải setting từ AsyncStorage
  useEffect(() => {
    getSettings().then((s) => {
      if (s) {
        setWorkMinutes(s.workMinutes);
        setBreakMinutes(s.breakMinutes);
        setSeconds(s.workMinutes * 60);
      }
    });
  }, []);

  // đếm ngược
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            handleSessionEnd();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const handleSessionEnd = async () => {
    // rung nhẹ
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // thông báo
    await Notifications.scheduleNotificationAsync({
      content: {
        title: isWork ? "🎉 Hết giờ làm việc!" : "☕ Hết giờ nghỉ!",
        body: isWork ? "Hãy nghỉ ngơi nào!" : "Bắt đầu làm việc lại nhé!",
      },
      trigger: null,
    });

    // lưu lịch sử
    const history =
      JSON.parse(await AsyncStorage.getItem("sessionHistory")) || [];
    history.unshift({
      date: new Date().toLocaleString(),
      type: isWork ? "Work" : "Break",
      duration: isWork ? workMinutes : breakMinutes,
    });
    await AsyncStorage.setItem("sessionHistory", JSON.stringify(history));

    // chuyển sang phiên tiếp theo
    setIsWork(!isWork);
    setSeconds((isWork ? breakMinutes : workMinutes) * 60);
    setIsRunning(false);
  };

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isWork ? "Work Time" : "Break Time"}</Text>

      <View style={styles.TimerScreen}>
        <Text style={styles.timerText}>
          {minutes}:{secs}
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, isRunning && styles.buttonPause]}
          onPress={() => setIsRunning(!isRunning)}
        >
          <Ionicons
            name={isRunning ? "pause" : "play"}
            size={28}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            setIsRunning(false);
            setSeconds((isWork ? workMinutes : breakMinutes) * 60);
          }}
        >
          <Ionicons name="refresh" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 30,
  },
  TimerScreen: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 8,
    borderColor: "#4A90E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  timerText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 20,
  },
  button: {
    backgroundColor: "#4A90E2",
    padding: 16,
    borderRadius: 50,
  },
  buttonPause: {
    backgroundColor: "#FF6B6B",
  },
});
