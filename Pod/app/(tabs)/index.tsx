import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import SymbolIcon from '@/components/SymbolIcon';
import { colors, spacing, typography, radius } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useMyPods } from '@/lib/hooks/usePods';
import { useTodayCheckin, useCheckin } from '@/lib/hooks/useCheckin';
import { useStreaks } from '@/lib/hooks/useStreaks';
import { useGrassData } from '@/lib/hooks/useGrassData';
import { GrassGridCompact } from '@/components/GrassGrid';
import PillNav from '@/components/PillNav';

const CARD_THEMES: Array<{ bg: string; textColor: string; theme: 'light' }> = [
  { bg: colors.cardAmber, textColor: colors.cardText, theme: 'light' },
  { bg: colors.cardGray, textColor: colors.cardText, theme: 'light' },
  { bg: colors.cardGreen, textColor: colors.cardText, theme: 'light' },
];

function initial(name: string) {
  return (name || '?')[0].toUpperCase();
}

export default function HomeScreen() {
  const { user } = useAuth();
  const { pods, isLoading } = useMyPods();
  const router = useRouter();
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || '';

  return (
    <View style={styles.root}>
      {/* Status bar row */}
      <View style={styles.statusRow}>
        <Text style={styles.statusTime}>9:41</Text>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial(username)}</Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Home</Text>

        {isLoading ? (
          <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.xl }} />
        ) : pods.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Active Pods carousel */}
            <Text style={styles.secTitle}>Active Pods</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
            >
              {pods.map((pod, i) => (
                <PodCardLarge key={pod.id} pod={pod} userId={user?.id ?? ''} cardTheme={CARD_THEMES[i % 3]} />
              ))}
            </ScrollView>

            {/* Today's Status */}
            <Text style={styles.secTitle}>Today's Status</Text>
            <View>
              {pods.map((pod, i) => (
                <TodayRow key={pod.id} pod={pod} userId={user?.id ?? ''} cardTheme={CARD_THEMES[i % 3]} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <PillNav active="home" />
    </View>
  );
}

function EmptyState() {
  const router = useRouter();
  return (
    <View style={styles.empty}>
      <SymbolIcon name="leaf.fill" size={48} tintColor={colors.grassD[3]} style={{ marginBottom: spacing.lg }} />
      <Text style={styles.emptyText}>아직 참여한 팟이 없습니다</Text>
      <TouchableOpacity style={styles.priBtn} onPress={() => router.push('/pod/create')}>
        <Text style={styles.priBtnText}>Create a Pod</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secBtn} onPress={() => router.push('/pod/join')}>
        <Text style={styles.secBtnText}>Join a Pod</Text>
      </TouchableOpacity>
    </View>
  );
}

