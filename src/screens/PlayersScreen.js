import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { colors, spacing, radius, fontSize } from '../components/theme';

const RATINGS = [1, 2, 3, 4, 5];

export default function PlayersScreen({ players, onAdd, onRemove, onToggleCheckIn, onRatingChange, onCheckInAll, onCheckOutAll }) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(3);

  const handleAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (players.find((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert('Duplicate', `${trimmed} is already in the roster.`);
      return;
    }
    onAdd(trimmed, rating);
    setName('');
    setRating(3);
  };

  const confirmRemove = (player) => {
    Alert.alert('Remove Player', `Remove ${player.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onRemove(player.id) },
    ]);
  };

  const checkedIn = players.filter((p) => p.checkedIn).length;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{players.length}</Text>
          <Text style={styles.statLabel}>Roster</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: colors.primary }]}>{checkedIn}</Text>
          <Text style={styles.statLabel}>Checked In</Text>
        </View>
        <TouchableOpacity style={styles.smallBtn} onPress={onCheckInAll}>
          <Text style={styles.smallBtnText}>All In</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.smallBtn, { backgroundColor: colors.cardLight }]} onPress={onCheckOutAll}>
          <Text style={[styles.smallBtnText, { color: colors.textMuted }]}>All Out</Text>
        </TouchableOpacity>
      </View>

      {/* Add player */}
      <View style={styles.addCard}>
        <Text style={styles.sectionTitle}>Add Player</Text>
        <TextInput
          style={styles.input}
          placeholder="Player name"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <View style={styles.ratingRow}>
          <Text style={styles.ratingLabel}>Skill Level:</Text>
          {RATINGS.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.ratingBtn, rating === r && styles.ratingBtnActive]}
              onPress={() => setRating(r)}
            >
              <Text style={[styles.ratingBtnText, rating === r && styles.ratingBtnTextActive]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>+ Add Player</Text>
        </TouchableOpacity>
      </View>

      {/* Roster */}
      <FlatList
        data={players}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No players yet. Add some above!</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.playerCard}>
            <TouchableOpacity style={styles.checkBox} onPress={() => onToggleCheckIn(item.id)}>
              <View style={[styles.checkCircle, item.checkedIn && styles.checkCircleActive]}>
                {item.checkedIn && <Text style={styles.checkMark}>✓</Text>}
              </View>
            </TouchableOpacity>

            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{item.name}</Text>
              <View style={styles.playerMeta}>
                <Text style={styles.playerMetaText}>Skill: {item.rating} • Games: {item.gamesPlayed || 0}</Text>
              </View>
            </View>

            <View style={styles.ratingMini}>
              {RATINGS.map((r) => (
                <TouchableOpacity key={r} onPress={() => onRatingChange(item.id, r)}>
                  <Text style={{ fontSize: 14, color: item.rating >= r ? colors.accent : colors.border }}>
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity onPress={() => confirmRemove(item)} style={styles.removeBtn}>
              <Text style={styles.removeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, gap: spacing.sm },
  statBox: { alignItems: 'center', marginRight: spacing.sm },
  statNum: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  smallBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm },
  smallBtnText: { color: colors.white, fontSize: fontSize.xs, fontWeight: '600' },
  addCard: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.cardLight, color: colors.text, borderRadius: radius.sm,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm, fontSize: fontSize.md, marginBottom: spacing.sm,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.xs },
  ratingLabel: { color: colors.textMuted, fontSize: fontSize.sm, marginRight: spacing.xs },
  ratingBtn: {
    width: 32, height: 32, borderRadius: radius.full, backgroundColor: colors.cardLight,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border,
  },
  ratingBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  ratingBtnText: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '600' },
  ratingBtnTextActive: { color: colors.white },
  addBtn: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingVertical: spacing.sm, alignItems: 'center' },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: fontSize.md },
  emptyText: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl, fontSize: fontSize.md },
  playerCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  checkBox: { marginRight: spacing.sm },
  checkCircle: {
    width: 26, height: 26, borderRadius: radius.full, borderWidth: 2,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
  },
  checkCircleActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkMark: { color: colors.white, fontSize: 14, fontWeight: '700' },
  playerInfo: { flex: 1 },
  playerName: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  playerMeta: { flexDirection: 'row', marginTop: 2 },
  playerMetaText: { color: colors.textMuted, fontSize: fontSize.xs },
  ratingMini: { flexDirection: 'row', marginRight: spacing.sm },
  removeBtn: { padding: spacing.xs },
  removeBtnText: { color: colors.danger, fontSize: fontSize.md, fontWeight: '700' },
});
