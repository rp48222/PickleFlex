import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PLAYERS: '@pickleflex_players',
  TOURNAMENT: '@pickleflex_tournament',
  SCHEDULE: '@pickleflex_schedule',
  SETTINGS: '@pickleflex_settings',
};

export async function savePlayers(players) {
  await AsyncStorage.setItem(KEYS.PLAYERS, JSON.stringify(players));
}

export async function loadPlayers() {
  const raw = await AsyncStorage.getItem(KEYS.PLAYERS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTournament(tournament) {
  await AsyncStorage.setItem(KEYS.TOURNAMENT, JSON.stringify(tournament));
}

export async function loadTournament() {
  const raw = await AsyncStorage.getItem(KEYS.TOURNAMENT);
  return raw ? JSON.parse(raw) : null;
}

export async function saveSchedule(schedule) {
  await AsyncStorage.setItem(KEYS.SCHEDULE, JSON.stringify(schedule));
}

export async function loadSchedule() {
  const raw = await AsyncStorage.getItem(KEYS.SCHEDULE);
  return raw ? JSON.parse(raw) : [];
}

export async function saveSettings(settings) {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function loadSettings() {
  const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
  return raw
    ? JSON.parse(raw)
    : {
        numCourts: 4,
        playersPerCourt: 4,
        gameDurationMinutes: 15,
        restBetweenGamesMinutes: 2,
        maxGamesPerPlayer: 6,
        balanceTeams: true,
        avoidRepeatMatchups: true,
      };
}

export async function clearAll() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
