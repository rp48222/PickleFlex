import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity, Alert,
} from 'react-native';
import { colors, spacing, radius, fontSize } from '../components/theme';

function StepControl({ label, description, value, min, max, step = 1, onChange }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description ? <Text style={styles.settingDesc}>{description}</Text> : null}
      </View>
      <View style={styles.stepRow}>
        <TouchableOpacity
          style={[styles.stepBtn, value <= min && styles.stepBtnDisabled]}
          onPress={() => value > min && onChange(Math.max(min, value - step))}
        >
          <Text style={styles.stepBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.stepValue}>{value}</Text>
        <TouchableOpacity
          style={[styles.stepBtn, value >= max && styles.stepBtnDisabled]}
          onPress={() => value < max && onChange(Math.min(max, value + step))}
        >
          <Text style={styles.stepBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ToggleRow({ label, description, value, onChange }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description ? <Text style={styles.settingDesc}>{description}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );
}

export default function SettingsScreen({ settings, onUpdate, onReset }) {
  if (!settings) return null;

  const confirmReset = () => {
    Alert.alert('Reset Tournament', 'Clear all scores, games played, and the current schedule? Players are kept.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: onReset },
    ]);
  };

  const playersPerRound = settings.numCourts * settings.playersPerCourt;
  const slotMins = settings.gameDurationMinutes + settings.restBetweenGamesMinutes;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Summary banner */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Tournament Setup Preview</Text>
        <Text style={styles.summaryText}>
          {settings.numCourts} courts × {settings.playersPerCourt} players = {playersPerRound} playing per round
        </Text>
        <Text style={styles.summaryText}>
          Slot time: {settings.gameDurationMinutes}min game + {settings.restBetweenGamesMinutes}min rest = {slotMins} min/round
        </Text>
        <Text style={styles.summaryText}>
          Max {settings.maxGamesPerPlayer} games per player scheduled
        </Text>
      </View>

      {/* Court settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Court & Player Setup</Text>
        <StepControl
          label="Number of Courts"
          description="How many courts are available"
          value={settings.numCourts}
          min={1}
          max={20}
          onChange={(v) => onUpdate({ numCourts: v })}
        />
        <StepControl
          label="Players Per Court"
          description="Singles (2), Doubles (4)"
          value={settings.playersPerCourt}
          min={2}
          max={6}
          step={2}
          onChange={(v) => onUpdate({ playersPerCourt: v })}
        />
      </View>

      {/* Timing */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Timing</Text>
        <StepControl
          label="Game Duration"
          description="Minutes per game"
          value={settings.gameDurationMinutes}
          min={5}
          max={60}
          step={5}
          onChange={(v) => onUpdate({ gameDurationMinutes: v })}
        />
        <StepControl
          label="Rest Between Games"
          description="Minutes between rounds (court changeover)"
          value={settings.restBetweenGamesMinutes}
          min={0}
          max={15}
          step={1}
          onChange={(v) => onUpdate({ restBetweenGamesMinutes: v })}
        />
        <StepControl
          label="Max Games Per Player"
          description="Stop scheduling once a player hits this limit"
          value={settings.maxGamesPerPlayer}
          min={1}
          max={20}
          step={1}
          onChange={(v) => onUpdate({ maxGamesPerPlayer: v })}
        />
      </View>

      {/* Algorithm */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Scheduling Algorithm</Text>
        <ToggleRow
          label="Balance Teams by Skill"
          description="Snake-draft players by rating into opposing teams"
          value={settings.balanceTeams}
          onChange={(v) => onUpdate({ balanceTeams: v })}
        />
        <ToggleRow
          label="Avoid Repeat Matchups"
          description="Minimise playing with/against same people twice"
          value={settings.avoidRepeatMatchups}
          onChange={(v) => onUpdate({ avoidRepeatMatchups: v })}
        />
      </View>

      {/* Danger zone */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tournament</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={confirmReset}>
          <Text style={styles.resetBtnText}>Reset Tournament</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  summaryCard: {
    backgroundColor: colors.primaryDark, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.lg,
  },
  summaryTitle: { color: colors.white, fontWeight: '700', fontSize: fontSize.md, marginBottom: spacing.xs },
  summaryText: { color: colors.white, fontSize: fontSize.sm, opacity: 0.9, marginTop: 2 },
  section: {
    backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.md,
  },
  sectionTitle: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '700', marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  settingInfo: { flex: 1, marginRight: spacing.md },
  settingLabel: { color: colors.text, fontSize: fontSize.md, fontWeight: '500' },
  settingDesc: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: {
    width: 32, height: 32, borderRadius: radius.sm, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  stepBtnDisabled: { backgroundColor: colors.border },
  stepBtnText: { color: colors.white, fontSize: fontSize.lg, fontWeight: '700', lineHeight: 22 },
  stepValue: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', minWidth: 32, textAlign: 'center' },
  resetBtn: { backgroundColor: colors.danger, borderRadius: radius.sm, paddingVertical: spacing.sm, alignItems: 'center' },
  resetBtnText: { color: colors.white, fontWeight: '700', fontSize: fontSize.md },
});
