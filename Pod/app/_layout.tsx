import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/lib/auth/context';
import { colors } from '@/lib/theme/tokens';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
    },
  },
});

function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
          <Stack.Screen name="pod/create" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pod/join" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pod/[id]/index" />
          <Stack.Screen name="pod/[id]/settings" />
        </Stack>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default RootLayout;
