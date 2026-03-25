import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ScrollView,
} from 'react-native';
import { colors, spacing, radius, fontSize } from '../components/theme';

const STATUS_COLOR = {
  scheduled: colors.textMuted,
  in_progress: colors.accent,
  completed: colors.primary,
};

const STATUS_LABEL = {
  scheduled: 'Upcoming',
  in_progress: 'Live',
  completed: 'Done',
};

function GameCard({ game, roundStatus, onScoreUpdate }) {
  const isActive = roundStatus === 'in_progress';
  const isDone = game.status === 'completed';

  const handleScore = () => {
    if (!isActive) return;
    Alert.prompt(
      'Enter Score',
      `${game.team1Names.join(' & ')} vs ${game.team2Names.join(' & ')}\nFormat: "11-7"`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: (text) => {
            if (text && text.trim()) onScoreUpdate(text.trim());
          },
        },
      ],
      'plain-text',
      game.score || '',
    );
  };

  return (
    <View style={[styles.gameCard, isDone && styles.gameCardDone]}>
      <View style={styles.courtBadge}>
        <Text style={styles.courtBadgeText}>Court {game.courtNumber}</Text>
      </View>

      <View style={styles.matchup}>
        <View style={styles.teamCol}>
          {game.team1Names.map((n, i) => (
            <Text key={i} style={styles.playerName}>{n}</Text>
          ))}
        </View>
        <View style={styles.vsCol}>
          {game.score ? (
            <Text style={styles.score}>{game.score}</Text>
          ) : (
            <Text style={styles.vs}>vs</Text>
          )}
        </View>
        <View style={[styles.teamCol, { alignItems: 'flex-end' }]}>
          {game.team2Names.map((n, i) => (
            <Text key={i} style={styles.playerName}>{n}</Text>
          ))}
        </View>
      </View>

      {isActive && (
        <TouchableOpacity style={styles.scoreBtn} onPress={handleScore}>
          <Text style={styles.scoreBtnText}>{game.score ? 'Edit Score' : 'Enter Score'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function RoundCard({ round, onStart, onComplete }) {
  const [expanded, setExpanded] = useState(round.status !== 'completed');

  return (
    <View style={styles.roundCard}>
      <TouchableOpacity style={styles.roundHeader} onPress={() => setExpanded(!expanded)}>
        <View>
          <Text style={styles.roundTitle}>Round {round.roundNumber}</Text>
          {round.sittingOut?.length > 0 && (
            <Text style={styles.sittingOut}>
              Sitting out: {round.sittingOut.map((p) => p.name).join(', ')}
            </Text>
          )}
        </View>
        <View style={styles.roundRight}>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[round.status] + '33' }]}>
            <Text style={[styles.statusText, { color: STATUS_COLOR[round.status] }]}>
              {STATUS_LABEL[round.status]}
            </Text>
          </View>
          <Text style={styles.chevron}>{expanded ? '▲' : '▼'}</Text>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.roundBody}>
          {round.games.map((game) => (
            <GameCard
              key={game.courtNumber}
              game={game}
              roundStatus={round.status}
              onScoreUpdate={(score) => {}} // wired at parent level
            />
          ))}

          <View style={styles.roundActions}>
            {round.status === 'scheduled' && (
              <TouchableOpacity style={styles.actionBtn} onPress={() => onStart(round.roundNumber)}>
                <Text style={styles.actionBtnText}>▶ Start Round</Text>
              </TouchableOpacity>
            )}
            {round.status === 'in_progress' && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                onPress={() => onComplete(round.roundNumber)}
              >
                <Text style={styles.actionBtnText}>✓ Complete Round</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

export default function ScheduleScreen({
  rounds, players, settings, checkedInCount,
  onGenerate, onRegenerate, onStart, onComplete, onScoreUpdate,
}) {
  const hasSchedule = rounds.length > 0;
  const completedCount = rounds.filter((r) => r.status === 'completed').length;
  const activeRound = rounds.find((r) => r.status === 'in_progress');

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.topBarTitle}>
            {hasSchedule ? `${completedCount}/${rounds.length} rounds` : 'No schedule yet'}
          </Text>
          <Text style={styles.topBarSub}>{checkedInCount} players checked in</Text>
        </View>
        <View style={styles.topBarBtns}>
          {!hasSchedule ? (
            <TouchableOpacity
              style={[styles.btn, checkedInCount < settings?.playersPerCourt && styles.btnDisabled]}
              onPress={onGenerate}
              disabled={checkedInCount < (settings?.playersPerCourt || 4)}
            >
              <Text style={styles.btnText}>Generate</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity style={[styles.btn, { backgroundColor: colors.accent }]} onPress={onRegenerate}>
                <Text style={styles.btnText}>Resched.</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {!hasSchedule ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🏓</Text>
          <Text style={styles.emptyTitle}>Ready to generate a schedule</Text>
          <Text style={styles.emptyDesc}>
            Check in at least {settings?.playersPerCourt || 4} players, then tap Generate.
          </Text>
        </View>
      ) : (
        <FlatList
          data={rounds}
          keyExtractor={(r) => String(r.roundNumber)}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item }) => (
            <RoundCard
              round={item}
              onStart={onStart}
              onComplete={onComplete}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.md,
  },
  topBarTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  topBarSub: { color: colors.textMuted, fontSize: fontSize.sm },
  topBarBtns: { flexDirection: 'row', gap: spacing.sm },
  btn: {
    backgroundColor: colors.primary, borderRadius: radius.sm,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  btnDisabled: { backgroundColor: colors.border },
  btnText: { color: colors.white, fontWeight: '700', fontSize: fontSize.sm },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  emptyIcon: { fontSize: 56, marginBottom: spacing.md },
  emptyTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', marginBottom: spacing.sm },
  emptyDesc: { color: colors.textMuted, fontSize: fontSize.md, textAlign: 'center', paddingHorizontal: spacing.xl },
  roundCard: {
    backgroundColor: colors.card, borderRadius: radius.md, marginBottom: spacing.sm, overflow: 'hidden',
  },
  roundHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: spacing.md,
  },
  roundTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  sittingOut: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2 },
  roundRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusBadge: { borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  statusText: { fontSize: fontSize.xs, fontWeight: '700' },
  chevron: { color: colors.textMuted, fontSize: 12 },
  roundBody: { borderTopWidth: 1, borderTopColor: colors.border, padding: spacing.md, gap: spacing.sm },
  gameCard: {
    backgroundColor: colors.cardLight, borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.sm,
  },
  gameCardDone: { opacity: 0.65 },
  courtBadge: { marginBottom: spacing.xs },
  courtBadgeText: { color: colors.primary, fontSize: fontSize.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  matchup: { flexDirection: 'row', alignItems: 'center' },
  teamCol: { flex: 1 },
  vsCol: { paddingHorizontal: spacing.sm, alignItems: 'center' },
  vs: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '700' },
  score: { color: colors.accent, fontSize: fontSize.md, fontWeight: '800' },
  playerName: { color: colors.text, fontSize: fontSize.sm, fontWeight: '500' },
  scoreBtn: {
    marginTop: spacing.sm, backgroundColor: colors.accent + '22', borderRadius: radius.sm,
    paddingVertical: 6, alignItems: 'center', borderWidth: 1, borderColor: colors.accent + '55',
  },
  scoreBtnText: { color: colors.accent, fontSize: fontSize.xs, fontWeight: '700' },
  roundActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.xs },
  actionBtn: {
    backgroundColor: colors.accent, borderRadius: radius.sm,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  actionBtnText: { color: colors.white, fontWeight: '700', fontSize: fontSize.sm },
});
