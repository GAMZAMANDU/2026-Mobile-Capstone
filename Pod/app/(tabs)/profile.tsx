import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useMyPods } from '@/lib/hooks/usePods';
import { useGrassData } from '@/lib/hooks/useGrassData';
import { useStreaks } from '@/lib/hooks/useStreaks';
import GrassGrid from '@/components/GrassGrid';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { pods } = useMyPods();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.user_metadata?.username || user?.email || '?')[0]?.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.username}>
          {user?.user_metadata?.username || '사용자'}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>나의 팟별 잔디</Text>
        {pods.length === 0 ? (
          <Text style={styles.emptyText}>참여한 팟이 없습니다</Text>
        ) : (
          pods.map((pod) => (
            <PodGrassCard key={pod.id} podId={pod.id} userId={user?.id ?? ''} podName={pod.name} emoji={pod.emoji} />
          ))
        )}
      </View>

      <TouchableOpacity style={styles.signOutBtn} onPress={signOut}>
        <Text style={styles.signOutText}>로그아웃</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function PodGrassCard({ podId, userId, podName, emoji }: { podId: string; userId: string; podName: string; emoji: string }) {
  const router = useRouter();
  const { grassData, isLoading } = useGrassData(podId, userId);
  const { streak } = useStreaks(podId, userId);

  return (
    <TouchableOpacity style={styles.podCard} onPress={() => router.push(`/pod/${podId}`)}>
      <View style={styles.podCardHeader}>
        <Text style={styles.podCardName}>{emoji} {podName}</Text>
        <Text style={styles.podCardStreak}>{streak}일 연속</Text>
      </View>
      {isLoading ? (
        <ActivityIndicator color={colors.amber} size="small" />
      ) : (
        <GrassGrid data={grassData} cellSize={8} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { alignItems: 'center', marginBottom: spacing.xxl },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.amber,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { color: colors.background, fontSize: 28, fontWeight: '700' },
  username: {
    fontSize: 22,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
    marginBottom: spacing.lg,
  },
  emptyText: { color: colors.textTertiary, fontSize: 14 },
  podCard: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  podCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  podCardName: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  podCardStreak: { color: colors.amber, fontSize: 13 },
  signOutBtn: {
    borderWidth: 1,
    borderColor: colors.textTertiary,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  signOutText: { color: colors.textSecondary, fontSize: 15, fontWeight: '500' },
});
