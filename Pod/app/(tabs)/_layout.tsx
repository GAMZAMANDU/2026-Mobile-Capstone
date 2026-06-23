import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/lib/theme/tokens';

function TabBarIcon({ name }: { name: string }) {
  return (
    <View style={styles.iconContainer}>
      <Text style={styles.icon}>{name}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.cardLight,
          borderTopWidth: 1,
          paddingBottom: spacing.sm,
          paddingTop: spacing.sm,
        },
        tabBarLabelStyle: { fontSize: 12 },
        tabBarActiveTintColor: colors.amber,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: () => <TabBarIcon name="🏠" /> }}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Explore', tabBarIcon: () => <TabBarIcon name="🔍" /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: () => <TabBarIcon name="👤" /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: { justifyContent: 'center', alignItems: 'center', width: 32, height: 32 },
  icon: { fontSize: 20 },
});
