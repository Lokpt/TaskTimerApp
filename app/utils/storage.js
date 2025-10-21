import AsyncStorage from "@react-native-async-storage/async-storage";

const SESSIONS_KEY = "POMODORO_SESSIONS_V1";
const SETTINGS_KEY = "POMODORO_SETTINGS_V1";

export async function saveSession(mode) {
  try {
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.push({ mode, time: new Date().toISOString() });
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("saveSession", e);
  }
}

export async function getSessions() {
  try {
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("getSessions", e);
    return [];
  }
}

export async function clearSessions() {
  try {
    await AsyncStorage.removeItem(SESSIONS_KEY);
  } catch (e) {
    console.error("clearSessions", e);
  }
}

// Settings (workMinutes, breakMinutes)
export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error("saveSettings", e);
  }
}

export async function getSettings() {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return { workMinutes: 25, breakMinutes: 5 };
    return JSON.parse(raw);
  } catch (e) {
    console.error("getSettings", e);
    return { workMinutes: 25, breakMinutes: 5 };
  }
}
