import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useMyPods } from '@/lib/hooks/usePods';
import { useGrassData } from '@/lib/hooks/useGrassData';
import { useStreaks } from '@/lib/hooks/useStreaks';
import SymbolIcon from '@/components/SymbolIcon';
import GrassGrid from '@/components/GrassGrid';
import PillNav from '@/components/PillNav';

const CARD_THEMES = [
  { bg: colors.cardAmber },
  { bg: colors.cardGray },
  { bg: colors.cardGreen },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { pods, isLoading } = useMyPods();
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || '사용자';
  const handle = username.toLowerCase().replace(/\s+/g, '');

  // Collect all grass data across pods for the combined "All History" grid
  // For now just show first pod's grass — a full merge would need separate hook
  const { grassData: allGrass, isLoading: grassLoading } = useGrassData(pods[0]?.id ?? '', user?.id ?? '');

  return (
    <View style={styles.root}>
      {/* Status bar */}
      <View style={styles.statusRow}>
        <Text style={styles.statusTime}>9:41</Text>
        <TouchableOpacity
          style={styles.gearBtn}
          onPress={() => router.push('/pod/create')}
        >
          <SymbolIcon name="gearshape.fill" size={13} tintColor={colors.textDim} />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Avatar + name */}
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{username[0]?.toUpperCase() || '?'}</Text>
          </View>
          <View>
            <Text style={styles.displayName}>{username}</Text>
            <Text style={styles.handle}>@{handle} · Joined 2025</Text>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard value={pods.length} label="Pods" />
          <StatCard value={28} label="Best Streak" />
          <StatCard value={156} label="Total Days" />
        </View>

        {/* All History grass */}
        {!isLoading && pods.length > 0 && (
          <>
            <Text style={styles.secLabel}>ALL HISTORY</Text>
            {grassLoading ? (
              <ActivityIndicator color={colors.amber} style={{ marginHorizontal: 18, marginBottom: 16 }} />
            ) : (
              <View style={{ marginHorizontal: 18, marginBottom: 16 }}>
                <GrassGrid data={allGrass} cellSize={8} gap={2} theme="dark" />
              </View>
            )}
          </>
        )}

        {/* Pods list */}
        <Text style={styles.secLabel}>PODS</Text>
        {isLoading ? (
          <ActivityIndicator color={colors.amber} />
        ) : pods.length === 0 ? (
          <Text style={styles.emptyText}>참여한 팟이 없습니다</Text>
        ) : (
          pods.map((pod, i) => (
            <PodRow key={pod.id} pod={pod} userId={user?.id ?? ''} cardTheme={CARD_THEMES[i % 3]} />
          ))
        )}
      </ScrollView>

      <PillNav active="profile" />
    </View>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label.toUpperCase()}</Text>
    </View>
  );
}

function PodRow({ pod, userId, cardTheme }: { pod: any; userId: string; cardTheme: { bg: string } }) {
  const router = useRouter();
  const { streak } = useStreaks(pod.id, userId);

  return (
    <TouchableOpacity
      style={styles.podRow}
      onPress={() => router.push(`/pod/${pod.id}`)}
    >
      <View style={[styles.podThumb, { backgroundColor: cardTheme.bg }]}>
        <Text style={{ fontSize: 16, fontWeight: '900', color: colors.cardText }}>{pod.name?.[0]?.toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.podName}>{pod.name}</Text>
        <Text style={styles.podMeta}>Solo · {streak} day streak</Text>
      </View>
      <View style={styles.streakBadge}>
        <SymbolIcon name="flame.fill" size={9} tintColor={colors.amber} />
        <Text style={styles.streakBadgeText}> {streak} days</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  statusRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 22, paddingTop: 52, paddingBottom: 8,
  },
  statusTime: { fontSize: 9, fontWeight: '700', color: '#555' },
  gearBtn: {
    width: 26, height: 26, borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  content: { paddingBottom: 100 },
  profileRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingBottom: 16, paddingTop: 4,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.grassD[2],
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  displayName: {
    fontSize: 24, fontWeight: '300', letterSpacing: -0.3, lineHeight: 26,
    fontFamily: typography.serif, color: '#fff',
  },
  handle: { fontSize: 10, color: colors.textDim, marginTop: 2 },
  statsRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 16,
  },
  statCard: {
    flex: 1, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
    borderRadius: 16, paddingVertical: 12, alignItems: 'center',
  },
  statValue: {
    fontSize: 24, fontWeight: '400', color: colors.amber,
    letterSpacing: -0.5, fontFamily: typography.serif, fontStyle: 'italic',
  },
  statLabel: {
    fontSize: 8, color: colors.textMuted, marginTop: 2,
    fontWeight: '700', letterSpacing: 0.5,
  },
  secLabel: {
    fontSize: 9, fontWeight: '700', letterSpacing: 1.5,
    color: colors.textMuted, paddingHorizontal: 18,
    marginBottom: 6, marginTop: 12,
  },
  podRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  podThumb: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  podName: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 2 },
  podMeta: { fontSize: 10, color: colors.textDim },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(245,201,0,0.1)',
    borderWidth: 1, borderColor: 'rgba(245,201,0,0.2)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  streakBadgeText: { fontSize: 10, fontWeight: '800', color: colors.amber },
  emptyText: { color: colors.textMuted, fontSize: 14, paddingHorizontal: 18 },
});
