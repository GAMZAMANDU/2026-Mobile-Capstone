import { BottomTabNavigationOptions, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import HomeScreen from './index';

const Tab = createBottomTabNavigator();

function TabBarIcon({ name }: { name: string }) {
  return (
    <View style={styles.iconContainer}>
      <Text style={styles.icon}>{name}</Text>
    </View>
  );
}

export default function TabsLayout() {
  const screenOptions: BottomTabNavigationOptions = {
    headerShown: false,
    tabBarStyle: {
      backgroundColor: colors.background,
      borderTopColor: colors.cardLight,
      borderTopWidth: 1,
      paddingBottom: spacing.sm,
      paddingTop: spacing.sm,
    },
    tabBarLabelStyle: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    tabBarActiveTintColor: colors.amber,
    tabBarInactiveTintColor: colors.textSecondary,
  };

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen
        name="index"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="🏠" />,
        }}
      />
      <Tab.Screen
        name="explore"
        component={ExploreScreen}
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <TabBarIcon name="🔍" />,
        }}
      />
      <Tab.Screen
        name="profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabBarIcon name="👤" />,
        }}
      />
    </Tab.Navigator>
  );
}

function ExploreScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.text}>Explore (Coming Soon)</Text>
    </View>
  );
}

function ProfileScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.text}>Profile (Coming Soon)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: colors.textPrimary,
    fontSize: 16,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 32,
    height: 32,
  },
  icon: {
    fontSize: 20,
  },
});
