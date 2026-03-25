/**
 * PickleFlex Flex Tournament Scheduler
 *
 * A "flex" tournament means players rotate freely — anyone can play anyone.
 * Goals:
 *  1. Every checked-in player gets roughly equal games.
 *  2. Teams are balanced by skill rating when enabled.
 *  3. Repeated opponent/partner matchups are minimized.
 *  4. Players get proper rest between games.
 *  5. Schedule can be regenerated (rescheduled) at any time mid-session.
 */

/**
 * Build a full round-robin style flex schedule.
 *
 * @param {Array}  players   - checked-in players: [{ id, name, rating, gamesPlayed, sittingOut }]
 * @param {Object} settings  - tournament parameters
 * @param {Array}  history   - previous rounds already played (used for reschedule avoidance)
 * @returns {Array} rounds   - [{ roundNumber, startTime, games: [{ courtNumber, team1, team2 }] }]
 */
export function buildSchedule(players, settings, history = []) {
  const {
    numCourts,
    playersPerCourt,
    gameDurationMinutes,
    restBetweenGamesMinutes,
    maxGamesPerPlayer,
    balanceTeams,
    avoidRepeatMatchups,
  } = settings;

  const activePlayers = players.filter((p) => p.checkedIn);
  if (activePlayers.length < playersPerCourt) {
    return [];
  }

  // Build matchup frequency map from history
  const matchupCount = buildMatchupMap(history);

  // Track games per player across scheduled (not-yet-played) rounds
  const scheduledGames = {};
  activePlayers.forEach((p) => {
    scheduledGames[p.id] = p.gamesPlayed || 0;
  });

  const rounds = [];
  let roundNumber = (history.length || 0) + 1;
  const totalRoundsNeeded = estimateRoundsNeeded(activePlayers.length, numCourts, playersPerCourt, maxGamesPerPlayer);

  for (let r = 0; r < totalRoundsNeeded; r++) {
    const round = buildRound(
      activePlayers,
      scheduledGames,
      matchupCount,
      numCourts,
      playersPerCourt,
      balanceTeams,
      avoidRepeatMatchups,
      roundNumber,
      gameDurationMinutes,
      restBetweenGamesMinutes,
    );

    if (!round || round.games.length === 0) break;

    // Update game counts and matchup map for next round
    round.games.forEach((game) => {
      const allPlayers = [...game.team1, ...game.team2];
      allPlayers.forEach((pid) => {
        scheduledGames[pid] = (scheduledGames[pid] || 0) + 1;
      });
      recordMatchups(matchupCount, game.team1, game.team2);
    });

    rounds.push(round);
    roundNumber++;
  }

  return rounds;
}

/**
 * Reschedule remaining rounds — keep completed rounds, rebuild everything else.
 */
export function reschedule(players, settings, completedRounds) {
  return buildSchedule(players, settings, completedRounds);
}

// ─── Internal helpers ──────────────────────────────────────────────────────

function estimateRoundsNeeded(playerCount, numCourts, playersPerCourt, maxGamesPerPlayer) {
  const playersPerRound = numCourts * playersPerCourt;
  const gamesPerRound = numCourts;
  // Rough upper bound: enough rounds so every player hits maxGamesPerPlayer
  const rounds = Math.ceil((playerCount * maxGamesPerPlayer) / playersPerRound);
  return Math.max(rounds, 4);
}

function buildRound(
  players,
  scheduledGames,
  matchupCount,
  numCourts,
  playersPerCourt,
  balanceTeams,
  avoidRepeatMatchups,
  roundNumber,
  gameDurationMinutes,
  restBetweenGamesMinutes,
) {
  // Sort players by fewest scheduled games (prioritise those sitting out)
  const sorted = [...players].sort((a, b) => {
    const ga = scheduledGames[a.id] || 0;
    const gb = scheduledGames[b.id] || 0;
    return ga - gb;
  });

  const courtsToFill = Math.min(numCourts, Math.floor(sorted.length / playersPerCourt));
  const totalPlayersNeeded = courtsToFill * playersPerCourt;
  const pool = sorted.slice(0, totalPlayersNeeded);

  if (pool.length < playersPerCourt) return null;

  // Assign players to courts
  const games = [];
  const assigned = new Set();

  for (let court = 1; court <= courtsToFill; court++) {
    const courtPlayers = pickPlayersForCourt(
      pool,
      assigned,
      playersPerCourt,
      matchupCount,
      avoidRepeatMatchups,
    );

    if (courtPlayers.length < playersPerCourt) break;

    courtPlayers.forEach((p) => assigned.add(p.id));

    const { team1, team2 } = splitIntoTeams(courtPlayers, balanceTeams);

    games.push({
      courtNumber: court,
      team1: team1.map((p) => p.id),
      team2: team2.map((p) => p.id),
      team1Names: team1.map((p) => p.name),
      team2Names: team2.map((p) => p.name),
      status: 'scheduled', // scheduled | playing | completed
      score: null,
    });
  }

  // Who sits out this round
  const sittingOut = players
    .filter((p) => !assigned.has(p.id))
    .map((p) => ({ id: p.id, name: p.name }));

  const slotMinutes = gameDurationMinutes + restBetweenGamesMinutes;

  return {
    roundNumber,
    slotMinutes,
    games,
    sittingOut,
    status: 'scheduled', // scheduled | in_progress | completed
  };
}

function pickPlayersForCourt(pool, assigned, count, matchupCount, avoidRepeat) {
  const available = pool.filter((p) => !assigned.has(p.id));
  if (available.length < count) return [];

  if (!avoidRepeat) return available.slice(0, count);

  // Greedy: pick first player with fewest prior matchups against already-chosen
  const chosen = [available[0]];
  const remaining = available.slice(1);

  while (chosen.length < count && remaining.length > 0) {
    // Score each remaining player by total matchup count with chosen group
    let bestIdx = 0;
    let bestScore = Infinity;

    for (let i = 0; i < remaining.length; i++) {
      let score = 0;
      for (const c of chosen) {
        const key = matchupKey(c.id, remaining[i].id);
        score += matchupCount[key] || 0;
      }
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    chosen.push(remaining.splice(bestIdx, 1)[0]);
  }

  return chosen;
}

function splitIntoTeams(players, balanceTeams) {
  if (players.length === 2) {
    return { team1: [players[0]], team2: [players[1]] };
  }

  if (!balanceTeams) {
    const mid = Math.floor(players.length / 2);
    return { team1: players.slice(0, mid), team2: players.slice(mid) };
  }

  // Balance by rating: sort descending, snake-draft into two teams
  const sorted = [...players].sort((a, b) => (b.rating || 3) - (a.rating || 3));
  const team1 = [];
  const team2 = [];

  sorted.forEach((p, i) => {
    // Snake: 0->t1, 1->t2, 2->t2, 3->t1, 4->t1 ...
    const slot = i % 4;
    if (slot === 0 || slot === 3) team1.push(p);
    else team2.push(p);
  });

  return { team1, team2 };
}

function buildMatchupMap(history) {
  const map = {};
  history.forEach((round) => {
    round.games.forEach((game) => {
      recordMatchups(map, game.team1, game.team2);
    });
  });
  return map;
}

function recordMatchups(map, team1, team2) {
  const all = [...team1, ...team2];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const key = matchupKey(all[i], all[j]);
      map[key] = (map[key] || 0) + 1;
    }
  }
}

function matchupKey(a, b) {
  return [a, b].sort().join('|');
}
