import { useState, useEffect, useCallback } from 'react';
import {
  loadPlayers,
  savePlayers,
  loadSettings,
  saveSettings,
  loadSchedule,
  saveSchedule,
} from '../store/storage';
import { buildSchedule, reschedule } from '../utils/scheduler';

export default function useTournament() {
  const [players, setPlayers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Bootstrap ───────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const [p, s, r] = await Promise.all([loadPlayers(), loadSettings(), loadSchedule()]);
      setPlayers(p);
      setSettings(s);
      setRounds(r);
      setLoading(false);
    })();
  }, []);

  // ── Persist whenever state changes ─────────────────────────────────────
  useEffect(() => { if (!loading) savePlayers(players); }, [players]);
  useEffect(() => { if (!loading && settings) saveSettings(settings); }, [settings]);
  useEffect(() => { if (!loading) saveSchedule(rounds); }, [rounds]);

  // ── Player management ───────────────────────────────────────────────────
  const addPlayer = useCallback((name, rating = 3) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setPlayers((prev) => [...prev, { id, name, rating, checkedIn: false, gamesPlayed: 0 }]);
  }, []);

  const removePlayer = useCallback((id) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toggleCheckIn = useCallback((id) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, checkedIn: !p.checkedIn } : p)),
    );
  }, []);

  const updatePlayerRating = useCallback((id, rating) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, rating } : p)));
  }, []);

  const checkInAll = useCallback(() => {
    setPlayers((prev) => prev.map((p) => ({ ...p, checkedIn: true })));
  }, []);

  const checkOutAll = useCallback(() => {
    setPlayers((prev) => prev.map((p) => ({ ...p, checkedIn: false })));
  }, []);

  // ── Settings ────────────────────────────────────────────────────────────
  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // ── Schedule generation ─────────────────────────────────────────────────
  const generateSchedule = useCallback(() => {
    if (!settings) return;
    const newRounds = buildSchedule(players, settings, []);
    setRounds(newRounds);
  }, [players, settings]);

  const regenerateSchedule = useCallback(() => {
    if (!settings) return;
    const completed = rounds.filter((r) => r.status === 'completed');
    const newRounds = reschedule(players, settings, completed);
    setRounds(newRounds);
  }, [players, settings, rounds]);

  // ── Round & game status ─────────────────────────────────────────────────
  const startRound = useCallback((roundNumber) => {
    setRounds((prev) =>
      prev.map((r) =>
        r.roundNumber === roundNumber ? { ...r, status: 'in_progress' } : r,
      ),
    );
  }, []);

  const completeRound = useCallback((roundNumber) => {
    setRounds((prev) =>
      prev.map((r) =>
        r.roundNumber === roundNumber ? { ...r, status: 'completed' } : r,
      ),
    );
    // Increment gamesPlayed for players in that round
    const round = rounds.find((r) => r.roundNumber === roundNumber);
    if (!round) return;
    const playedIds = new Set();
    round.games.forEach((g) => {
      [...g.team1, ...g.team2].forEach((id) => playedIds.add(id));
    });
    setPlayers((prev) =>
      prev.map((p) =>
        playedIds.has(p.id) ? { ...p, gamesPlayed: (p.gamesPlayed || 0) + 1 } : p,
      ),
    );
  }, [rounds]);

  const updateScore = useCallback((roundNumber, courtNumber, score) => {
    setRounds((prev) =>
      prev.map((r) => {
        if (r.roundNumber !== roundNumber) return r;
        return {
          ...r,
          games: r.games.map((g) =>
            g.courtNumber === courtNumber ? { ...g, score, status: 'completed' } : g,
          ),
        };
      }),
    );
  }, []);

  const resetTournament = useCallback(async () => {
    setRounds([]);
    setPlayers((prev) => prev.map((p) => ({ ...p, gamesPlayed: 0, checkedIn: false })));
  }, []);

  // ── Derived stats ───────────────────────────────────────────────────────
  const checkedInCount = players.filter((p) => p.checkedIn).length;
  const completedRounds = rounds.filter((r) => r.status === 'completed').length;

  return {
    loading,
    players,
    settings,
    rounds,
    checkedInCount,
    completedRounds,
    addPlayer,
    removePlayer,
    toggleCheckIn,
    updatePlayerRating,
    checkInAll,
    checkOutAll,
    updateSettings,
    generateSchedule,
    regenerateSchedule,
    startRound,
    completeRound,
    updateScore,
    resetTournament,
  };
}