function PodCardLarge({ pod, userId, cardTheme }: { pod: any; userId: string; cardTheme: typeof CARD_THEMES[0] }) {
  const router = useRouter();
  const { streak } = useStreaks(pod.id, userId);
  const { grassData, isLoading } = useGrassData(pod.id, userId);

  return (
    <TouchableOpacity
      style={[styles.largePodCard, { backgroundColor: cardTheme.bg }]}
      onPress={() => router.push(`/pod/${pod.id}`)}
    >
      <View style={styles.largePodCardTop}>
        <View style={[styles.podLetterBadge, { backgroundColor: 'rgba(0,0,0,0.12)' }]}>
          <Text style={[styles.podLetterText, { color: cardTheme.textColor }]}>
            {pod.name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <Text style={[styles.largePodName, { color: cardTheme.textColor }]} numberOfLines={2}>
          {pod.name}
        </Text>
        {!isLoading && (
          <GrassGridCompact
            data={grassData}
            cellSize={8}
            gap={2}
            theme="light"
            cols={14}
            rows={3}
          />
        )}
      </View>
      <View style={styles.largePodBot}>
        <Text style={styles.largePodMeta}>Solo</Text>
        <View style={styles.streakBadge}>
          <Text style={[styles.streakBadgeText, { color: cardTheme.textColor }]}>{streak} days</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TodayRow({ pod, userId, cardTheme }: { pod: any; userId: string; cardTheme: typeof CARD_THEMES[0] }) {
  const router = useRouter();
  const { hasCheckedInToday } = useTodayCheckin(pod.id);
  const { checkin, isPending } = useCheckin(pod.id);

  return (
    <View style={styles.todayRow}>
      <View style={[styles.todayThumb, { backgroundColor: cardTheme.bg }]}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: colors.cardText }}>
          {pod.name?.[0]?.toUpperCase() ?? '?'}
        </Text>
      </View>
      <TouchableOpacity style={styles.todayInfo} onPress={() => router.push(`/pod/${pod.id}`)}>
        <Text style={styles.todayName}>{pod.name}</Text>
        <Text style={styles.todayMeta}>
          {hasCheckedInToday ? 'Done today ✓' : 'Not checked in yet'}
        </Text>
      </TouchableOpacity>
      {hasCheckedInToday ? (
        <View style={styles.doneCount}>
          <Text style={styles.doneCountText}>✓</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.quickCheckinBtn}
          onPress={checkin}
          disabled={isPending}
        >
          <Text style={styles.quickCheckinText}>＋</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  statusRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 22, paddingTop: 52, paddingBottom: 8,
  },
  statusTime: { fontSize: 9, fontWeight: '700', color: '#555' },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.grassD[2],
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '800', color: '#fff' },
  podLetterBadge: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  podLetterText: { fontSize: 18, fontWeight: '900' },
  content: { paddingHorizontal: 0, paddingBottom: 100 },
  pageTitle: {
    fontSize: 32, fontWeight: '300', letterSpacing: -0.5,
    color: '#fff', paddingHorizontal: 18, marginBottom: 4, lineHeight: 35,
    fontFamily: typography.serif,
  },
  secTitle: {
    fontSize: 20, fontWeight: '400', letterSpacing: -0.2,
    color: '#fff', paddingHorizontal: 18, marginBottom: 10, marginTop: 4,
    fontFamily: typography.serif,
  },
  carousel: { paddingHorizontal: 18, paddingBottom: 12, gap: 10, paddingTop: 4 },

  largePodCard: {
    width: 178, borderRadius: 22, overflow: 'hidden',
    flexShrink: 0,
  },
  largePodCardTop: {
    padding: 14, paddingBottom: 6,
    alignItems: 'center', gap: 8, flex: 1,
  },
  largePodEmoji: { fontSize: 28, lineHeight: 32 },
  largePodName: {
    fontSize: 13, fontWeight: '800', textAlign: 'center',
    lineHeight: 16, letterSpacing: -0.3,
  },
  largePodBot: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.07)',
    backgroundColor: 'rgba(0,0,0,0.04)',
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  largePodMeta: { fontSize: 9, color: colors.cardDim, fontWeight: '600' },
  streakBadge: {
    backgroundColor: 'rgba(0,0,0,0.08)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  streakBadgeText: { fontSize: 10, fontWeight: '800' },

  todayRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  todayThumb: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  todayInfo: { flex: 1, minWidth: 0 },
  todayName: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 2 },
  todayMeta: { fontSize: 10, color: colors.textDim },
  doneCount: {
    backgroundColor: 'rgba(245,201,0,0.1)',
    borderWidth: 1, borderColor: 'rgba(245,201,0,0.2)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  doneCountText: { fontSize: 10, fontWeight: '800', color: colors.amber },
  quickCheckinBtn: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.amber,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  quickCheckinText: { fontSize: 13, fontWeight: '900', color: '#000' },

  empty: {
    marginHorizontal: 18, marginTop: spacing.xxl,
    backgroundColor: colors.surface, borderRadius: radius.xl,
    paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  emptyIcon: { fontSize: 48, marginBottom: spacing.lg },
  emptyText: { color: colors.textDim, fontSize: 16, marginBottom: spacing.xl, textAlign: 'center' },
  priBtn: {
    width: '100%', backgroundColor: colors.amber, borderRadius: 20,
    paddingVertical: 14, alignItems: 'center', marginBottom: spacing.md,
  },
  priBtnText: { color: colors.amberText, fontWeight: '900', fontSize: 14 },
  secBtn: {
    width: '100%', borderWidth: 1, borderColor: colors.border,
    borderRadius: 20, paddingVertical: 14, alignItems: 'center',
  },
  secBtnText: { color: colors.textDim, fontWeight: '600', fontSize: 14 },
});
