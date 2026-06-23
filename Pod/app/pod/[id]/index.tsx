import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, radius, typography } from '@/lib/theme/tokens';
import { useAuth } from '@/lib/auth/context';
import { useGetPods, useGetPodMembers, useGetCheckins, useGetUsers } from '@/lib/api';
import { useGrassData } from '@/lib/hooks/useGrassData';
import { useTodayCheckin, useCheckin } from '@/lib/hooks/useCheckin';
import { useStreaks } from '@/lib/hooks/useStreaks';
import { format } from 'date-fns';
import GrassGrid from '@/components/GrassGrid';
import CompleteButton from '@/components/CompleteButton';

export default function PodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const { data: podsData } = useGetPods({ id: `eq.${id}` });
  const pods = Array.isArray(podsData) ? podsData : [];
  const pod = pods[0] ?? null;

  const { data: membersData } = useGetPodMembers({ pod_id: `eq.${id}` });
  const members = Array.isArray(membersData) ? membersData : [];
  const memberIds = members.map((m) => m.user_id);

  const { data: usersData } = useGetUsers(
    { id: `in.(${memberIds.join(',')})` },
    { query: { enabled: memberIds.length > 0 } }
  );
  const usersById = new Map((Array.isArray(usersData) ? usersData : []).map((u) => [u.id, u]));

  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: todayCheckinsData } = useGetCheckins({
    pod_id: `eq.${id}`,
    date: `eq.${today}`,
    select: 'user_id',
  });
  const todayCheckins = Array.isArray(todayCheckinsData) ? todayCheckinsData : [];

  const { grassData, isLoading: grassLoading } = useGrassData(id!, user?.id ?? '');
  const { hasCheckedInToday } = useTodayCheckin(id!);
  const { checkin, isPending } = useCheckin(id!);
  const { streak } = useStreaks(id!, user?.id ?? '');

  if (!pod) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.amber} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => setRefreshing(false)}
          tintColor={colors.amber}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push(`/pod/${id}/settings`)}
          style={styles.settingsBtn}
        >
          <Text style={styles.settingsText}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Pod Title */}
      <View style={styles.titleSection}>
        <Text style={styles.emoji}>{pod.emoji}</Text>
        <Text style={styles.podName}>{pod.name}</Text>
        {pod.description && (
          <Text style={styles.description}>{pod.description}</Text>
        )}
        <View style={styles.meta}>
          <Text style={styles.metaText}>
            {pod.is_public ? '🌐 공개' : '🔒 비공개'}
          </Text>
          <Text style={styles.metaText}>👥 {members.length}명</Text>
        </View>
      </View>

      {/* Streak */}
      <View style={styles.streakCard}>
        <Text style={styles.streakNumber}>{streak}</Text>
        <Text style={styles.streakLabel}>일 연속</Text>
      </View>

      {/* Complete Button */}
      <View style={styles.checkinSection}>
        <CompleteButton
          onPress={checkin}
          done={hasCheckedInToday}
          loading={isPending}
        />
      </View>

      {/* My Grass Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>나의 잔디</Text>
        {grassLoading ? (
          <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.lg }} />
        ) : (
          <GrassGrid data={grassData} />
        )}
      </View>

      {/* Today's Checkins Feed */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>오늘 완료한 멤버</Text>
        {todayCheckins.length === 0 ? (
          <Text style={styles.emptyText}>아직 아무도 완료하지 않았어요 🌱</Text>
        ) : (
          <View style={styles.checkinList}>
            {todayCheckins.map((c, i) => (
              <View key={i} style={styles.checkinItem}>
                <View style={styles.checkinAvatar}>
                  <Text style={styles.checkinAvatarText}>✓</Text>
                </View>
                <Text style={styles.checkinUserId}>
                  {c.user_id === user?.id ? '나' : (usersById.get(c.user_id)?.username ?? '멤버')}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Members' Grass */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>멤버 잔디</Text>
        {members
          .filter((m) => m.user_id !== user?.id)
          .map((member) => (
            <MemberGrass
              key={member.user_id}
              podId={id!}
              userId={member.user_id}
              username={usersById.get(member.user_id)?.username ?? '멤버'}
            />
          ))}
      </View>
    </ScrollView>
  );
}

function MemberGrass({ podId, userId, username }: { podId: string; userId: string; username: string }) {
  const { grassData, isLoading } = useGrassData(podId, userId);
  const { streak } = useStreaks(podId, userId);

  return (
    <View style={styles.memberGrassCard}>
      <View style={styles.memberGrassHeader}>
        <Text style={styles.memberName}>{username}</Text>
        <Text style={styles.memberStreak}>{streak}일 연속</Text>
      </View>
      {isLoading ? (
        <ActivityIndicator color={colors.amber} size="small" />
      ) : (
        <GrassGrid data={grassData} cellSize={8} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  loading: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  backBtn: { padding: spacing.sm },
  backText: { color: colors.amber, fontSize: 16 },
  settingsBtn: { padding: spacing.sm },
  settingsText: { fontSize: 20 },
  titleSection: { alignItems: 'center', marginBottom: spacing.xl },
  emoji: { fontSize: 48, marginBottom: spacing.md },
  podName: {
    fontSize: 28,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  meta: { flexDirection: 'row', gap: spacing.lg },
  metaText: { color: colors.textTertiary, fontSize: 13 },
  streakCard: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  streakNumber: {
    fontSize: 48,
    color: colors.amber,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
  },
  streakLabel: { color: colors.textSecondary, fontSize: 14, marginTop: spacing.xs },
  checkinSection: { marginBottom: spacing.xl },
  section: { marginBottom: spacing.xxl },
  sectionTitle: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: 'Instrument Serif',
    fontWeight: '400',
    marginBottom: spacing.lg,
  },
  emptyText: { color: colors.textTertiary, fontSize: 14 },
  checkinList: { gap: spacing.sm },
  checkinItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkinAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.success + '33',
    justifyContent: 'center', alignItems: 'center',
  },
  checkinAvatarText: { color: colors.success, fontSize: 16 },
  checkinUserId: { color: colors.textPrimary, fontSize: 14 },
  memberGrassCard: {
    backgroundColor: colors.cardLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  memberGrassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  memberName: { color: colors.textPrimary, fontSize: 14, fontWeight: '500' },
  memberStreak: { color: colors.amber, fontSize: 13 },
});
