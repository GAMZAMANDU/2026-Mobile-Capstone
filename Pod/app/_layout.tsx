import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '@/lib/auth/context';
import { ActivityIndicator, View } from 'react-native';
import { colors } from '@/lib/theme/tokens';

function RootLayout() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

function AppNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.amber} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {!session ? (
        <Stack.Screen name="auth/login" options={{ animationEnabled: false }} />
      ) : (
        <>
          <Stack.Screen name="(tabs)" options={{ animationEnabled: false }} />
          <Stack.Screen name="pod/create" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pod/join" options={{ presentation: 'modal' }} />
        </>
      )}
    </Stack>
  );
}

export default RootLayout;
