import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { colors, spacing, radius, fontSize } from '../components/theme';

function StatCard({ label, value, color = colors.primary }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen({ players, rounds, settings, checkedInCount, onNavigate }) {
  const completedRounds = rounds.filter((r) => r.status === 'completed').length;
  const activeRound = rounds.find((r) => r.status === 'in_progress');
  const nextRound = rounds.find((r) => r.status === 'scheduled');
  const totalGames = rounds.reduce((sum, r) => sum + r.games.length, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Logo */}
      <View style={styles.hero}>
        <Text style={styles.heroLogo}>🏓</Text>
        <Text style={styles.heroTitle}>PickleFlex</Text>
        <Text style={styles.heroSub}>Flex Tournament Manager</Text>
      </View>

      {/* Quick stats */}
      <View style={styles.statsRow}>
        <StatCard label="Players" value={players.length} />
        <StatCard label="Checked In" value={checkedInCount} color={colors.accent} />
        <StatCard label="Rounds Done" value={completedRounds} color={colors.secondary} />
      </View>

      {/* Active round banner */}
      {activeRound && (
        <TouchableOpacity style={styles.activeBanner} onPress={() => onNavigate('Schedule')}>
          <View>
            <Text style={styles.activeBannerLabel}>ROUND IN PROGRESS</Text>
            <Text style={styles.activeBannerTitle}>Round {activeRound.roundNumber}</Text>
            <Text style={styles.activeBannerSub}>
              {activeRound.games.length} games on {settings?.numCourts} courts
            </Text>
          </View>
          <Text style={styles.activeBannerArrow}>→</Text>
        </TouchableOpacity>
      )}

      {/* Quick action buttons */}
      <View style={styles.actionsGrid}>
        <TouchableOpacity style={styles.actionCard} onPress={() => onNavigate('Players')}>
          <Text style={styles.actionIcon}>👥</Text>
          <Text style={styles.actionTitle}>Players</Text>
          <Text style={styles.actionDesc}>{players.length} in roster</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => onNavigate('Schedule')}>
          <Text style={styles.actionIcon}>📋</Text>
          <Text style={styles.actionTitle}>Schedule</Text>
          <Text style={styles.actionDesc}>
            {rounds.length > 0 ? `${rounds.length} rounds` : 'Not generated'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => onNavigate('Settings')}>
          <Text style={styles.actionIcon}>⚙️</Text>
          <Text style={styles.actionTitle}>Settings</Text>
          <Text style={styles.actionDesc}>
            {settings ? `${settings.numCourts} courts` : '—'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tournament info */}
      {settings && (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Current Setup</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Courts</Text>
            <Text style={styles.infoVal}>{settings.numCourts}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Format</Text>
            <Text style={styles.infoVal}>{settings.playersPerCourt === 4 ? 'Doubles' : settings.playersPerCourt === 2 ? 'Singles' : `${settings.playersPerCourt}v${settings.playersPerCourt / 2}`}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Game Duration</Text>
            <Text style={styles.infoVal}>{settings.gameDurationMinutes} min</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Max Games / Player</Text>
            <Text style={styles.infoVal}>{settings.maxGamesPerPlayer}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Team Balancing</Text>
            <Text style={styles.infoVal}>{settings.balanceTeams ? 'On' : 'Off'}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoKey}>Avoid Repeats</Text>
            <Text style={styles.infoVal}>{settings.avoidRepeatMatchups ? 'On' : 'Off'}</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  hero: { alignItems: 'center', paddingVertical: spacing.xl },
  heroLogo: { fontSize: 52 },
  heroTitle: { color: colors.primary, fontSize: fontSize.xxl, fontWeight: '800', marginTop: spacing.sm },
  heroSub: { color: colors.textMuted, fontSize: fontSize.md, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  statCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center',
  },
  statValue: { fontSize: fontSize.xxl, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2 },
  activeBanner: {
    backgroundColor: colors.accent, borderRadius: radius.md, padding: spacing.md,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.md,
  },
  activeBannerLabel: { color: colors.white, fontSize: fontSize.xs, fontWeight: '700', opacity: 0.8 },
  activeBannerTitle: { color: colors.white, fontSize: fontSize.lg, fontWeight: '800' },
  activeBannerSub: { color: colors.white, fontSize: fontSize.sm, opacity: 0.85 },
  activeBannerArrow: { color: colors.white, fontSize: fontSize.xl, fontWeight: '700' },
  actionsGrid: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  actionCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center',
  },
  actionIcon: { fontSize: 28, marginBottom: spacing.xs },
  actionTitle: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700' },
  actionDesc: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2, textAlign: 'center' },
  infoCard: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md },
  infoTitle: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '700', marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  infoKey: { color: colors.textDim, fontSize: fontSize.sm },
  infoVal: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
});
