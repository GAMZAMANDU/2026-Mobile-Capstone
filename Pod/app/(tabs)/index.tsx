import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useMyPods } from '@/lib/hooks/usePods';
import { useTodayCheckin } from '@/lib/hooks/useCheckin';
import { useStreaks } from '@/lib/hooks/useStreaks';
import GrassGrid from '@/components/GrassGrid';
import { useGrassData } from '@/lib/hooks/useGrassData';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { pods, isLoading } = useMyPods();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {user?.user_metadata?.username || '환영합니다'}
        </Text>
        <Text style={styles.subtitle}>오늘의 목표를 완료했나요?</Text>
      </View>

      <View style={styles.podsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>나의 팟</Text>
          <TouchableOpacity onPress={() => router.push('/pod/create')} style={styles.createButton}>
            <Text style={styles.createButtonText}>+ 추가</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.lg }} />
        ) : pods.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🌱</Text>
            <Text style={styles.emptyText}>아직 참여한 팟이 없습니다</Text>
            <TouchableOpacity onPress={() => router.push('/pod/create')} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>팟 만들기</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/pod/join')} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>팟 참여</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: spacing.md }}>
            {pods.map((pod) => (
              <PodHomeCard key={pod.id} pod={pod} userId={user?.id ?? ''} />
            ))}
            <TouchableOpacity onPress={() => router.push('/pod/join')} style={styles.joinMoreButton}>
              <Text style={styles.joinMoreText}>+ 다른 팟 참여하기</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function PodHomeCard({ pod, userId }: { pod: any; userId: string }) {
  const router = useRouter();
  const { hasCheckedInToday } = useTodayCheckin(pod.id);
  const { streak } = useStreaks(pod.id, userId);
  const { grassData, isLoading } = useGrassData(pod.id, userId);

  return (
    <TouchableOpacity style={styles.podCard} onPress={() => router.push(`/pod/${pod.id}`)}>
      <View style={styles.podCardTop}>
        <View style={styles.podCardInfo}>
          <Text style={styles.podCardName}>{pod.emoji} {pod.name}</Text>
          <Text style={styles.podCardStreak}>{streak}일 연속</Text>
        </View>
        <View style={[styles.statusDot, hasCheckedInToday && styles.statusDotDone]} />
      </View>
      {!isLoading && (
        <View style={styles.podCardGrass}>
          <GrassGrid data={grassData.slice(-70)} cellSize={6} gap={1.5} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.xxl },
  greeting: {
    fontSize: 32, color: colors.textPrimary, fontFamily: 'Instrument Serif',
    fontWeight: '300', marginBottom: spacing.sm,
  },
  subtitle: { fontSize: 16, color: colors.textSecondary },
  podsSection: { marginBottom: spacing.xxl },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18, color: colors.textPrimary, fontFamily: 'Instrument Serif', fontWeight: '400',
  },
  createButton: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    backgroundColor: colors.cardLight, borderRadius: radius.pill,
  },
  createButtonText: { color: colors.amber, fontSize: 14, fontWeight: '600' },
  emptyState: {
    backgroundColor: colors.cardLight, borderRadius: radius.lg,
    paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg, alignItems: 'center',
  },
  emptyIcon: { fontSize: 48, marginBottom: spacing.lg },
  emptyText: { color: colors.textSecondary, fontSize: 16, marginBottom: spacing.xl, textAlign: 'center' },
  primaryButton: {
    width: '100%', backgroundColor: colors.amber, borderRadius: radius.pill,
    paddingVertical: spacing.md, alignItems: 'center', marginBottom: spacing.md,
  },
  primaryButtonText: { color: colors.background, fontWeight: '600', fontSize: 16 },
  secondaryButton: {
    width: '100%', backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.amber,
    borderRadius: radius.pill, paddingVertical: spacing.md, alignItems: 'center',
  },
  secondaryButtonText: { color: colors.amber, fontWeight: '600', fontSize: 16 },
  podCard: {
    backgroundColor: colors.cardLight, borderRadius: radius.lg, padding: spacing.lg,
  },
  podCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  podCardInfo: {},
  podCardName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  podCardStreak: { color: colors.amber, fontSize: 13, marginTop: 2 },
  statusDot: {
    width: 12, height: 12, borderRadius: 6, backgroundColor: colors.cardDark,
  },
  statusDotDone: { backgroundColor: colors.success },
  podCardGrass: { marginTop: spacing.md },
  joinMoreButton: {
    borderWidth: 1, borderColor: colors.cardLight, borderRadius: radius.pill,
    paddingVertical: spacing.md, alignItems: 'center',
  },
  joinMoreText: { color: colors.textSecondary, fontSize: 14, fontWeight: '500' },
});
