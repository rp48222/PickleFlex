import React, { useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import useTournament from './src/hooks/useTournament';
import HomeScreen from './src/screens/HomeScreen';
import PlayersScreen from './src/screens/PlayersScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { colors } from './src/components/theme';

const Tab = createBottomTabNavigator();

const TAB_ICONS = { Home: '🏠', Players: '👥', Schedule: '📋', Settings: '⚙️' };

function TabIcon({ name, focused }) {
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{TAB_ICONS[name]}</Text>
  );
}

export default function App() {
  const nav = useRef(null);
  const tournament = useTournament();

  if (tournament.loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={{ color: colors.textMuted, marginTop: 12 }}>Loading PickleFlex…</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <NavigationContainer ref={nav}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: colors.bg, borderBottomColor: colors.border },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '800', color: colors.text },
            tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
          })}
        >
          <Tab.Screen name="Home" options={{ title: 'PickleFlex' }}>
            {() => (
              <HomeScreen
                players={tournament.players}
                rounds={tournament.rounds}
                settings={tournament.settings}
                checkedInCount={tournament.checkedInCount}
                onNavigate={(screen) => nav.current?.navigate(screen)}
              />
            )}
          </Tab.Screen>

          <Tab.Screen name="Players" options={{ title: 'Players' }}>
            {() => (
              <PlayersScreen
                players={tournament.players}
                onAdd={tournament.addPlayer}
                onRemove={tournament.removePlayer}
                onToggleCheckIn={tournament.toggleCheckIn}
                onRatingChange={tournament.updatePlayerRating}
                onCheckInAll={tournament.checkInAll}
                onCheckOutAll={tournament.checkOutAll}
              />
            )}
          </Tab.Screen>

          <Tab.Screen name="Schedule" options={{ title: 'Schedule' }}>
            {() => (
              <ScheduleScreen
                rounds={tournament.rounds}
                players={tournament.players}
                settings={tournament.settings}
                checkedInCount={tournament.checkedInCount}
                onGenerate={tournament.generateSchedule}
                onRegenerate={tournament.regenerateSchedule}
                onStart={tournament.startRound}
                onComplete={tournament.completeRound}
                onScoreUpdate={tournament.updateScore}
              />
            )}
          </Tab.Screen>

          <Tab.Screen name="Settings" options={{ title: 'Settings' }}>
            {() => (
              <SettingsScreen
                settings={tournament.settings}
                onUpdate={tournament.updateSettings}
                onReset={tournament.resetTournament}
              />
            )}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
